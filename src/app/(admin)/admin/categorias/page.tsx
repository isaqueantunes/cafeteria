import { redirect } from 'next/navigation';
import { createServerClient } from '@/lib/supabase-server';
import { CategoriasManager } from '@/components/admin/CategoriasManager';

export const dynamic = 'force-dynamic';

export default async function CategoriasPage() {
  const supabase = createServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect('/admin/login');

  const { data: categorias } = await supabase
    .from('categorias')
    .select('*')
    .order('ordem', { ascending: true });

  return (
    <div className="space-y-8">
      <div className="pb-6 border-b border-creme/15">
        <p className="font-mono text-[11px] uppercase tracking-eyebrow text-creme/60 mb-2">
          Cardápio · Organização
        </p>
        <h1 className="font-display text-4xl md:text-5xl italic font-semibold tracking-display-tight">
          Categorias
        </h1>
        <p className="text-creme/70 mt-2 text-[14px]">
          Organize o cardápio em capítulos visíveis para o cliente.
        </p>
      </div>

      <div className="bg-torra/40 border border-creme/10 p-6">
        <CategoriasManager categoriasIniciais={categorias ?? []} />
      </div>
    </div>
  );
}