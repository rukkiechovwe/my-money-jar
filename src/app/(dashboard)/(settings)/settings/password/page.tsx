'use client';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import InnerPageHeader from '@/app/_components/Header/innerPageHeader';
import Button from '@/app/_components/button';
import SuccessfulModal from '@/app/_components/modals/SuccessfulModal';
import Input from '@/app/_components/input';
import { changePasswordSchema } from '@/app/utils/validationSchema';
import useChangePassword, { ChangePasswordInputs } from './useChangePassword';

const Page = () => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordInputs>({
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
    resolver: yupResolver(changePasswordSchema),
  });
  const { onSubmit, changePasswordMutation, showSuccessfulModal, setShowSuccessfulModal } =
    useChangePassword(() => reset());

  return (
    <div className="max-w-xl">
      <InnerPageHeader isHeaderDark link="/settings" title="Password" />

      <div className="p-page space-y-section">
        <div className="space-y-1">
          <p className="font-medium text-black-800">Change your password</p>
          <p className="text-sm text-gray-500">
            Other devices signed in to your account will be signed out.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label="Current password"
            inputName="currentPassword"
            type="password"
            autoComplete="current-password"
            placeholder="Enter current password"
            {...register('currentPassword')}
            error={errors.currentPassword?.message}
          />
          <Input
            label="New password"
            inputName="newPassword"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            {...register('newPassword')}
            error={errors.newPassword?.message}
          />
          <Input
            label="Confirm new password"
            inputName="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat new password"
            {...register('confirmPassword')}
            error={errors.confirmPassword?.message}
          />
          <Button type="submit" loading={changePasswordMutation.isPending}>
            Change password
          </Button>
        </form>
      </div>

      <SuccessfulModal
        title="Password changed"
        isOpen={showSuccessfulModal}
        onClose={() => setShowSuccessfulModal(false)}
      />
    </div>
  );
};

export default Page;
