import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import BottomDrawer from '@/components/ui/BottomDrawer';
import { signupSchema } from '@/lib/form-schemas';
import Input from '@/components/ui/input';
import Button from '@/components/ui/button';
import Checkbox from '@/components/ui/checkbox';
import useSignup, { SignupInputs } from '../hooks/useSignup';

interface Props {
  setShow: (i: boolean) => void;
  show: boolean;
}

export default function SignupDrawer({ show, setShow }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupInputs>({
    defaultValues: { name: '', email: '', password: '' },
    resolver: yupResolver(signupSchema),
  });

  const { isAgreed, handleIsAgreedCheckbox, onSubmit, signupMutation } = useSignup();

  return (
    <motion.div
      initial={{ opacity: 0, y: 90 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="h-[100dvh] w-full z-[40] inset-0 fixed bg-[#1c1c1c73] md:flex md:items-center md:justify-center md:p-6"
    >
      <BottomDrawer
        label="Create your account"
        back={false}
        show={show}
        close={true}
        onClose={() => setShow(false)}
        className="max-h-[85dvh] overflow-auto"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
          <Input
            label="Name"
            inputName="name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            {...register('name')}
            error={errors.name?.message}
          />
          <Input
            label="Email address"
            inputName="signup-email"
            type="email"
            autoComplete="email"
            placeholder="example@email.com"
            {...register('email')}
            error={errors.email?.message}
          />
          <Input
            label="Password"
            inputName="signup-password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            {...register('password')}
            error={errors.password?.message}
          />

          <div className="flex gap-4">
            <Checkbox checked={isAgreed} onChange={handleIsAgreedCheckbox} required />
            <p className="text-sm text-gray-600">
              I have read and agree to the{' '}
              <Link href="/terms&condition" className="text-primary-600">
                Terms & Privacy
              </Link>
              .
            </p>
          </div>
          <Button disabled={!isAgreed} loading={signupMutation.isPending} type="submit">
            Create account
          </Button>
          <p className="flex font-medium justify-center gap-2">
            <span className="text-gray-600">Already have an account?</span>
            <button type="button" onClick={() => setShow(false)} className="text-primary-600">
              Sign in
            </button>
          </p>
        </form>
      </BottomDrawer>
    </motion.div>
  );
}
