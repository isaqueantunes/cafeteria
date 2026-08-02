import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { createServerClient } from '@/lib/supabase-server';
import type { Produto, Categoria } from '@/types';
import { ProdutoForm } from '@/components/admin/ProdutoForm';
import { TamanhosManager } from '@/components/admin/TamanhosManager';
import { AdicionaisManager } from '@/components/admin/AdicionaisManager';
import { ExcluirProduto } from '@/components/admin/ProdutoActions';
import { ChevronLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: { id: string };
}

async function getCategorias(): Promise<Categoria[]> {
  const supabase = createServerClient();
  const { data } = await supabase
    .from('categorias')
    .select('*')
    .order('ordem', { ascending: true });
  return data ?? [];
}

async function getProduto(id: string): Promise<Produto | null> {
  const supabase = createServerClient();
  const { data } = await supabase
    .from('produtos')
    .select(`*, tamanhos:tamanhos(*), adicionais:adicionais(*)`)
    .eq('id', id)
    .single();
  return data ?? null;
}

export default async function EditarProdutoPage({ params }: PageProps) {
  const supabase = createServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect('/admin/login');

  if (params.id === 'novo') {
    const categorias = await getCategorias();
    return (
      <div className="space-y-6">
        <Link
          href="/admin/produtos"
          className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-eyebrow text-creme/60 hover:text-papel"
        >
          <ChevronLeft className="w-4 h-4" strokeWidth={1.5} /> Voltar
        </Link>
        <h1 className="font-display text-4xl italic font-semibold tracking-display-tight">
          Novo produto
        </h1>
        <div className="bg-torra/40 border border-creme/10 p-6">
          <ProdutoForm categorias={categorias} />
        </div>
      </div>
    );
  }

  const [produto, categorias] = await Promise.all([
    getProduto(params.id),
    getCategorias(),
  ]);
  if (!produto) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <Link
          href="/admin/produtos"
          className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-eyebrow text-creme/60 hover:text-papel"
        >
          <ChevronLeft className="w-4 h-4" strokeWidth={1.5} /> Voltar
        </Link>
        <ExcluirProduto id={produto.id} />
      </div>

      <div className="flex items-center gap-3 pb-4 border-b border-creme/15">
        <h1 className="font-display text-4xl italic font-semibold tracking-display-tight">
          {produto.nome}
        </h1>
        {produto.destaque && (
          <span className="font-mono text-[10px] uppercase tracking-eyebrow text-caramelizado border border-caramelizado/40 px-2 py-1">
            ★ Destaque
          </span>
        )}
      </div>

      <div className="bg-torra/40 border border-creme/10 p-6">
        <p className="eyebrow mb-4">Dados do produto</p>
        <ProdutoForm
          produto={produto}
          categorias={categorias}
          imagemAtual={produto.imagem_url}
        />
      </div>

      <div className="bg-torra/40 border border-creme/10 p-6">
        <p className="eyebrow mb-4">Tamanhos e preços</p>
        <TamanhosManager
          produtoId={produto.id}
          tamanhosIniciais={produto.tamanhos ?? []}
        />
      </div>

      <div className="bg-torra/40 border border-creme/10 p-6">
        <p className="eyebrow mb-4">Adicionais</p>
        <AdicionaisManager
          produtoId={produto.id}
          adicionaisIniciais={produto.adicionais ?? []}
        />
      </div>
    </div>
  );
}