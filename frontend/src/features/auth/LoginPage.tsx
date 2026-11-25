import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { LogIn, Sparkles, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuthStore } from '@/store/useAuthStore';
import { usePokemonStore } from '@/store/usePokemonStore';

const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Informe seu e-mail.')
    .email('Formato de e-mail inválido.'),
  password: z
    .string()
    .min(6, 'A senha deve ter pelo menos 6 caracteres.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, loginWithDemo } = useAuthStore();
  const { companion, selectPokemon } = usePokemonStore();
  const [authError, setAuthError] = useState<string | null>(null);
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null);
    const result = await login(values.email, values.password);
    if (!result.success) {
      setAuthError(result.error || 'Falha na autenticação.');
      return;
    }
    navigate(companion ? '/app/dashboard' : '/onboarding');
  };

  const handleQuickDemoAccess = async () => {
    setIsDemoLoading(true);
    setAuthError(null);
    await loginWithDemo();
    if (!companion) {
      selectPokemon('charmander', 'Charmander');
    }
    setIsDemoLoading(false);
    navigate('/app/dashboard');
  };

  return (
    <div className="min-h-screen bg-paper-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 lg:pr-[46vw]">
      <aside
        aria-hidden="true"
        className="hidden lg:block fixed inset-y-0 right-0 w-[44vw] overflow-hidden"
      >
        <img
          src="/images/charizard-flight.jpg"
          alt=""
          className="h-full w-full object-cover object-[40%_center]"
        />
      </aside>
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <img
            src="/icons/pokestudy-mark.svg"
            alt="PokéStudy"
            className="w-10 h-10"
          />
          <span className="text-2xl font-extrabold tracking-tight text-slate-900">
            Poké<span className="text-brand-600">Study</span>
          </span>
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          Acesse sua conta acadêmica
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Continue seus estudos e acompanhe a evolução do seu Pokémon
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-subtle rounded-2xl border border-slate-200 sm:px-8 space-y-6">
          {/* Quick Demo Banner */}
          <div className="p-4 rounded-xl bg-brand-50/80 border border-brand-200 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-brand-900">
                  Ambiente de Demonstração Rápido
                </p>
                <p className="text-xs text-brand-800 mt-0.5">
                  E-mail: <code className="font-mono">demo@pokestudy.edu.br</code> • Senha:{' '}
                  <code className="font-mono">demo123</code>
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="primary"
              size="sm"
              className="w-full"
              isLoading={isDemoLoading}
              leftIcon={<Sparkles className="w-4 h-4" />}
              onClick={handleQuickDemoAccess}
            >
              Entrar Direto com Usuário de Demonstração
            </Button>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-200" />
            <span className="flex-shrink mx-3 text-xs text-slate-500 font-medium">
              ou entre com suas credenciais
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          {authError && (
            <div
              className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium flex items-start gap-2.5"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Input
              label="E-mail acadêmico ou pessoal"
              type="email"
              placeholder="seu.nome@universidade.edu.br"
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Senha"
              type="password"
              placeholder="••••••"
              error={errors.password?.message}
              {...register('password')}
            />

            <Button
              type="submit"
              variant="secondary"
              size="lg"
              className="w-full"
              isLoading={isSubmitting}
              leftIcon={<LogIn className="w-4 h-4" />}
            >
              Entrar na Plataforma
            </Button>
          </form>

          <p className="text-center text-xs text-slate-600 pt-2 border-t border-slate-100">
            Ainda não possui uma conta?{' '}
            <Link
              to="/register"
              className="font-bold text-brand-600 hover:text-brand-700"
            >
              Criar conta e escolher Pokémon inicial
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
