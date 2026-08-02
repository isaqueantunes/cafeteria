'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { Eye, EyeOff, Star, StarOff, Trash2, Loader2 } from 'lucide-react';

export function ToggleDisponivel({ id, disponivel }: { id: string; disponivel: boolean }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useState(disponivel);

  const handleToggle = async () => {
    const novoValor = !optimistic;
    setOptimistic(novoValor);
    const supabase = createClient();
    await supabase.from('produtos').update({ disponivel: novoValor }).eq('id', id);
    startTransition(() => router.refresh());
  };

  return (
    <button
      onClick={handleToggle}
      className="p-2 hover:bg-espresso text-creme/70 hover:text-papel transition-colors"
      title={optimistic ? 'Disponível (clique para ocultar)' : 'Indisponível (clique para mostrar)'}
    >
      {isPending ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : optimistic ? (
        <Eye className="w-4 h-4 text-creme" strokeWidth={1.5} />
      ) : (
        <EyeOff className="w-4 h-4 text-creme/40" strokeWidth={1.5} />
      )}
    </button>
  );
}

export function ToggleDestaque({ id, destaque }: { id: string; destaque: boolean }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useState(destaque);

  const handleToggle = async () => {
    const novoValor = !optimistic;
    setOptimistic(novoValor);
    const supabase = createClient();
    await supabase.from('produtos').update({ destaque: novoValor }).eq('id', id);
    startTransition(() => router.refresh());
  };

  return (
    <button
      onClick={handleToggle}
      className="p-2 hover:bg-espresso text-creme/70 hover:text-papel transition-colors"
      title={optimistic ? 'Em destaque (clique para remover)' : 'Sem destaque (clique para destacar)'}
    >
      {isPending ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : optimistic ? (
        <Star className="w-4 h-4 fill-caramelizado text-caramelizado" strokeWidth={1.5} />
      ) : (
        <StarOff className="w-4 h-4 text-creme/40" strokeWidth={1.5} />
      )}
    </button>
  );
}

export function ExcluirProduto({ id }: { id: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    const supabase = createClient();
    await supabase.from('produtos').delete().eq('id', id);
    router.push('/admin/produtos');
    router.refresh();
  };

  if (!confirming) {
    return (
      <button
        onClick={() => setConfirming(true)}
        className="inline-flex items-center gap-1.5 border border-creme/30 text-creme hover:bg-papel hover:text-espresso hover:border-papel px-4 py-2 text-[12px] font-medium transition-colors"
      >
        <Trash2 className="w-4 h-4" strokeWidth={1.5} /> Excluir
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-[13px] text-papel">Confirmar exclusão?</span>
      <button
        onClick={handleDelete}
        disabled={loading}
        className="inline-flex items-center gap-1.5 bg-red-700 text-papel hover:bg-red-800 px-4 py-2 text-[12px] font-medium transition-colors"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sim, excluir'}
      </button>
      <button
        onClick={() => setConfirming(false)}
        className="text-creme/70 hover:text-papel px-3 py-2 text-[12px] font-medium transition-colors"
      >
        Cancelar
      </button>
    </div>
  );
}