'use client';

import { ShoppingBag, Settings } from 'lucide-react';
import Link from 'next/link';
import { useCart } from '@/lib/cart';
import { useEffect, useState } from 'react';

export function Header() {
  const totalItens = useCart((s) => s.totalItens());
  const setOpen = useCart((s) => s.setOpen);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <header className="sticky top-0 z-30 border-b border-marcador/25 bg-pergaminho/85 backdrop-blur-sm">
      <div className="container flex items-center justify-between h-18 py-4">
        {/* Logo: wordmark italic */}
        <Link href="/" className="flex items-baseline gap-2 group">
          <span className="font-display text-3xl font-semibold italic text-espresso tracking-display-tight leading-none">
            Torrado
          </span>
          <span className="hidden sm:inline eyebrow">Cafés de origem</span>
        </Link>

        <nav className="flex items-center gap-1">
          <Link
            href="/login"
            className="p-2.5 text-espresso hover:opacity-70 transition-opacity"
            title="Painel administrativo"
            aria-label="Painel administrativo"
          >
            <Settings className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </Link>
          <button
            onClick={() => setOpen(true)}
            className="relative p-2.5 text-espresso hover:opacity-70 transition-opacity"
            aria-label="Abrir carrinho"
          >
            <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
            {mounted && totalItens > 0 && (
              <span className="cart-badge">{totalItens}</span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}