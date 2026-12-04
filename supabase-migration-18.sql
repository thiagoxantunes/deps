-- =========================================
-- MIGRATION 18: Comprovantes sem listagem pública
-- Execute no Supabase SQL Editor
-- =========================================
-- Antes: a política "Public read comprovantes" deixava QUALQUER pessoa
-- (só com a chave pública do site) LISTAR e baixar todos os comprovantes
-- (nome do cliente, serviço, valor).
--
-- Depois: o bucket continua público, então o link direto enviado pelo
-- WhatsApp (…/object/public/comprovantes/servicos/<id>/arquivo.pdf)
-- continua funcionando, porque links públicos não passam por estas políticas.
-- O que deixa de funcionar é listar o bucket sem estar logado.
-- O caminho tem o ID do serviço (UUID), que não dá para adivinhar.

DROP POLICY IF EXISTS "Public read comprovantes" ON storage.objects;

-- Usuários logados continuam podendo ler (necessário para o upload com upsert)
DROP POLICY IF EXISTS "Authenticated read comprovantes" ON storage.objects;
CREATE POLICY "Authenticated read comprovantes"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'comprovantes');
