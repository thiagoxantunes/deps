-- =========================================
-- MIGRATION 19: Transferência de veículos com histórico de donos
-- Execute no Supabase SQL Editor
-- =========================================
-- Uma ficha por veículo. Quando o novo dono é cliente, o veículo passa para
-- ele (veiculos.cliente_id muda). Quando não é cliente, o veículo fica no
-- dono antigo com status "transferido". Toda transferência fica registrada
-- em veiculo_transferencias, e os serviços antigos continuam no nome de
-- quem pediu.

CREATE TABLE IF NOT EXISTS veiculo_transferencias (
  id                   UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  veiculo_id           UUID NOT NULL REFERENCES veiculos(id) ON DELETE CASCADE,
  -- Dono anterior: cliente, ou só o nome (quando o anterior não era cliente)
  cliente_anterior_id  UUID REFERENCES clientes(id) ON DELETE SET NULL,
  dono_anterior_nome   TEXT,
  -- Novo dono: cliente, ou só o nome (quando não é cliente)
  cliente_novo_id      UUID REFERENCES clientes(id) ON DELETE SET NULL,
  novo_dono_nome       TEXT,
  data                 DATE NOT NULL,
  servico_id           UUID REFERENCES servicos(id) ON DELETE SET NULL,
  observacoes          TEXT,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vt_veiculo          ON veiculo_transferencias(veiculo_id, data);
CREATE INDEX IF NOT EXISTS idx_vt_cliente_anterior ON veiculo_transferencias(cliente_anterior_id);
CREATE INDEX IF NOT EXISTS idx_vt_cliente_novo     ON veiculo_transferencias(cliente_novo_id);

ALTER TABLE veiculo_transferencias ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated full access veiculo_transferencias" ON veiculo_transferencias;
CREATE POLICY "Authenticated full access veiculo_transferencias"
  ON veiculo_transferencias FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- ─────────────────────────────────────────────────────────
-- transferir_veiculo: faz tudo numa transação só
--   p_recorrentes: 'passar' (para o novo dono, se for cliente),
--                  'desativar' ou 'manter'
-- ─────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION transferir_veiculo(
  p_veiculo_id      UUID,
  p_data            DATE,
  p_cliente_novo_id UUID DEFAULT NULL,
  p_novo_dono_nome  TEXT DEFAULT NULL,
  p_servico_id      UUID DEFAULT NULL,
  p_observacoes     TEXT DEFAULT NULL,
  p_recorrentes     TEXT DEFAULT 'manter'
) RETURNS UUID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_cliente_atual UUID;
  v_status        TEXT;
  v_obs_status    TEXT;
  v_anterior_id   UUID;
  v_anterior_nome TEXT;
  v_nome_novo     TEXT := NULLIF(TRIM(COALESCE(p_novo_dono_nome, '')), '');
  v_id            UUID;
BEGIN
  SELECT cliente_id, status_veiculo, obs_status
    INTO v_cliente_atual, v_status, v_obs_status
    FROM veiculos WHERE id = p_veiculo_id
    FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Veículo não encontrado';
  END IF;

  IF p_data IS NULL THEN
    RAISE EXCEPTION 'Informe a data da transferência';
  END IF;

  IF p_cliente_novo_id IS NULL AND v_nome_novo IS NULL THEN
    RAISE EXCEPTION 'Informe o novo dono';
  END IF;

  -- Se o veículo já estava com alguém que não é cliente, esse é o dono anterior
  IF v_status = 'transferido' THEN
    v_anterior_id   := NULL;
    v_anterior_nome := COALESCE(NULLIF(TRIM(v_obs_status), ''), 'Não cliente');
  ELSE
    v_anterior_id   := v_cliente_atual;
    v_anterior_nome := NULL;
  END IF;

  IF p_cliente_novo_id IS NOT NULL AND p_cliente_novo_id = v_anterior_id THEN
    RAISE EXCEPTION 'O novo dono é o mesmo cliente atual';
  END IF;

  INSERT INTO veiculo_transferencias (
    veiculo_id, cliente_anterior_id, dono_anterior_nome,
    cliente_novo_id, novo_dono_nome, data, servico_id, observacoes
  ) VALUES (
    p_veiculo_id, v_anterior_id, v_anterior_nome,
    p_cliente_novo_id, CASE WHEN p_cliente_novo_id IS NULL THEN v_nome_novo END,
    p_data, p_servico_id, NULLIF(TRIM(COALESCE(p_observacoes, '')), '')
  ) RETURNING id INTO v_id;

  IF p_cliente_novo_id IS NOT NULL THEN
    UPDATE veiculos
       SET cliente_id = p_cliente_novo_id,
           status_veiculo = 'ativo',
           data_alteracao_status = p_data,
           obs_status = NULL
     WHERE id = p_veiculo_id;
  ELSE
    UPDATE veiculos
       SET status_veiculo = 'transferido',
           data_alteracao_status = p_data,
           obs_status = v_nome_novo
     WHERE id = p_veiculo_id;
  END IF;

  IF p_recorrentes = 'passar' AND p_cliente_novo_id IS NOT NULL THEN
    UPDATE servicos_recorrentes
       SET cliente_id = p_cliente_novo_id, updated_at = NOW()
     WHERE veiculo_id = p_veiculo_id AND ativo;
  ELSIF p_recorrentes IN ('desativar', 'passar') THEN
    -- 'passar' sem cliente novo cai aqui: não há para quem passar
    UPDATE servicos_recorrentes
       SET ativo = false, updated_at = NOW()
     WHERE veiculo_id = p_veiculo_id AND ativo;
  END IF;

  RETURN v_id;
END;
$$;

-- ─────────────────────────────────────────────────────────
-- desfazer_ultima_transferencia: volta o veículo para o dono anterior
-- (os recorrentes alterados NÃO voltam sozinhos)
-- ─────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION desfazer_ultima_transferencia(p_veiculo_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_ultima   veiculo_transferencias%ROWTYPE;
  v_data_ant DATE;
BEGIN
  PERFORM 1 FROM veiculos WHERE id = p_veiculo_id FOR UPDATE;

  SELECT * INTO v_ultima
    FROM veiculo_transferencias
   WHERE veiculo_id = p_veiculo_id
   ORDER BY data DESC, created_at DESC
   LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Este veículo não tem transferências';
  END IF;

  -- Data da transferência anterior (se houver), para restaurar o status
  SELECT data INTO v_data_ant
    FROM veiculo_transferencias
   WHERE veiculo_id = p_veiculo_id AND id <> v_ultima.id
   ORDER BY data DESC, created_at DESC
   LIMIT 1;

  IF v_ultima.cliente_anterior_id IS NOT NULL THEN
    UPDATE veiculos
       SET cliente_id = v_ultima.cliente_anterior_id,
           status_veiculo = 'ativo',
           data_alteracao_status = v_data_ant,
           obs_status = NULL
     WHERE id = p_veiculo_id;
  ELSE
    -- O anterior não era cliente: volta a ficar como "transferido" para ele
    UPDATE veiculos
       SET status_veiculo = 'transferido',
           data_alteracao_status = v_data_ant,
           obs_status = v_ultima.dono_anterior_nome
     WHERE id = p_veiculo_id;
  END IF;

  DELETE FROM veiculo_transferencias WHERE id = v_ultima.id;
END;
$$;

-- Só usuários logados podem chamar
REVOKE ALL ON FUNCTION transferir_veiculo(UUID, DATE, UUID, TEXT, UUID, TEXT, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION desfazer_ultima_transferencia(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION transferir_veiculo(UUID, DATE, UUID, TEXT, UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION desfazer_ultima_transferencia(UUID) TO authenticated;
