'use client';
import dynamic from "next/dynamic";
import DrawerLoading from "@/components/ui/DrawerLoading";
import { Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import Button from '@/components/ui/button';
import Input from '@/components/ui/input';
import Brand from '@/components/ui/brand';
import { loginSchema } from '@/lib/form-schemas';
import useLogin, { LoginInputs } from '@/features/auth/hooks/useLogin';

const SignupDrawer = dynamic(() => import("@/features/auth/components/SignupDrawer"), {
  ssr: false,
  loading: () => <DrawerLoading />,
});

const LoginPageFallback = () => (
  <div className="min-h-screen lg:min-h-0 pb-6">
    <div className="h-[200px] lg:hidden rounded-b-[32px] bg-gray-200 animate-pulse" />
    <div className="space-y-8 p-6">
      <div className="space-y-2">
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
        <div className="h-5 w-full bg-gray-200 rounded animate-pulse" />
      </div>
      <div className="space-y-4">
        <div className="h-12 w-full bg-gray-200 rounded animate-pulse" />
        <div className="h-12 w-full bg-gray-200 rounded animate-pulse" />
      </div>
      <div className="h-12 w-full bg-gray-200 rounded animate-pulse" />
    </div>
  </div>
);

const LoginPageContent = () => {
  const { onSubmit, loginMutation, showSignupDrawer, setShowSignupDrawer } = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInputs>({
    defaultValues: { email: '', password: '' },
    resolver: yupResolver(loginSchema),
  });

  return (
    <div
      className="motion-safe:animate-sheetUp min-h-screen lg:min-h-0 pb-6"
    >
      {/* Phone-only brand header. Desktop shows the brand panel from the layout. */}
      <div className="lg:hidden h-[200px] bg-app-gradient rounded-b-[32px] px-6 flex flex-col justify-end pb-8 gap-3">
        <Brand inverted />
        <p className="text-primary-100 text-sm max-w-[260px]">
          Plan budgets and track your expenses in one place.
        </p>
      </div>
      <form className="space-y-8 p-6" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">Welcome back</h2>
          <p className="text-base text-[#2D2D2D]">
            Sign in to your account and enjoy easy budgeting and expense tracking
          </p>
        </div>
        <div className="space-y-4">
          <Input
            label="Email address"
            inputName="email"
            type="email"
            autoComplete="email"
            placeholder="example@email.com"
            {...register('email')}
            error={errors.email?.message}
          />
          <Input
            label="Password"
            inputName="password"
            type="password"
            autoComplete="current-password"
            placeholder="Your password"
            {...register('password')}
            error={errors.password?.message}
          />
        </div>

        <Button type="submit" loading={loginMutation.isPending}>
          Sign in
        </Button>
        <p className="flex font-medium justify-center gap-2">
          <span className="text-gray-600">Don’t have an account?</span>
          <button
            type="button"
            onClick={() => setShowSignupDrawer(true)}
            className="text-primary-600"
          >
            Sign up
          </button>
        </p>
      </form>
      {showSignupDrawer && (
        <SignupDrawer show={showSignupDrawer} setShow={setShowSignupDrawer} />
      )}
    </div>
  );
};

const LoginPage = () => (
  <Suspense fallback={<LoginPageFallback />}>
    <LoginPageContent />
  </Suspense>
);

export default LoginPage;
