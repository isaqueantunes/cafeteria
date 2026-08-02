import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Home, Phone } from 'lucide-react';
import { createServerClient } from '@/lib/supabase-server';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { PedidoCompleto } from '@/types';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: { id: string };
}

async function getPedido(id: string): Promise<PedidoCompleto | null> {
  const supabase = createServerClient();
  const { data } = await supabase
    .from('pedidos')
    .select(`
      *,
      itens:pedido_itens(
        *,
        produto:produtos(*),
        tamanho:tamanhos(*),
        adicionais:pedido_item_adicionais(*, adicional:adicionais(*))
      )
    `)
    .eq('id', id)
    .single();
  return data ?? null;
}

export default async function ConfirmacaoPage({ params }: PageProps) {
  const pedido = await getPedido(params.id);
  if (!pedido) notFound();

  return (
    <main className="bg-pergaminho">
      <div className="container py-16 md:py-24 max-w-3xl">
        {/* Marca de confirmação */}
        <div className="text-center mb-12">
          <p className="eyebrow mb-4">Pedido confirmado</p>
          <h1 className="display text-5xl md:text-7xl leading-[1.0] mb-6">
            <em className="display-italic not-italic">Anotado.</em>
          </h1>
          <p className="body-lg max-w-md mx-auto">
            Obrigado, <span className="text-espresso font-medium">{pedido.cliente_nome}</span>.
            Vamos te chamar no telefone informado quando o café sair.
          </p>
        </div>

        {/* Card do pedido */}
        <div className="bg-papel border border-marcador/25 p-6 md:p-10">
          {/* Cabeçalho do card */}
          <div className="flex items-baseline justify-between mb-2 pb-4 border-b border-marcador/25">
            <p className="eyebrow">Comprovante</p>
            <p className="font-mono text-[11px] tracking-eyebrow uppercase text-marcador">
              {formatDate(pedido.criado_em)}
            </p>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-eyebrow text-marcador/70 mt-2 mb-6">
            Nº do pedido · {pedido.id.slice(0, 8).toUpperCase()}
          </p>

          {/* Itens */}
          <ul className="space-y-5 mb-6">
            {(pedido.itens ?? []).map((item) => (
              <li key={item.id} className="flex gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.produto?.imagem_url || '/images/placeholder-product.svg'}
                  alt={item.produto?.nome ?? ''}
                  className="w-14 h-14 object-cover bg-creme/40 flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-2">
                    <p className="font-display text-base font-semibold leading-tight">
                      <span className="price mr-2 text-marcador">
                        {String(item.quantidade).padStart(2, '0')}×
                      </span>
                      {item.produto?.nome}
                    </p>
                    <span className="price text-[14px]">
                      {formatCurrency(Number(item.preco_unitario) * item.quantidade)}
                    </span>
                  </div>
                  <p className="font-mono text-[10px] uppercase tracking-eyebrow text-marcador mt-1">
                    Tamanho · {item.tamanho?.nome}
                  </p>
                  {item.adicionais && item.adicionais.length > 0 && (
                    <p className="font-mono text-[10px] uppercase tracking-eyebrow text-torra-light mt-1">
                      + {item.adicionais.map((a) => a.adicional?.nome).join(', ')}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <div className="rule mb-5" />
          <div className="flex justify-between items-baseline">
            <span className="font-display text-xl">Total</span>
            <span className="price text-3xl font-semibold">
              {formatCurrency(Number(pedido.total))}
            </span>
          </div>
        </div>

        {/* Próximos passos */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link
            href="/"
            className="btn-ghost border border-marcador/30 justify-center"
          >
            <Home className="w-4 h-4" /> Voltar ao início
          </Link>
          <a
            href={`https://wa.me/${pedido.cliente_telefone.replace(/\D/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost border border-marcador/30 justify-center"
          >
            <Phone className="w-4 h-4" /> Meu WhatsApp
          </a>
          <Link
            href="/"
            className="btn-primary justify-center"
          >
            Pedir mais →
          </Link>
        </div>
      </div>
    </main>
  );
}