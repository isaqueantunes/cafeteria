'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import {
  Package,
  Tag,
  ClipboardList,
  LogOut,
  Coffee,
  Menu,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase';

const navItems = [
  { href: '/admin/produtos', label: 'Produtos', icon: Package },
  { href: '/admin/categorias', label: 'Categorias', icon: Tag },
  { href: '/admin/pedidos', label: 'Pedidos', icon: ClipboardList },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => setMounted(true), []);

  const handleLogout = useCallback(async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }, [router]);

  if (!mounted) return null;

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen((v) => !v)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 bg-espresso text-papel"
        aria-label="Abrir menu"
      >
        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/40 z-30"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`
          fixed md:sticky top-0 left-0 z-40
          w-64 h-screen bg-espresso text-papel
          flex flex-col transition-transform duration-200
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        <div className="flex items-center gap-2 px-6 h-16 border-b border-torra">
          <Coffee className="w-6 h-6 text-caramelizado" strokeWidth={1.5} />
          <span className="font-display text-xl font-semibold italic text-papel tracking-display-tight">
            Torrado
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`
                  flex items-center gap-3 px-3 py-2.5 text-[14px] font-medium transition-colors
                  ${active
                    ? 'bg-torra text-papel'
                    : 'text-creme/70 hover:bg-torra/60 hover:text-papel'}
                `}
              >
                <Icon className="w-5 h-5" strokeWidth={1.5} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-torra">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-[14px] font-medium text-creme/70 hover:bg-torra/60 hover:text-papel transition-colors"
          >
            <LogOut className="w-5 h-5" strokeWidth={1.5} />
            Sair
          </button>
        </div>
      </aside>
    </>
  );
}