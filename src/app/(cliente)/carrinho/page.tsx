'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useCart } from '@/lib/cart';
import { formatCurrency } from '@/lib/utils';
import { Minus, Plus, Trash2 } from 'lucide-react';

export default function CarrinhoPage() {
  const { items, removeItem, updateQuantity, total, clear } = useCart();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <main className="bg-pergaminho">
        <div className="container py-20">Carregando…</div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="bg-pergaminho">
        <div className="container py-32 text-center max-w-xl">
          <p className="font-display text-5xl md:text-6xl italic text-espresso leading-[1.05] mb-6">
            Seu pedido está vazio.
          </p>
          <p className="body-lg mb-10">
            Que tal escolher o primeiro café do dia?
          </p>
          <Link href="/" className="btn-primary">
            Ver cardápio
          </Link>
        </div>
      </main>
    );
  }

  const taxaEntrega = 0;
  const totalFinal = total() + taxaEntrega;

  return (
    <main className="bg-pergaminho">
      <div className="container pt-10 pb-20 md:pt-14 md:pb-28">
        <Link
          href="/"
          className="font-mono text-[11px] uppercase tracking-eyebrow text-marcador hover:text-espresso mb-8 inline-block"
        >
          ← Continuar escolhendo
        </Link>

        <div className="section-header">
          <p className="eyebrow">Confirmação · Etapa 1 de 2</p>
          <h1 className="display text-4xl md:text-6xl leading-[1.05]">
            Revise seu pedido.
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Itens */}
          <div className="lg:col-span-7 space-y-4">
            {items.map((item, i) => (
              <div
                key={item.id}
                className="flex gap-4 p-4 bg-papel border border-marcador/25 rounded-sm"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.produto.imagem_url || '/images/placeholder-product.svg'}
                  alt={item.produto.nome}
                  className="w-24 h-24 object-cover bg-creme/40 flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-3 items-start">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-eyebrow text-marcador mb-1">
                        Item {String(i + 1).padStart(2, '0')}
                      </p>
                      <h3 className="font-display text-xl font-semibold text-espresso leading-tight">
                        {item.produto.nome}
                      </h3>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-marcador hover:text-red-700 transition-colors"
                      aria-label="Remover"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                  <p className="font-mono text-[10px] uppercase tracking-eyebrow text-torra-light mt-2">
                    Tamanho · {item.tamanho.nome}
                  </p>
                  {item.adicionais.length > 0 && (
                    <p className="font-mono text-[10px] uppercase tracking-eyebrow text-torra-light mt-1">
                      + {item.adicionais.map((a) => a.nome).join(', ')}
                    </p>
                  )}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-marcador/20">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantidade - 1)}
                        className="w-7 h-7 border border-marcador/40 hover:bg-marcador/10 flex items-center justify-center"
                        aria-label="Diminuir"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center price text-[14px]">{item.quantidade}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantidade + 1)}
                        className="w-7 h-7 border border-marcador/40 hover:bg-marcador/10 flex items-center justify-center"
                        aria-label="Aumentar"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-[10px] tracking-eyebrow text-marcador/70 uppercase">
                        {formatCurrency(item.precoUnitario)} · un.
                      </p>
                      <span className="price text-xl font-semibold">
                        {formatCurrency(item.precoUnitario * item.quantidade)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <button
              onClick={clear}
              className="font-mono text-[11px] uppercase tracking-eyebrow text-marcador hover:text-red-700 transition-colors mt-4"
            >
              Limpar tudo
            </button>
          </div>

          {/* Resumo */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 bg-papel border border-marcador/25 p-6 md:p-8">
              <p className="eyebrow mb-4">Resumo</p>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-[14px] text-torra">Subtotal</span>
                  <span className="price">{formatCurrency(total())}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[14px] text-torra">Entrega · São Paulo capital</span>
                  <span className="price text-torra-light">Grátis</span>
                </div>
              </div>
              <div className="rule my-5" />
              <div className="flex justify-between items-baseline mb-6">
                <span className="font-display text-xl">Total</span>
                <span className="price text-3xl font-semibold">
                  {formatCurrency(totalFinal)}
                </span>
              </div>
              <Link href="/checkout" className="btn-primary w-full justify-center">
                Finalizar pedido
              </Link>
              <p className="font-mono text-[10px] uppercase tracking-eyebrow text-marcador/70 mt-4 text-center">
                Pagamento na entrega
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}