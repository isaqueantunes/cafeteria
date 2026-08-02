'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import type { Adicional } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { Plus, Trash2 } from 'lucide-react';

interface Props {
  produtoId: string;
  adicionaisIniciais: Adicional[];
}

export function AdicionaisManager({ produtoId, adicionaisIniciais }: Props) {
  const router = useRouter();
  const [adicionais, setAdicionais] = useState<Adicional[]>(adicionaisIniciais);
  const [novoNome, setNovoNome] = useState('');
  const [novoPreco, setNovoPreco] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!novoNome.trim() || !novoPreco) return;
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from('adicionais')
      .insert({ produto_id: produtoId, nome: novoNome.trim(), preco: parseFloat(novoPreco) })
      .select()
      .single();
    if (!error && data) setAdicionais([...adicionais, data]);
    setNovoNome('');
    setNovoPreco('');
    setLoading(false);
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    const supabase = createClient();
    await supabase.from('adicionais').delete().eq('id', id);
    setAdicionais(adicionais.filter((a) => a.id !== id));
    router.refresh();
  };

  return (
    <div className="space-y-3">
      <ul className="space-y-2">
        {adicionais.map((a) => (
          <li
            key={a.id}
            className="flex items-center justify-between p-3 bg-espresso border border-creme/10"
          >
            <div>
              <span className="font-display text-[15px] font-semibold text-papel">{a.nome}</span>
              <span className="font-mono text-[13px] text-creme/70 ml-3">{formatCurrency(Number(a.preco))}</span>
            </div>
            <button
              onClick={() => handleDelete(a.id)}
              className="text-creme/50 hover:text-red-300 transition-colors p-1"
              title="Remover"
            >
              <Trash2 className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </li>
        ))}
      </ul>
      <div className="flex gap-2 pt-2">
        <input
          type="text"
          placeholder="Nome do adicional"
          value={novoNome}
          onChange={(e) => setNovoNome(e.target.value)}
          className="bg-espresso text-papel placeholder:text-creme/40 px-3 py-2 border border-creme/30 focus:border-papel focus:outline-none flex-1 text-[13px]"
        />
        <input
          type="number"
          step="0.01"
          placeholder="Preço"
          value={novoPreco}
          onChange={(e) => setNovoPreco(e.target.value)}
          className="bg-espresso text-papel placeholder:text-creme/40 px-3 py-2 border border-creme/30 focus:border-papel focus:outline-none w-28 text-[13px]"
        />
        <button
          onClick={handleAdd}
          disabled={loading || !novoNome.trim() || !novoPreco}
          className="inline-flex items-center gap-1 bg-papel text-espresso hover:bg-creme disabled:opacity-50 px-3 py-2 text-[13px] font-medium transition-colors"
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}