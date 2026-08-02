'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/lib/cart';
import { formatCurrency } from '@/lib/utils';
import type { Produto, Tamanho, Adicional } from '@/types';
import { Minus, Plus, Check } from 'lucide-react';

interface Props {
  produto: Produto;
  tamanhos: Tamanho[];
  adicionais: Adicional[];
}

export function ProdutoConfigurador({ produto, tamanhos, adicionais }: Props) {
  const router = useRouter();
  const addItem = useCart((s) => s.addItem);
  const setOpen = useCart((s) => s.setOpen);

  const tamanhoInicial = tamanhos[0];
  const [tamanhoId, setTamanhoId] = useState(tamanhoInicial?.id ?? '');
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [quantidade, setQuantidade] = useState(1);
  const [erro, setErro] = useState('');

  const tamanho = tamanhos.find((t) => t.id === tamanhoId);
  const adicionaisSelecionados = adicionais.filter((a) =>
    selecionados.includes(a.id)
  );

  const precoUnit =
    Number(tamanho?.preco ?? 0) +
    adicionaisSelecionados.reduce((s, a) => s + Number(a.preco), 0);
  const precoTotal = precoUnit * quantidade;

  const toggleAdicional = (id: string) =>
    setSelecionados((curr) =>
      curr.includes(id) ? curr.filter((x) => x !== id) : [...curr, id]
    );

  const handleAdd = () => {
    if (!tamanho) {
      setErro('Selecione um tamanho.');
      return;
    }
    addItem({
      produto: {
        id: produto.id,
        nome: produto.nome,
        imagem_url: produto.imagem_url,
      },
      tamanho: { id: tamanho.id, nome: tamanho.nome, preco: tamanho.preco },
      adicionais: adicionaisSelecionados.map((a) => ({
        id: a.id,
        nome: a.nome,
        preco: a.preco,
      })),
      quantidade,
    });
    setOpen(true);
    router.push('/carrinho');
  };

  if (tamanhos.length === 0) {
    return (
      <div className="p-5 bg-creme border border-marcador/30 text-torra-light">
        Nenhum tamanho cadastrado para este produto.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Tamanhos */}
      <div>
        <p className="eyebrow mb-3">Tamanho</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {tamanhos.map((t) => {
            const active = t.id === tamanhoId;
            return (
              <button
                key={t.id}
                onClick={() => setTamanhoId(t.id)}
                className={`
                  relative px-4 py-3 border text-left transition-all rounded-sm
                  ${active
                    ? 'border-espresso bg-espresso text-papel'
                    : 'border-marcador/40 bg-papel hover:border-espresso/60'}
                `}
              >
                <div className={`text-[14px] font-medium ${active ? 'text-papel' : 'text-espresso'}`}>
                  {t.nome}
                </div>
                <div className={`price text-[13px] mt-1 ${active ? 'text-creme' : 'text-torra-light'}`}>
                  {formatCurrency(Number(t.preco))}
                </div>
                {active && (
                  <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-caramelizado flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 text-espresso" strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Adicionais */}
      {adicionais.length > 0 && (
        <div>
          <div className="flex items-baseline justify-between mb-3">
            <p className="eyebrow">Adicionais</p>
            <span className="font-mono text-[10px] uppercase tracking-eyebrow text-marcador/60">Opcional</span>
          </div>
          <div className="space-y-2">
            {adicionais.map((a) => {
              const active = selecionados.includes(a.id);
              return (
                <button
                  key={a.id}
                  onClick={() => toggleAdicional(a.id)}
                  className={`
                    w-full flex items-center justify-between gap-4 px-4 py-3 border rounded-sm transition-all
                    ${active ? 'border-espresso bg-papel' : 'border-marcador/30 bg-papel hover:border-espresso/40'}
                  `}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`
                        w-4 h-4 border flex items-center justify-center transition-colors rounded-[1px]
                        ${active ? 'bg-espresso border-espresso' : 'border-marcador/50'}
                      `}
                    >
                      {active && <Check className="w-2.5 h-2.5 text-papel" strokeWidth={3} />}
                    </span>
                    <span className="text-[14px] font-medium text-espresso">
                      {a.nome}
                    </span>
                  </div>
                  <span className="price text-[13px] font-medium text-torra-light">
                    {Number(a.preco) > 0
                      ? `+ ${formatCurrency(Number(a.preco))}`
                      : 'Grátis'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantidade */}
      <div>
        <p className="eyebrow mb-3">Quantidade</p>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setQuantidade((q) => Math.max(1, q - 1))}
            className="w-10 h-10 border border-marcador/40 hover:bg-marcador/10 flex items-center justify-center transition-colors"
            aria-label="Diminuir"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="price w-10 text-center text-xl font-semibold">
            {quantidade}
          </span>
          <button
            onClick={() => setQuantidade((q) => q + 1)}
            className="w-10 h-10 border border-marcador/40 hover:bg-marcador/10 flex items-center justify-center transition-colors"
            aria-label="Aumentar"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {erro && (
        <p className="font-mono text-[10px] uppercase tracking-eyebrow text-red-700">
          {erro}
        </p>
      )}

      {/* Resumo + Ação */}
      <div className="rule pt-6 flex items-center justify-between gap-4">
        <div>
          <p className="eyebrow text-marcador/70 mb-1">Total</p>
          <span className="price text-3xl font-semibold">{formatCurrency(precoTotal)}</span>
        </div>
        <button onClick={handleAdd} className="btn-primary">
          Adicionar ao pedido
        </button>
      </div>
    </div>
  );
}