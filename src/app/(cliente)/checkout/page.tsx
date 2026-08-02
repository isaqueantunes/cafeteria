'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCart } from '@/lib/cart';
import { formatCurrency } from '@/lib/utils';
import { createClient } from '@/lib/supabase';
import { Loader2, Phone, User } from 'lucide-react';
import Link from 'next/link';

const schema = z.object({
  cliente_nome: z
    .string()
    .min(3, 'Informe seu nome completo')
    .max(100, 'Nome muito longo'),
  cliente_telefone: z
    .string()
    .min(10, 'Telefone inválido')
    .max(20, 'Telefone muito longo')
    .regex(/^[\d\s()+-]+$/, 'Telefone inválido'),
});

type FormData = z.infer<typeof schema>;

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total, clear } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    if (items.length === 0) {
      setServerError('Seu carrinho está vazio.');
      return;
    }
    setSubmitting(true);
    setServerError('');

    try {
      const supabase = createClient();
      const totalPedido = total();

      const { data: pedido, error: pedidoError } = await supabase
        .from('pedidos')
        .insert({
          cliente_nome: data.cliente_nome,
          cliente_telefone: data.cliente_telefone,
          status: 'recebido',
          total: totalPedido,
        })
        .select()
        .single();
      if (pedidoError) throw new Error(pedidoError.message);

      const itensPayload = items.map((item) => ({
        pedido_id: pedido.id,
        produto_id: item.produto.id,
        tamanho_id: item.tamanho.id,
        quantidade: item.quantidade,
        preco_unitario: item.precoUnitario,
      }));

      const { data: itensCriados, error: itensError } = await supabase
        .from('pedido_itens')
        .insert(itensPayload)
        .select('id, pedido_id, produto_id, tamanho_id, quantidade, preco_unitario');
      if (itensError) throw new Error(itensError.message);

      const adicionaisPayload: {
        pedido_item_id: string;
        adicional_id: string;
        preco_unitario: number;
      }[] = [];
      itensCriados.forEach((item, idx) => {
        const cartItem = items[idx];
        cartItem.adicionais.forEach((adc) => {
          adicionaisPayload.push({
            pedido_item_id: item.id,
            adicional_id: adc.id,
            preco_unitario: Number(adc.preco),
          });
        });
      });

      if (adicionaisPayload.length > 0) {
        const { error: adcError } = await supabase
          .from('pedido_item_adicionais')
          .insert(adicionaisPayload);
        if (adcError) throw new Error(adcError.message);
      }

      clear();
      router.push(`/pedido/${pedido.id}/confirmacao`);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Erro ao registrar pedido.');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <main className="bg-pergaminho">
        <div className="container py-32 text-center max-w-lg">
          <p className="font-display text-4xl italic mb-4">Nada para finalizar.</p>
          <p className="body-lg mb-8">Volte ao cardápio e monte um pedido.</p>
          <Link href="/" className="btn-primary">
            Ver cardápio
          </Link>
        </div>
      </main>
    );
  }

  const taxaEntrega = 0;
  const totalFinal = total() + taxaEntrega;

  return (
    <main className="bg-pergaminho">
      <div className="container pt-10 pb-20 md:pt-14 md:pb-28">
        <Link
          href="/carrinho"
          className="font-mono text-[11px] uppercase tracking-eyebrow text-marcador hover:text-espresso mb-8 inline-block"
        >
          ← Voltar ao carrinho
        </Link>

        <div className="section-header">
          <p className="eyebrow">Confirmação · Etapa 2 de 2</p>
          <h1 className="display text-4xl md:text-6xl leading-[1.05]">
            Como te chamamos?
          </h1>
          <p className="body-lg mt-2">
            Só precisamos de nome e telefone para confirmar seu pedido.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10"
        >
          {/* Formulário */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-papel border border-marcador/25 p-6 md:p-8">
              <p className="eyebrow mb-6">Seus dados</p>
              <div className="space-y-5">
                <div>
                  <label htmlFor="cliente_nome" className="label">
                    Nome completo
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-marcador" strokeWidth={1.5} />
                    <input
                      id="cliente_nome"
                      type="text"
                      placeholder="Como devemos te chamar?"
                      className={`input pl-10 ${errors.cliente_nome ? 'input-error' : ''}`}
                      {...register('cliente_nome')}
                    />
                  </div>
                  {errors.cliente_nome && (
                    <p className="font-mono text-[10px] uppercase tracking-eyebrow text-red-700 mt-2">
                      {errors.cliente_nome.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="cliente_telefone" className="label">
                    Telefone / WhatsApp
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-marcador" strokeWidth={1.5} />
                    <input
                      id="cliente_telefone"
                      type="tel"
                      placeholder="(11) 99999-9999"
                      className={`input pl-10 ${errors.cliente_telefone ? 'input-error' : ''}`}
                      {...register('cliente_telefone')}
                    />
                  </div>
                  {errors.cliente_telefone && (
                    <p className="font-mono text-[10px] uppercase tracking-eyebrow text-red-700 mt-2">
                      {errors.cliente_telefone.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-8 p-5 bg-creme/50 border border-marcador/20">
                <p className="font-display italic text-lg text-espresso">
                  Sem pagamento online.
                </p>
                <p className="text-[13px] text-torra-light mt-1">
                  Você paga no momento em que receber o pedido, em dinheiro,
                  Pix ou cartão da maquininha.
                </p>
              </div>

              {serverError && (
                <div className="mt-5 p-4 bg-red-50 border border-red-200 text-[14px] text-red-700">
                  {serverError}
                </div>
              )}
            </div>
          </div>

          {/* Resumo */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 bg-papel border border-marcador/25 p-6 md:p-8">
              <p className="eyebrow mb-5">Resumo</p>
              <ul className="space-y-3 max-h-64 overflow-y-auto pr-2 mb-5">
                {items.map((item) => (
                  <li key={item.id} className="flex gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.produto.imagem_url || '/images/placeholder-product.svg'}
                      alt={item.produto.nome}
                      className="w-12 h-12 object-cover bg-creme/40 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-medium text-espresso line-clamp-1">
                        <span className="price mr-1">{item.quantidade}×</span>
                        {item.produto.nome}
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-eyebrow text-marcador mt-0.5">
                        {item.tamanho.nome}
                      </p>
                    </div>
                    <span className="price text-[14px] whitespace-nowrap">
                      {formatCurrency(item.precoUnitario * item.quantidade)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="rule mb-5" />
              <div className="space-y-2 text-[14px]">
                <div className="flex justify-between">
                  <span className="text-torra">Subtotal</span>
                  <span className="price">{formatCurrency(total())}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-torra">Entrega</span>
                  <span className="price text-torra-light">Grátis</span>
                </div>
              </div>
              <div className="rule my-5" />
              <div className="flex justify-between items-baseline mb-6">
                <span className="font-display text-xl">Total</span>
                <span className="price text-3xl font-semibold">{formatCurrency(totalFinal)}</span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full justify-center"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Enviando pedido…
                  </>
                ) : (
                  'Confirmar pedido'
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}