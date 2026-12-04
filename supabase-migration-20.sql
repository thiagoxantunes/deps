-- ════════════════════════════════════════════════════════════════
-- Migration 20: busca sem diferença de acento
-- "josé" acha "JOSE" e "jose" acha "JOSÉ".
-- Cria uma coluna "busca" (gerada pelo próprio banco, sem acento e em
-- minúsculas) em clientes, veículos e serviços. O sistema busca nela.
-- Pode rodar mais de uma vez sem problema.
-- ════════════════════════════════════════════════════════════════

CREATE EXTENSION IF NOT EXISTS unaccent WITH SCHEMA extensions;

-- unaccent() não é IMMUTABLE; esta versão fixa o dicionário e pode
-- ser usada em coluna gerada.
CREATE OR REPLACE FUNCTION public.sem_acento(texto text)
RETURNS text
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
STRICT
AS $$
  SELECT lower(extensions.unaccent('extensions.unaccent'::regdictionary, texto))
$$;

-- Clientes: nome + e-mail
ALTER TABLE clientes
  ADD COLUMN IF NOT EXISTS busca text
  GENERATED ALWAYS AS (public.sem_acento(coalesce(nome, '') || ' ' || coalesce(email, ''))) STORED;

-- Veículos: marca + modelo
ALTER TABLE veiculos
  ADD COLUMN IF NOT EXISTS busca text
  GENERATED ALWAYS AS (public.sem_acento(coalesce(marca, '') || ' ' || coalesce(modelo, ''))) STORED;

-- Serviços: tipo + descrição
ALTER TABLE servicos
  ADD COLUMN IF NOT EXISTS busca text
  GENERATED ALWAYS AS (public.sem_acento(coalesce(tipo_servico, '') || ' ' || coalesce(descricao, ''))) STORED;

-- Conferência: deve mostrar "jose primo soldati ..."
SELECT nome, busca FROM clientes WHERE busca LIKE '%jose primo%' LIMIT 3;
