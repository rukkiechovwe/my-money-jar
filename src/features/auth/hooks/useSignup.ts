import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { SubmitHandler } from "react-hook-form";
import toast from "react-hot-toast";
import { requestErrorMessage } from "@/lib/errors";
import { authClient, authErrorMessage } from "@/lib/auth-client";

export type SignupInputs = { name: string; email: string; password: string };

export default function useSignup() {
  const [isAgreed, setIsAgreed] = useState<boolean>(false);

  const signupMutation = useMutation({
    mutationFn: async ({ name, email, password }: SignupInputs) => {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email,
        password,
      });
      if (error)
        throw new Error(
          authErrorMessage(error, "Could not create your account"),
        );
    },
    onSuccess: () => {
      toast.success("Account created");
      window.location.href = "/home";
    },
    onError: (error: Error) => {
      toast.error(requestErrorMessage(error));
    },
  });

  const onSubmit: SubmitHandler<SignupInputs> = (data) =>
    signupMutation.mutate(data);

  return {
    isAgreed,
    handleIsAgreedCheckbox: () => setIsAgreed((agreed) => !agreed),
    onSubmit,
    signupMutation,
  };
}
