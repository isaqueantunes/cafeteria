'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { Pencil, Trash2, Plus, Check, X, Loader2 } from 'lucide-react';
import type { Categoria } from '@/types';

interface Props {
  categoriasIniciais: Categoria[];
}

function slugificar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function CategoriasManager({ categoriasIniciais }: Props) {
  const router = useRouter();
  const [categorias, setCategorias] = useState(categoriasIniciais);
  const [novaCategoria, setNovaCategoria] = useState('');
  const [adicionando, setAdicionando] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [editandoNome, setEditandoNome] = useState('');

  async function handleAdicionar() {
    if (!novaCategoria.trim()) return;
    setAdicionando(true);
    const supabase = createClient();
    const slug = slugificar(novaCategoria.trim());
    const { data, error } = await supabase
      .from('categorias')
      .insert({ nome: novaCategoria.trim(), slug, ordem: categorias.length })
      .select()
      .single();

    if (!error && data) {
      setCategorias([...categorias, data]);
      setNovaCategoria('');
    }
    setAdicionando(false);
    router.refresh();
  }

  async function handleSalvarEdicao(id: string) {
    if (!editandoNome.trim()) return;
    const supabase = createClient();
    const slug = slugificar(editandoNome.trim());
    const { data, error } = await supabase
      .from('categorias')
      .update({ nome: editandoNome.trim(), slug })
      .eq('id', id)
      .select()
      .single();

    if (!error && data) {
      setCategorias(categorias.map((c) => (c.id === id ? data : c)));
      setEditandoId(null);
      setEditandoNome('');
    }
    router.refresh();
  }

  async function handleExcluir(id: string) {
    const supabase = createClient();
    const { error } = await supabase.from('categorias').delete().eq('id', id);
    if (!error) {
      setCategorias(categorias.filter((c) => c.id !== id));
    }
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {categorias.map((categoria) => (
        <div
          key={categoria.id}
          className="flex items-center justify-between p-4 bg-espresso border border-creme/10"
        >
          {editandoId === categoria.id ? (
            <div className="flex-1 flex items-center gap-2">
              <input
                type="text"
                value={editandoNome}
                onChange={(e) => setEditandoNome(e.target.value)}
                className="flex-1 text-sm bg-torra text-papel placeholder:text-creme/50 px-3 py-2 border border-creme/30 focus:border-papel focus:outline-none"
                autoFocus
              />
              <button
                onClick={() => handleSalvarEdicao(categoria.id)}
                className="p-2 bg-papel text-espresso hover:bg-creme"
              >
                <Check className="w-4 h-4" strokeWidth={2} />
              </button>
              <button
                onClick={() => {
                  setEditandoId(null);
                  setEditandoNome('');
                }}
                className="p-2 text-creme/70 hover:text-papel hover:bg-torra"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          ) : (
            <>
              <div className="flex-1">
                <h3 className="font-display text-lg font-semibold text-papel">
                  {categoria.nome}
                </h3>
                <p className="font-mono text-[10px] uppercase tracking-eyebrow text-creme/50 mt-1">
                  slug: {categoria.slug} · ordem: {categoria.ordem}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setEditandoId(categoria.id);
                    setEditandoNome(categoria.nome);
                  }}
                  className="p-2 text-creme/70 hover:text-papel hover:bg-torra transition-colors"
                  title="Editar"
                >
                  <Pencil className="w-4 h-4" strokeWidth={1.5} />
                </button>
                <button
                  onClick={() => handleExcluir(categoria.id)}
                  className="p-2 text-creme/70 hover:text-red-300 hover:bg-torra transition-colors"
                  title="Excluir"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            </>
          )}
        </div>
      ))}

      <div className="flex gap-2 pt-4 border-t border-creme/15">
        <input
          type="text"
          value={novaCategoria}
          onChange={(e) => setNovaCategoria(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdicionar()}
          placeholder="Nome da nova categoria (ex: Bebidas Quentes)"
          className="flex-1 text-sm bg-espresso text-papel placeholder:text-creme/40 px-3 py-2.5 border border-creme/30 focus:border-papel focus:outline-none"
        />
        <button
          onClick={handleAdicionar}
          disabled={adicionando || !novaCategoria.trim()}
          className="inline-flex items-center gap-1.5 bg-papel text-espresso hover:bg-creme disabled:opacity-50 px-4 py-2 text-[13px] font-medium transition-colors"
        >
          {adicionando ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" strokeWidth={1.5} />
          )}
          Adicionar
        </button>
      </div>
    </div>
  );
}