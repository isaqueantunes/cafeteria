import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { createServerClient } from '@/lib/supabase-server';
import type { Categoria, Produto } from '@/types';
import { notFound } from 'next/navigation';
import { SeloTorra } from '@/components/cliente/SeloTorra';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: { slug: string };
}

async function getCategoriaBySlug(slug: string): Promise<Categoria | null> {
  const supabase = createServerClient();
  const { data } = await supabase
    .from('categorias')
    .select('*')
    .eq('slug', slug)
    .single();
  return data ?? null;
}

async function getProdutosByCategoria(categoriaId: string): Promise<Produto[]> {
  const supabase = createServerClient();
  const { data } = await supabase
    .from('produtos')
    .select(`*, tamanhos:tamanhos(*)`)
    .eq('categoria_id', categoriaId)
    .eq('disponivel', true)
    .order('criado_em', { ascending: false });
  return data ?? [];
}

function torraDoProduto(id: string): 1 | 2 | 3 | 4 | 5 {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return (((Math.abs(h) % 5) + 1) as 1 | 2 | 3 | 4 | 5);
}

export default async function CategoriaPage({ params }: PageProps) {
  const categoria = await getCategoriaBySlug(params.slug);
  if (!categoria) notFound();

  const produtos = await getProdutosByCategoria(categoria.id);

  return (
    <main className="bg-pergaminho">
      <div className="container pt-10 pb-20 md:pt-16 md:pb-28">
        {/* Breadcrumb */}
        <Link
          href="/"
          className="font-mono text-[11px] uppercase tracking-eyebrow text-marcador hover:text-espresso mb-8 inline-block"
        >
          ← Cardápio
        </Link>

        {/* Header */}
        <div className="section-header">
          <p className="eyebrow">Capítulo</p>
          <h1 className="display text-5xl md:text-7xl leading-[1.0]">
            {categoria.nome}
          </h1>
          <p className="body-lg mt-2">
            {produtos.length} {produtos.length === 1 ? 'item' : 'itens'} disponíveis.
          </p>
        </div>

        {/* Produtos */}
        {produtos.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-display italic text-2xl text-torra mb-4">
              Nada disponível por enquanto.
            </p>
            <p className="text-[14px] text-torra-light mb-6 max-w-sm mx-auto">
              Esta categoria está em torra. Volta amanhã.
            </p>
            <Link href="/" className="btn-primary">
              Ver outras categorias
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6 stagger">
            {produtos.map((produto, i) => {
              const precoMin =
                produto.tamanhos?.reduce(
                  (min, t) => (Number(t.preco) < min ? Number(t.preco) : min),
                  Infinity
                ) ?? 0;
              return (
                <Link
                  key={produto.id}
                  href={`/produto/${produto.id}`}
                  className="product-card group"
                >
                  <span className="absolute top-3 right-3 font-mono text-[10px] tracking-eyebrow text-marcador/60 z-10">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="aspect-[4/5] overflow-hidden bg-creme/40 relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={produto.imagem_url || '/images/placeholder-product.svg'}
                      alt={produto.nome}
                      className="product-card-image w-full h-full object-cover transition-transform duration-700"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-4 md:p-5">
                    <div className="flex items-center justify-between mb-3">
                      <SeloTorra nivel={torraDoProduto(produto.id)} />
                      {produto.destaque && (
                        <span className="pill pill-accent">★ Preferido</span>
                      )}
                    </div>
                    <h3 className="display text-xl leading-tight">{produto.nome}</h3>
                    {produto.descricao && (
                      <p className="text-[13px] text-torra-light mt-2 line-clamp-2 leading-relaxed">
                        {produto.descricao}
                      </p>
                    )}
                    <div className="mt-4 flex items-end justify-between border-t border-marcador/20 pt-4">
                      <div>
                        <p className="eyebrow text-marcador/70 mb-1">a partir de</p>
                        <span className="price text-[20px] font-semibold product-card-price transition-colors">
                          R$ {precoMin.toFixed(2).replace('.', ',')}
                        </span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-marcador group-hover:text-espresso transition-colors" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}