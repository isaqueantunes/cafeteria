import Link from 'next/link';
import { createServerClient } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import type { Produto, Categoria } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { Plus, Pencil } from 'lucide-react';
import { ToggleDisponivel, ToggleDestaque } from '@/components/admin/ProdutoActions';

export const dynamic = 'force-dynamic';

async function getCategoriasProdutos(): Promise<
  (Categoria & { produtos: Produto[] })[]
> {
  const supabase = createServerClient();
  const { data: categorias } = await supabase
    .from('categorias')
    .select('*')
    .order('ordem', { ascending: true });
  const { data: produtos } = await supabase
    .from('produtos')
    .select(`*, tamanhos:tamanhos(*)`)
    .order('criado_em', { ascending: false });

  const porCat = (produtos ?? []).reduce<Record<string, Produto[]>>(
    (acc, p) => {
      if (!acc[p.categoria_id]) acc[p.categoria_id] = [];
      acc[p.categoria_id].push(p);
      return acc;
    },
    {}
  );
  return (categorias ?? []).map((c) => ({
    ...c,
    produtos: porCat[c.id] ?? [],
  }));
}

export default async function AdminProdutosPage() {
  const supabase = createServerClient();
  const { data: session } = await supabase.auth.getUser();
  if (!session.user) redirect('/admin/login');

  const categorias = await getCategoriasProdutos();
  const totalProdutos = categorias.reduce((s, c) => s + c.produtos.length, 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-creme/15">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-eyebrow text-creme/60 mb-2">
            Cardápio · Gestão
          </p>
          <h1 className="font-display text-4xl md:text-5xl italic font-semibold tracking-display-tight">
            Produtos
          </h1>
          <p className="text-creme/70 mt-2 text-[14px]">
            {totalProdutos} {totalProdutos === 1 ? 'produto' : 'produtos'}{' '}
            cadastrados
          </p>
        </div>
        <Link
          href="/admin/produtos/novo"
          className="inline-flex items-center gap-2 bg-papel text-espresso hover:bg-creme px-5 py-3 text-[14px] font-medium transition-colors rounded-full"
        >
          <Plus className="w-5 h-5" strokeWidth={1.5} /> Novo produto
        </Link>
      </div>

      {/* Lista */}
      {categorias.map((categoria) =>
        categoria.produtos.length === 0 ? null : (
          <section key={categoria.id} className="space-y-3">
            <h2 className="font-display text-xl font-semibold italic text-creme">
              {categoria.nome}
            </h2>
            <div className="grid grid-cols-1 gap-3">
              {categoria.produtos.map((p) => {
                const precoMin =
                  p.tamanhos?.reduce(
                    (min, t) =>
                      Number(t.preco) < min ? Number(t.preco) : min,
                    Infinity
                  ) ?? Infinity;
                return (
                  <div
                    key={p.id}
                    className="flex items-center gap-4 p-4 bg-torra/40 border border-creme/10"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.imagem_url || '/images/placeholder-product.svg'}
                      alt={p.nome}
                      className="w-16 h-16 object-cover bg-torra flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-lg font-semibold text-papel">
                          {p.nome}
                        </h3>
                        {p.destaque && (
                          <span className="font-mono text-[10px] uppercase tracking-eyebrow text-caramelizado border border-caramelizado/40 px-2 py-0.5">
                            ★ Destaque
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-[11px] uppercase tracking-eyebrow text-creme/60 mt-1">
                        {precoMin === Infinity
                          ? 'Sem tamanho cadastrado'
                          : `a partir de ${formatCurrency(precoMin)}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <ToggleDisponivel id={p.id} disponivel={p.disponivel} />
                      <ToggleDestaque id={p.id} destaque={p.destaque} />
                      <Link
                        href={`/admin/produtos/${p.id}`}
                        className="p-2 text-creme/70 hover:bg-espresso hover:text-papel transition-colors"
                        title="Editar"
                      >
                        <Pencil className="w-4 h-4" strokeWidth={1.5} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )
      )}

      {totalProdutos === 0 && (
        <div className="text-center py-20 border border-dashed border-creme/30">
          <p className="text-creme/70 mb-4">Nenhum produto cadastrado.</p>
          <Link
            href="/admin/produtos/novo"
            className="inline-flex items-center gap-2 bg-papel text-espresso hover:bg-creme px-5 py-3 text-[14px] font-medium transition-colors rounded-full"
          >
            Cadastrar primeiro produto
          </Link>
        </div>
      )}
    </div>
  );
}