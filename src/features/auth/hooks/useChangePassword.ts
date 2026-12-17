import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { SubmitHandler } from "react-hook-form";
import toast from "react-hot-toast";
import { requestErrorMessage } from "@/lib/errors";
import { authClient, authErrorMessage } from "@/lib/auth-client";

export type ChangePasswordInputs = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export default function useChangePassword(onDone: () => void) {
  const [showSuccessfulModal, setShowSuccessfulModal] = useState(false);

  const changePasswordMutation = useMutation({
    mutationFn: async ({
      currentPassword,
      newPassword,
    }: ChangePasswordInputs) => {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });
      if (error)
        throw new Error(
          authErrorMessage(error, "Could not change your password"),
        );
    },
    onSuccess: () => {
      setShowSuccessfulModal(true);
      onDone();
    },
    onError: (error: Error) => toast.error(requestErrorMessage(error)),
  });

  const onSubmit: SubmitHandler<ChangePasswordInputs> = (data) =>
    changePasswordMutation.mutate(data);

  return {
    onSubmit,
    changePasswordMutation,
    showSuccessfulModal,
    setShowSuccessfulModal,
  };
}
