-- Tabelas do sistema Cafeteria

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE categorias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  slug text UNIQUE NOT NULL,
  ordem integer DEFAULT 0,
  criado_em timestamptz DEFAULT now()
);

CREATE TABLE produtos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  categoria_id uuid REFERENCES categorias(id) ON DELETE SET NULL,
  nome text NOT NULL,
  descricao text,
  imagem_url text,
  disponivel boolean DEFAULT true,
  destaque boolean DEFAULT false,
  criado_em timestamptz DEFAULT now()
);

CREATE TABLE tamanhos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  produto_id uuid REFERENCES produtos(id) ON DELETE CASCADE,
  nome text NOT NULL,
  preco numeric(10, 2) NOT NULL,
  ordem integer DEFAULT 0
);

CREATE TABLE adicionais (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  produto_id uuid REFERENCES produtos(id) ON DELETE CASCADE,
  nome text NOT NULL,
  preco numeric(10, 2) NOT NULL DEFAULT 0
);

CREATE TABLE pedidos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_nome text NOT NULL,
  cliente_telefone text NOT NULL,
  status text DEFAULT 'recebido',
  total numeric(10, 2) NOT NULL,
  criado_em timestamptz DEFAULT now()
);

CREATE TABLE pedido_itens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id uuid REFERENCES pedidos(id) ON DELETE CASCADE,
  produto_id uuid REFERENCES produtos(id),
  tamanho_id uuid REFERENCES tamanhos(id),
  quantidade integer DEFAULT 1,
  preco_unitario numeric(10, 2) NOT NULL
);

CREATE TABLE pedido_item_adicionais (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_item_id uuid REFERENCES pedido_itens(id) ON DELETE CASCADE,
  adicional_id uuid REFERENCES adicionais(id),
  preco_unitario numeric(10, 2) NOT NULL
);

-- Storage bucket para imagens
INSERT INTO storage.buckets (id, name, public) VALUES ('produtos', 'produtos', true) ON CONFLICT (id) DO NOTHING;

-- RLS Policies (simplificado para portfólio)
ALTER TABLE categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE produtos ENABLE ROW LEVEL SECURITY;
ALTER TABLE tamanhos ENABLE ROW LEVEL SECURITY;
ALTER TABLE adicionais ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedido_itens ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedido_item_adicionais ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Leitura pública categorias" ON categorias FOR SELECT TO anon USING (true);
CREATE POLICY "Leitura pública produtos" ON produtos FOR SELECT TO anon USING (disponivel = true OR disponivel = false);
CREATE POLICY "Leitura pública tamanhos" ON tamanhos FOR SELECT TO anon USING (true);
CREATE POLICY "Leitura pública adicionais" ON adicionais FOR SELECT TO anon USING (true);
CREATE POLICY "Leitura pública pedidos para admin" ON pedidos FOR SELECT TO authenticated USING (true);
CREATE POLICY "Insert público pedidos" ON pedidos FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Insert público pedido_itens" ON pedido_itens FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Insert público pedido_item_adicionais" ON pedido_item_adicionais FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Admin escreve categorias" ON categorias FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin escreve produtos" ON produtos FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin escreve tamanhos" ON tamanhos FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin escreve adicionais" ON adicionais FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Storage RLS: bucket "produtos" — leitura pública, upload restrito a admin autenticado

-- 1. Permite SELECT (download público) para todo mundo
CREATE POLICY "Imagens públicas" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'produtos');

-- 2. Permite INSERT (upload) apenas para usuários autenticados (admin)
CREATE POLICY "Admin faz upload" ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'produtos' AND auth.role() = 'authenticated');

-- 3. Permite UPDATE para admin
CREATE POLICY "Admin atualiza imagens" ON storage.objects
FOR UPDATE
USING (bucket_id = 'produtos' AND auth.role() = 'authenticated');

-- 4. Permite DELETE para admin
CREATE POLICY "Admin remove imagens" ON storage.objects
FOR DELETE
USING (bucket_id = 'produtos' AND auth.role() = 'authenticated');
