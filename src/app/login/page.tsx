'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Lock, Mail, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';

const schema = z.object({
  email: z.string().email('E-mail inválido'),
  senha: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    const checkSession = async () => {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      if (data.user) router.push('/admin/pedidos');
    };
    checkSession();
  }, [router]);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setErro('');
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.senha,
      });
      if (error) throw error;
      router.push('/admin/pedidos');
      router.refresh();
    } catch (err) {
      setErro(
        err instanceof Error && err.message
          ? err.message
          : 'Credenciais inválidas.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-espresso flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-creme hover:text-papel transition-colors mb-6"
          >
            <ArrowLeft className="w-5 h-5 stroke-[1.5]" />
            <span className="font-display text-lg font-medium">Voltar à cafeteria</span>
          </Link>
          <h1 className="font-display text-4xl font-medium text-papel tracking-tight">
            Acesso ao Painel
          </h1>
          <p className="text-creme/60 mt-2 text-base">
            Entre com suas credenciais de administrador
          </p>
        </div>

        <div className="bg-torra/50 border border-creme/10 p-8">
          {erro && (
            <div
              className="mb-6 p-3 bg-red-900/30 border border-red-500/30 text-red-300 text-sm rounded"
              role="alert"
            >
              {erro}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-creme/80 mb-2"
              >
                E-mail
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-creme/40 stroke-[1.5]" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  {...register('email')}
                  className="w-full bg-espresso border border-creme/30 focus:border-papel focus:outline-none pl-10 pr-4 py-3 text-papel placeholder:text-creme/40 rounded transition-colors"
                  placeholder="admin@cafeteria.com"
                  disabled={loading}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="senha"
                className="block text-sm font-medium text-creme/80 mb-2"
              >
                Senha
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-creme/40 stroke-[1.5]" />
                <input
                  id="senha"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  {...register('senha')}
                  className="w-full bg-espresso border border-creme/30 focus:border-papel focus:outline-none pl-10 pr-12 py-3 text-papel placeholder:text-creme/40 rounded transition-colors"
                  placeholder="••••••••"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-creme/40 hover:text-creme transition-colors"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5 stroke-[1.5]" />
                  ) : (
                    <Eye className="w-5 h-5 stroke-[1.5]" />
                  )}
                </button>
              </div>
              {errors.senha && (
                <p className="mt-1 text-sm text-red-400">{errors.senha.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-papel text-espresso hover:bg-creme disabled:opacity-50 disabled:cursor-not-allowed py-3 px-4 rounded font-medium text-base transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin stroke-[1.5]" />
                  Entrando...
                </>
              ) : (
                'Entrar no painel'
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-creme/10">
            <p className="text-center text-sm text-creme/50">
              Apenas usuários autorizados podem acessar o painel administrativo.
            </p>
          </div>
        </div>

        <p className="text-center text-creme/40 text-sm mt-6">
          © {new Date().getFullYear()} Cafeteria Torrado. Todos os direitos reservados.
        </p>
      </div>
    </main>
  );
}