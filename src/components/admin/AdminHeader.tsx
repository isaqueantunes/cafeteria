'use client';

import Link from 'next/link';
import { Home } from 'lucide-react';

export function AdminHeader() {
  return (
    <header className="sticky top-0 z-20 h-16 border-b border-torra bg-torra text-papel">
      <div className="flex items-center justify-between h-full px-4 md:px-6">
        <div className="flex items-center gap-2 ml-12 md:ml-0">
          <span className="font-display text-lg font-semibold italic tracking-display-tight">
            Painel Administrativo
          </span>
        </div>
        <Link
          href="/"
          className="flex items-center gap-2 text-[13px] text-creme/80 hover:text-papel px-3 py-1.5 hover:bg-espresso transition-colors"
        >
          <Home className="w-4 h-4" strokeWidth={1.5} />
          <span className="hidden sm:inline">Ver loja</span>
        </Link>
      </div>
    </header>
  );
}