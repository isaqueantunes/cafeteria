import { redirect } from 'next/navigation';
import { createServerClient } from '@/lib/supabase-server';
import { formatCurrency, formatDate } from '@/lib/utils';
import { STATUS_LABELS, STATUS_COLORS } from '@/types';
import type { PedidoStatus } from '@/types';

export const dynamic = 'force-dynamic';

export default async function PedidosPage() {
  const supabase = createServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect('/admin/login');

  const { data: pedidos } = await supabase
    .from('pedidos')
    .select(`
      *,
      itens:pedido_itens(
        quantidade,
        produto:produtos(nome),
        tamanho:tamanhos(nome)
      )
    `)
    .order('criado_em', { ascending: false })
    .limit(50);

  return (
    <div className="space-y-8">
      <div className="pb-6 border-b border-creme/15">
        <p className="font-mono text-[11px] uppercase tracking-eyebrow text-creme/60 mb-2">
          Operação · Pedidos
        </p>
        <h1 className="font-display text-4xl md:text-5xl italic font-semibold tracking-display-tight">
          Pedidos recebidos
        </h1>
        <p className="text-creme/70 mt-2 text-[14px]">
          {pedidos?.length ?? 0} pedidos no histórico recente.
        </p>
      </div>

      <div className="space-y-3">
        {(pedidos ?? []).map((p) => {
          const pedido = p as Record<string, unknown>;
          return (
            <a
              key={String(pedido.id)}
              href={`/pedido/${pedido.id}/confirmacao`}
              className="block p-5 bg-torra/40 border border-creme/10 hover:border-creme/40 transition-colors"
            >
              <div className="flex items-center justify-between mb-3 gap-3">
                <h3 className="font-display text-xl font-semibold text-papel">
                  {String(pedido.cliente_nome)}
                </h3>
                <span
                  className={`font-mono text-[10px] uppercase tracking-eyebrow px-2.5 py-1 border ${
                    STATUS_COLORS[String(pedido.status) as PedidoStatus] ??
                    'border-creme/30 text-creme'
                  }`}
                >
                  {STATUS_LABELS[String(pedido.status) as PedidoStatus] ??
                    String(pedido.status)}
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-[13px]">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-eyebrow text-creme/50">
                    Telefone
                  </p>
                  <p className="text-creme mt-1">{String(pedido.cliente_telefone)}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-eyebrow text-creme/50">
                    Quando
                  </p>
                  <p className="text-creme mt-1">{formatDate(String(pedido.criado_em))}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-eyebrow text-creme/50">
                    Itens
                  </p>
                  <p className="text-creme mt-1">
                    {Number((pedido.itens as unknown[])?.length ?? 0)}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-eyebrow text-creme/50">
                    Total
                  </p>
                  <p className="font-display text-xl font-semibold text-papel mt-1">
                    {formatCurrency(Number(pedido.total))}
                  </p>
                </div>
              </div>
            </a>
          );
        })}
      </div>

      {(!pedidos || pedidos.length === 0) && (
        <div className="text-center py-20 border border-dashed border-creme/30">
          <p className="font-display italic text-2xl text-creme mb-2">
            Nenhum pedido ainda.
          </p>
          <p className="text-creme/60 text-[14px]">
            Quando um cliente finalizar um pedido, ele aparece aqui.
          </p>
        </div>
      )}
    </div>
  );
}