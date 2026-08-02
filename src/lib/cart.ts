'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Produto, Tamanho, Adicional } from '@/types';

export interface CartItem {
  id: string;
  produto: Pick<Produto, 'id' | 'nome' | 'imagem_url'>;
  tamanho: Pick<Tamanho, 'id' | 'nome' | 'preco'>;
  adicionais: Pick<Adicional, 'id' | 'nome' | 'preco'>[];
  quantidade: number;
  precoUnitario: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: Omit<CartItem, 'id' | 'precoUnitario'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantidade: number) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
  total: () => number;
  totalItens: () => number;
}

function calcularPrecoUnitario(item: Omit<CartItem, 'id' | 'precoUnitario'>): number {
  const tamanho = Number(item.tamanho.preco);
  const adicionais = item.adicionais.reduce((s, a) => s + Number(a.preco), 0);
  return tamanho + adicionais;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      addItem: (item) => {
        const precoUnitario = calcularPrecoUnitario(item);
        const identifier = `${item.produto.id}-${item.tamanho.id}-${item.adicionais
          .map((a) => a.id)
          .sort()
          .join('-')}`;
        const newId = `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

        const existing = get().items.find((i) =>
          `${i.produto.id}-${i.tamanho.id}-${i.adicionais
            .map((a) => a.id)
            .sort()
            .join('-')}` === identifier
        );

        if (existing) {
          set((state) => ({
            items: state.items.map((i) =>
              i.id === existing.id
                ? { ...i, quantidade: i.quantidade + item.quantidade }
                : i
            ),
          }));
        } else {
          set((state) => ({
            items: [...state.items, { ...item, id: newId, precoUnitario }],
          }));
        }
      },
      removeItem: (id) =>
        set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
      updateQuantity: (id, quantidade) => {
        if (quantidade <= 0) {
          set((state) => ({ items: state.items.filter((i) => i.id !== id) }));
          return;
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.id === id ? { ...i, quantidade } : i
          ),
        }));
      },
      clear: () => set({ items: [] }),
      setOpen: (open) => set({ isOpen: open }),
      total: () =>
        get().items.reduce(
          (sum, i) => sum + i.precoUnitario * i.quantidade,
          0
        ),
      totalItens: () =>
        get().items.reduce((sum, i) => sum + i.quantidade, 0),
    }),
    { name: 'cafeteria-cart' }
  )
);