import Link from 'next/link';
import { createServerClient } from '@/lib/supabase-server';
import type { Categoria, Produto } from '@/types';
import { SeloTorra } from '@/components/cliente/SeloTorra';
import { Coffee3DLoader } from '@/components/cliente/Coffee3DLoader';

export const dynamic = 'force-dynamic';

async function getCategoriasComProdutos(): Promise<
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
    .eq('disponivel', true)
    .order('criado_em', { ascending: false });

  const porCategoria = (produtos ?? []).reduce<Record<string, Produto[]>>(
    (acc, p) => {
      if (!acc[p.categoria_id]) acc[p.categoria_id] = [];
      acc[p.categoria_id].push(p);
      return acc;
    },
    {}
  );

  return (categorias ?? []).map((c) => ({ ...c, produtos: porCategoria[c.id] ?? [] }));
}

// Hash determinístico para mapear torra (1–5) por produto
function torraDoProduto(id: string): 1 | 2 | 3 | 4 | 5 {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return (((Math.abs(h) % 5) + 1) as 1 | 2 | 3 | 4 | 5);
}

export default async function HomePage() {
  const categorias = await getCategoriasComProdutos();
  const destaques = categorias
    .flatMap((c) => c.produtos)
    .filter((p) => p.destaque)
    .slice(0, 3);

  return (
    <main className="flex-1">
      {/* ============ HERO ============ */}
      <section className="relative">
        <div className="container pt-12 md:pt-20 pb-16 md:pb-24">
          {/* Linha de pauta */}
          <div className="rule mb-10 md:mb-14" />

          <div className="grid grid-cols-12 gap-6 md:gap-10 items-end">
            {/* Manchete + textos */}
            <div className="col-span-12 md:col-span-7 flex flex-col gap-6">
              <div>
                <p className="eyebrow mb-5">Edição 07 · Torrado</p>
                <h1 className="display text-[44px] md:text-[80px] lg:text-[104px] leading-[0.95] text-balance">
                  Café <em className="display-italic not-italic">de origem</em>,
                  <br />
                  sem cerimônia.
                </h1>
              </div>
              <p className="body-lg max-w-md">
                Grãos selecionados de microlotes, torrados em pequenos lotes no
                mesmo dia do envio. Peça pelo celular, pague na entrega.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="#cardapio" className="btn-primary">
                  Ver cardápio
                </Link>
                <Link href="#destaques" className="btn-ghost">
                  Destaques da semana →
                </Link>
              </div>
            </div>

            {/* Café 3D */}
            <div className="col-span-12 md:col-span-5 md:pl-4 md:border-l md:border-marcador/30">
              <div className="aspect-[4/5] md:aspect-[4/3] max-w-sm md:max-w-full mx-auto">
                <Coffee3DLoader />
              </div>
            </div>
          </div>

          {/* Meta-informação: torra do dia + data */}
          <div className="mt-14 md:mt-20 grid grid-cols-12 gap-6 items-center">
            <div className="col-span-12 md:col-span-4 flex items-center gap-3">
              <SeloTorra nivel={4} showLabel />
              <span className="eyebrow text-marcador/80">
                Torra de hoje · quarta-feira
              </span>
            </div>
            <div className="hidden md:block md:col-span-4 text-center">
              <p className="eyebrow text-marcador/60">
                Envio em até 24h · SP capital
              </p>
            </div>
            <div className="col-span-12 md:col-span-4 md:text-right">
              <p className="eyebrow text-marcador/60">
                Microlote nº 23 · Cerrado Mineiro
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============ DESTAQUES ============ */}
      {destaques.length > 0 && (
        <section id="destaques" className="py-20 md:py-28 bg-papel">
          <div className="container">
            <div className="section-header">
              <p className="eyebrow">01 — Em destaque</p>
              <h2 className="display text-3xl md:text-5xl">
                Os três que mais saíram esta semana.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 stagger">
              {destaques.map((p, i) => (
                <ProdutoCard
                  key={p.id}
                  produto={p}
                  numeracao={`0${i + 1}`}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============ CARDÁPIO POR CATEGORIA ============ */}
      <section id="cardapio" className="py-20 md:py-28">
        <div className="container">
          <div className="section-header">
            <p className="eyebrow">02 — Cardápio</p>
            <h2 className="display text-3xl md:text-5xl">
              Escolha por categoria.
            </h2>
            <p className="body-lg mt-2 max-w-lg">
              Nomes sem frescura. Você sabe o que vai beber antes de abrir o
              app.
            </p>
          </div>

          {/* Índice de categorias — pill mono */}
          <nav className="flex flex-wrap gap-x-6 gap-y-3 mb-16 pb-6 border-b border-marcador/25">
            {categorias.map((c, i) => (
              <a
                key={c.id}
                href={`#cat-${c.slug}`}
                className="font-mono text-[12px] uppercase tracking-eyebrow text-marcador hover:text-espresso transition-colors"
              >
                <span className="text-marcador/50 mr-2">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {c.nome}
              </a>
            ))}
          </nav>

          {categorias.map((categoria, idx) =>
            categoria.produtos.length === 0 ? null : (
              <section
                key={categoria.id}
                id={`cat-${categoria.slug}`}
                className="mb-20 last:mb-0"
              >
                <div className="flex items-end justify-between mb-8 gap-4 flex-wrap">
                  <div>
                    <p className="eyebrow mb-2">
                      Capítulo {String(idx + 1).padStart(2, '0')}
                    </p>
                    <h3 className="display text-2xl md:text-4xl">
                      {categoria.nome}
                    </h3>
                  </div>
                  {categoria.produtos.length > 4 && (
                    <Link
                      href={`/categoria/${categoria.slug}`}
                      className="font-mono text-[11px] uppercase tracking-eyebrow text-marcador hover:text-espresso"
                    >
                      Ver todos ({categoria.produtos.length}) →
                    </Link>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6 stagger">
                  {categoria.produtos.slice(0, 4).map((p, i) => (
                    <ProdutoCard
                      key={p.id}
                      produto={p}
                      numeracao={String(i + 1).padStart(2, '0')}
                    />
                  ))}
                </div>
              </section>
            )
          )}
        </div>
      </section>

      {/* ============ CTA ============ */}
      <section className="py-24 md:py-32 bg-espresso text-papel">
        <div className="container">
          <div className="grid grid-cols-12 gap-6 items-end">
            <div className="col-span-12 md:col-span-8">
              <p className="eyebrow text-creme/50 mb-4">03 — Como pedir</p>
              <h2 className="display text-3xl md:text-5xl text-papel leading-[1.05]">
                Escolha o café, deixe nome e telefone.
                <br />
                <em className="display-italic not-italic text-caramelizado">
                  Pronto.
                </em>
              </h2>
            </div>
            <div className="col-span-12 md:col-span-4 md:text-right">
              <p className="text-creme/70 text-[15px] leading-relaxed max-w-xs md:ml-auto">
                Sem cadastro, sem cartão, sem app pra baixar. Você paga na entrega.
              </p>
              <Link
                href="#cardapio"
                className="inline-flex items-center justify-center mt-5 font-medium border border-papel/40 text-papel hover:bg-papel hover:text-espresso px-6 py-3.5 rounded-full text-[14px] transition-colors"
              >
                Montar meu pedido
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function ProdutoCard({
  produto,
  numeracao,
}: {
  produto: Produto;
  numeracao?: string;
}) {
  const precoMin =
    produto.tamanhos?.reduce(
      (min, t) => (Number(t.preco) < min ? Number(t.preco) : min),
      Infinity
    ) ?? 0;
  const imagem = produto.imagem_url || '/images/placeholder-product.svg';
  const torra = torraDoProduto(produto.id);

  return (
    <Link
      href={`/produto/${produto.id}`}
      className="product-card group block"
    >
      {/* Numeração sutil no canto */}
      {numeracao && (
        <span className="absolute top-3 right-3 font-mono text-[10px] tracking-eyebrow text-marcador/60 z-10">
          {numeracao}
        </span>
      )}

      <div className="aspect-[4/5] overflow-hidden bg-creme/40 relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imagem}
          alt={produto.nome}
          className="product-card-image w-full h-full object-cover transition-transform duration-700"
          loading="lazy"
        />
        {produto.destaque && (
          <span className="absolute top-3 left-3 pill pill-accent">
            ★ Preferido
          </span>
        )}
      </div>

      <div className="p-4 md:p-5">
        {/* Selo de torra no topo */}
        <div className="flex items-center justify-between mb-3">
          <SeloTorra nivel={torra} />
          {produto.disponivel ? (
            <span className="font-mono text-[10px] uppercase tracking-eyebrow text-torra-light">
              Disponível
            </span>
          ) : (
            <span className="font-mono text-[10px] uppercase tracking-eyebrow text-red-700">
              Esgotado
            </span>
          )}
        </div>

        <h3 className="display text-xl md:text-2xl leading-tight text-espresso">
          {produto.nome}
        </h3>
        {produto.descricao && (
          <p className="mt-2 text-[13px] leading-relaxed text-torra-light line-clamp-2">
            {produto.descricao}
          </p>
        )}

        <div className="mt-4 flex items-end justify-between border-t border-marcador/20 pt-4">
          <div>
            <p className="eyebrow text-marcador/70 mb-1">a partir de</p>
            <span className="price text-[20px] md:text-[22px] font-semibold product-card-price transition-colors">
              R$ {precoMin.toFixed(2).replace('.', ',')}
            </span>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-eyebrow text-marcador group-hover:text-espresso transition-colors">
            Ver →
          </span>
        </div>
      </div>
    </Link>
  );
}