import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createServerClient } from '@/lib/supabase-server';
import { ProdutoConfigurador } from '@/components/cliente/ProdutoConfigurador';
import { SeloTorra } from '@/components/cliente/SeloTorra';
import type { Produto } from '@/types';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: { id: string };
}

function torraDoProduto(id: string): 1 | 2 | 3 | 4 | 5 {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return (((Math.abs(h) % 5) + 1) as 1 | 2 | 3 | 4 | 5);
}

async function getProduto(id: string): Promise<Produto | null> {
  const supabase = createServerClient();
  const { data } = await supabase
    .from('produtos')
    .select(`
      *,
      categoria:categorias(*),
      tamanhos:tamanhos(*),
      adicionais:adicionais(*)
    `)
    .eq('id', id)
    .single();
  return data ?? null;
}

export default async function ProdutoPage({ params }: PageProps) {
  const produto = await getProduto(params.id);
  if (!produto) notFound();

  const torra = torraDoProduto(produto.id);

  return (
    <main className="bg-pergaminho">
      <div className="container pt-8 pb-20 md:pt-12 md:pb-28">
        {/* Breadcrumb */}
        <Link
          href="/"
          className="font-mono text-[11px] uppercase tracking-eyebrow text-marcador hover:text-espresso mb-10 inline-block"
        >
          ← Voltar ao cardápio
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
          {/* Imagem — ocupa 7 de 12 */}
          <div className="md:col-span-7">
            <div className="relative aspect-[4/5] bg-creme/40 overflow-hidden border border-marcador/25">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={produto.imagem_url || '/images/placeholder-product.svg'}
                alt={produto.nome}
                className="w-full h-full object-cover"
              />
              {!produto.disponivel && (
                <div className="absolute inset-0 bg-espresso/70 flex items-center justify-center">
                  <span className="font-display text-2xl italic text-papel">
                    Esgotado
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Detalhes — 5 de 12 */}
          <div className="md:col-span-5 md:pl-2">
            {produto.categoria && (
              <p className="eyebrow mb-3">{produto.categoria.nome}</p>
            )}

            <h1 className="display text-4xl md:text-5xl lg:text-6xl leading-[1.0] mb-4">
              {produto.nome}
            </h1>

            <div className="flex items-center gap-4 mb-6">
              <SeloTorra nivel={torra} showLabel />
              {produto.destaque && (
                <span className="pill pill-accent">★ Preferido</span>
              )}
            </div>

            {produto.descricao && (
              <p className="body-lg mb-8">{produto.descricao}</p>
            )}

            <div className="rule mb-8" />

            {!produto.disponivel ? (
              <div className="p-6 bg-creme border border-marcador/30">
                <p className="font-display italic text-xl text-espresso">
                  Este café está em torra.
                </p>
                <p className="text-[14px] text-torra-light mt-2">
                  Volta ao cardápio nos próximos dias.
                </p>
              </div>
            ) : (
              <ProdutoConfigurador
                produto={produto}
                tamanhos={produto.tamanhos ?? []}
                adicionais={produto.adicionais ?? []}
              />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}