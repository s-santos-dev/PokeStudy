import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserPlus, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuthStore } from '@/store/useAuthStore';
import { usePokemonStore } from '@/store/usePokemonStore';

const registerSchema = z
  .object({
    name: z
      .string()
      .min(3, 'O nome deve possuir pelo menos 3 caracteres.')
      .max(80, 'Nome muito longo.'),
    email: z
      .string()
      .min(1, 'O e-mail é obrigatório.')
      .email('Informe um endereço de e-mail válido.'),
    course: z
      .string()
      .min(2, 'Informe seu curso ou área de estudo.'),
    password: z
      .string()
      .min(8, 'A senha deve possuir no mínimo 8 caracteres.')
      .max(128, 'A senha deve possuir no máximo 128 caracteres.'),
    confirmPassword: z
      .string()
      .min(8, 'Confirme sua senha.')
      .max(128, 'A senha deve possuir no máximo 128 caracteres.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas informadas não coincidem.',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register: registerUser } = useAuthStore();
  const { resetCompanion } = usePokemonStore();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      course: 'Ciência da Computação',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    const result = await registerUser({
      name: values.name,
      email: values.email,
      password: values.password,
      course: values.course,
    });

    if (!result.success) {
      setServerError(result.error || 'Não foi possível concluir o cadastro.');
      return;
    }

    // Reset companion so the newly registered student always experiences the starter selection onboarding
    resetCompanion();
    setIsSuccess(true);

    setTimeout(() => {
      navigate('/onboarding');
    }, 650);
  };

  return (
    <div className="min-h-screen bg-paper-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 lg:pr-[46vw]">
      <aside
        aria-hidden="true"
        className="hidden lg:block fixed inset-y-0 right-0 w-[44vw] overflow-hidden bg-[#f6efe4]"
      >
        <img
          src="/images/bulbasaur-pumpkin.jpg"
          alt=""
          className="h-full w-full object-cover object-[50%_62%]"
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
          Crie sua conta de estudante
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          No próximo passo você escolherá seu Pokémon inicial
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-subtle rounded-2xl border border-slate-200 sm:px-8 space-y-5">
          {serverError && (
            <div
              className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium flex items-start gap-2.5"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          {isSuccess && (
            <div
              className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2.5"
              role="status"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>
                Cadastro realizado com sucesso! Preparando laboratório Pokémon...
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Input
              label="Nome completo"
              placeholder="Ex: Marina Costa"
              error={errors.name?.message}
              {...register('name')}
            />

            <Input
              label="E-mail"
              type="email"
              placeholder="marina.costa@universidade.edu.br"
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Curso / Área Acadêmica"
              placeholder="Ex: Engenharia de Software"
              error={errors.course?.message}
              {...register('course')}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Senha"
                type="password"
                placeholder="Mínimo 8 caracteres"
                error={errors.password?.message}
                {...register('password')}
              />

              <Input
                label="Confirmar senha"
                type="password"
                placeholder="Repita a senha"
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-2"
              isLoading={isSubmitting || isSuccess}
              leftIcon={<UserPlus className="w-4 h-4" />}
            >
              Concluir Cadastro e Escolher Pokémon
            </Button>
          </form>

          <p className="text-center text-xs text-slate-600 pt-2 border-t border-slate-100">
            Já possui cadastro?{' '}
            <Link
              to="/login"
              className="font-bold text-brand-600 hover:text-brand-700"
            >
              Fazer login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
