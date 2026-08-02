export interface Categoria {
  id: string;
  nome: string;
  slug: string;
  ordem: number;
  criado_em: string;
}

export interface Produto {
  id: string;
  categoria_id: string;
  nome: string;
  descricao: string | null;
  imagem_url: string | null;
  disponivel: boolean;
  destaque: boolean;
  criado_em: string;
  categoria?: Categoria;
  tamanhos?: Tamanho[];
  adicionais?: Adicional[];
}

export interface Tamanho {
  id: string;
  produto_id: string;
  nome: string;
  preco: number;
  ordem: number;
}

export interface Adicional {
  id: string;
  produto_id: string;
  nome: string;
  preco: number;
}

export interface Pedido {
  id: string;
  cliente_nome: string;
  cliente_telefone: string;
  status: string;
  total: number;
  criado_em: string;
  itens?: PedidoItem[];
}

export interface PedidoItem {
  id: string;
  pedido_id: string;
  produto_id: string;
  tamanho_id: string;
  quantidade: number;
  preco_unitario: number;
  produto?: Produto;
  tamanho?: Tamanho;
  adicionais?: PedidoItemAdicional[];
}

export interface PedidoItemAdicional {
  id: string;
  pedido_item_id: string;
  adicional_id: string;
  preco_unitario: number;
  adicional?: Adicional;
}

export interface CarrinhoItem {
  id: string;
  produto: Produto;
  tamanho: Tamanho;
  adicionais: Adicional[];
  quantidade: number;
}

export interface CheckoutData {
  cliente_nome: string;
  cliente_telefone: string;
}

export interface PedidoCompleto extends Pedido {
  itens: (PedidoItem & {
    adicionais: PedidoItemAdicional[];
  })[];
}

export type PedidoStatus = 'recebido' | 'preparando' | 'pronto' | 'entregue' | 'cancelado';

export const PEDIDO_STATUS: { value: PedidoStatus; label: string }[] = [
  { value: 'recebido', label: 'Recebido' },
  { value: 'preparando', label: 'Preparando' },
  { value: 'pronto', label: 'Pronto' },
  { value: 'entregue', label: 'Entregue' },
  { value: 'cancelado', label: 'Cancelado' },
];

export const STATUS_LABELS: Record<PedidoStatus, string> = {
  recebido: 'Recebido',
  preparando: 'Preparando',
  pronto: 'Pronto',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
};

export const STATUS_COLORS: Record<PedidoStatus, string> = {
  recebido: 'bg-amber-100 text-amber-800',
  preparando: 'bg-blue-100 text-blue-800',
  pronto: 'bg-green-100 text-green-800',
  entregue: 'bg-gray-100 text-gray-800',
  cancelado: 'bg-red-100 text-red-800',
};