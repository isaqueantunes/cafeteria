'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import type { Categoria, Produto } from '@/types';
import { Loader2, Upload } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({
  nome: z.string().min(2, 'Nome é obrigatório'),
  descricao: z.string().optional().or(z.literal('')),
  categoria_id: z.string().min(1, 'Categoria é obrigatória'),
  imagem_url: z.string().optional().or(z.literal('')),
  disponivel: z.boolean(),
  destaque: z.boolean(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  produto?: Produto;
  categorias: Categoria[];
  imagemAtual?: string | null;
}

export function ProdutoForm({ produto, categorias, imagemAtual }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(
    imagemAtual ?? null
  );
  const [erro, setErro] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: produto
      ? {
          nome: produto.nome,
          descricao: produto.descricao ?? '',
          categoria_id: produto.categoria_id,
          imagem_url: produto.imagem_url ?? '',
          disponivel: produto.disponivel,
          destaque: produto.destaque,
        }
      : {
          nome: '',
          descricao: '',
          categoria_id: categorias[0]?.id ?? '',
          imagem_url: '',
          disponivel: true,
          destaque: false,
        },
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setErro('');
    try {
      const supabase = createClient();
      const payload = {
        nome: data.nome,
        descricao: data.descricao || null,
        categoria_id: data.categoria_id,
        imagem_url: data.imagem_url || null,
        disponivel: data.disponivel,
        destaque: data.destaque,
      };

      if (produto) {
        const { error } = await supabase.from('produtos').update(payload).eq('id', produto.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('produtos').insert(payload);
        if (error) throw error;
      }
      router.push('/admin/produtos');
      router.refresh();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar produto.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setErro('');
    try {
      const supabase = createClient();
      const ext = file.name.split('.').pop();
      const fileName = `produto-${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

      const { error } = await supabase.storage
        .from('produtos')
        .upload(fileName, file, { cacheControl: '3600', upsert: false });

      if (error) throw error;

      const { data: urlData } = supabase.storage.from('produtos').getPublicUrl(fileName);
      const publicUrl = urlData.publicUrl;
      setValue('imagem_url', publicUrl);
      setPreviewImage(publicUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro desconhecido';
      setErro(
        `Erro no upload: ${msg}. Verifique se o bucket "produtos" existe no Supabase Storage e se as políticas RLS estão configuradas (veja o arquivo database.sql).`
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const disponivel = watch('disponivel');
  const destaque = watch('destaque');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Imagem */}
      <div>
        <p className="eyebrow mb-2">Imagem do produto</p>
        <div className="flex items-center gap-4">
          <div className="w-24 h-24 bg-espresso border border-creme/20 overflow-hidden flex-shrink-0">
            {previewImage ? (
              <img
                src={previewImage}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-creme/40 text-[11px] font-mono">
                Sem imagem
              </div>
            )}
          </div>
          <label className="inline-flex items-center gap-2 border border-creme/30 text-creme hover:bg-papel hover:text-espresso px-4 py-2 text-[13px] font-medium transition-colors cursor-pointer">
            {uploadingImage ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" strokeWidth={1.5} />
            )}
            Enviar imagem
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              disabled={uploadingImage}
              className="hidden"
            />
          </label>
          {previewImage && (
            <button
              type="button"
              onClick={() => {
                setPreviewImage(null);
                setValue('imagem_url', '');
              }}
              className="text-[12px] font-mono uppercase tracking-eyebrow text-creme/60 hover:text-red-300"
            >
              Remover
            </button>
          )}
        </div>
      </div>

      {/* Nome */}
      <div>
        <label htmlFor="nome" className="eyebrow mb-2 block">Nome do produto</label>
        <input
          id="nome"
          type="text"
          className={`bg-espresso text-papel placeholder:text-creme/40 px-3 py-2.5 border focus:outline-none ${errors.nome ? 'border-red-500' : 'border-creme/30 focus:border-papel'}`}
          placeholder="Cappuccino"
          {...register('nome')}
        />
        {errors.nome && (
          <p className="font-mono text-[10px] uppercase tracking-eyebrow text-red-400 mt-1">{errors.nome.message}</p>
        )}
      </div>

      {/* Descrição */}
      <div>
        <label htmlFor="descricao" className="eyebrow mb-2 block">Descrição (opcional)</label>
        <textarea
          id="descricao"
          rows={3}
          className="bg-espresso text-papel placeholder:text-creme/40 px-3 py-2.5 border border-creme/30 focus:border-papel focus:outline-none resize-none"
          placeholder="Breve descrição do produto..."
          {...register('descricao')}
        />
      </div>

      {/* Categoria */}
      <div>
        <label htmlFor="categoria_id" className="eyebrow mb-2 block">Categoria</label>
        <select
          id="categoria_id"
          className={`bg-espresso text-papel px-3 py-2.5 border focus:outline-none w-full ${errors.categoria_id ? 'border-red-500' : 'border-creme/30 focus:border-papel'}`}
          {...register('categoria_id')}
        >
          <option value="">Selecione uma categoria</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>{c.nome}</option>
          ))}
        </select>
        {errors.categoria_id && (
          <p className="font-mono text-[10px] uppercase tracking-eyebrow text-red-400 mt-1">{errors.categoria_id.message}</p>
        )}
      </div>

      {/* Disponível + Destaque */}
      <div className="flex flex-col sm:flex-row gap-5 pt-2">
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 accent-papel"
            {...register('disponivel')}
          />
          <span className="text-[14px] text-creme">
            {disponivel ? 'Disponível' : 'Indisponível'}
          </span>
        </label>
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 accent-caramelizado"
            {...register('destaque')}
          />
          <span className="text-[14px] text-creme">
            {destaque ? '★ Destaque' : 'Sem destaque'}
          </span>
        </label>
      </div>

      {erro && (
        <div className="p-3 bg-red-900/30 border border-red-500/40 text-[13px] text-red-300">
          {erro}
        </div>
      )}

      <div className="flex items-center gap-3 pt-4">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 bg-papel text-espresso hover:bg-creme disabled:opacity-50 px-5 py-3 text-[14px] font-medium transition-colors rounded-full"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : null}
          {loading ? 'Salvando...' : produto ? 'Salvar alterações' : 'Criar produto'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/admin/produtos')}
          className="text-creme/70 hover:text-papel px-4 py-3 text-[14px] font-medium transition-colors"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}