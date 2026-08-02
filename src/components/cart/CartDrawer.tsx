'use client';

import { useCart } from '@/lib/cart';
import { formatCurrency } from '@/lib/utils';
import { X, Minus, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';

export function CartDrawer() {
  const { items, isOpen, setOpen, removeItem, updateQuantity, total, totalItens } =
    useCart();

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-espresso/40 z-40 animate-fade-in"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Drawer */}
      <aside
        className={`
          fixed top-0 right-0 z-50 h-screen w-full max-w-md bg-pergaminho border-l border-marcador/30
          transform transition-transform duration-300 flex flex-col
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-marcador/25">
          <div className="flex items-baseline gap-3">
            <h2 className="font-display text-2xl font-semibold text-espresso">
              Seu pedido
            </h2>
            {totalItens() > 0 && (
              <span className="eyebrow">
                {totalItens()} {totalItens() === 1 ? 'item' : 'itens'}
              </span>
            )}
          </div>
          <button
            onClick={() => setOpen(false)}
            className="p-2 hover:opacity-60 transition-opacity"
            aria-label="Fechar carrinho"
          >
            <X className="w-5 h-5 text-espresso" strokeWidth={1.5} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="font-display text-2xl italic text-torra mb-2">
                Nada por aqui ainda.
              </p>
              <p className="text-[14px] text-torra-light mb-6 max-w-[260px]">
                Volte ao cardápio e escolha o primeiro café do dia.
              </p>
              <button onClick={() => setOpen(false)} className="btn-primary">
                Ver cardápio
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex gap-3 p-3 bg-papel border border-marcador/25 rounded-sm"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.produto.imagem_url || '/images/placeholder-product.svg'}
                    alt={item.produto.nome}
                    className="w-16 h-16 object-cover bg-creme/40 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-2">
                      <h3 className="font-display text-[15px] font-semibold text-espresso leading-tight line-clamp-1">
                        {item.produto.nome}
                      </h3>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-marcador hover:text-red-700 transition-colors"
                        aria-label="Remover item"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                    <p className="font-mono text-[10px] uppercase tracking-eyebrow text-marcador mt-1">
                      {item.tamanho.nome}
                      {item.adicionais.length > 0 &&
                        ` + ${item.adicionais.length} adicional`}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantidade - 1)}
                          className="w-7 h-7 border border-marcador/40 hover:bg-marcador/10 flex items-center justify-center transition-colors"
                          aria-label="Diminuir"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center price text-[14px]">
                          {item.quantidade}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantidade + 1)}
                          className="w-7 h-7 border border-marcador/40 hover:bg-marcador/10 flex items-center justify-center transition-colors"
                          aria-label="Aumentar"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="price text-[14px] font-semibold">
                        {formatCurrency(item.precoUnitario * item.quantidade)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-5 border-t border-marcador/25 bg-papel space-y-4">
            <div className="flex justify-between items-baseline">
              <span className="eyebrow">Total</span>
              <span className="price text-2xl font-semibold">
                {formatCurrency(total())}
              </span>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-eyebrow text-marcador/70 text-center">
              Pagamento na entrega
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/carrinho"
                onClick={() => setOpen(false)}
                className="btn-ghost border border-marcador/30 justify-center"
              >
                Ver tudo
              </Link>
              <Link
                href="/checkout"
                onClick={() => setOpen(false)}
                className="btn-primary"
              >
                Finalizar
              </Link>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}