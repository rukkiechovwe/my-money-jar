import { useState } from "react";
import { SubmitHandler } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { requestErrorMessage } from "@/lib/errors";
import {
  authClient,
  authErrorMessage,
  safeRedirectPath,
} from "@/lib/auth-client";

export type LoginInputs = { email: string; password: string };

export default function useLogin() {
  const [showSignupDrawer, setShowSignupDrawer] = useState<boolean>(false);
  const searchParams = useSearchParams();
  const redirectTo = safeRedirectPath(searchParams.get("redirect"));

  const loginMutation = useMutation({
    mutationFn: async ({ email, password }: LoginInputs) => {
      const { error } = await authClient.signIn.email({ email, password });
      if (error)
        throw new Error(authErrorMessage(error, "Invalid email or password"));
    },
    onSuccess: () => {
      toast.success("Welcome back");
      window.location.href = redirectTo;
    },
    onError: (error: Error) => {
      toast.error(requestErrorMessage(error));
    },
  });

  const onSubmit: SubmitHandler<LoginInputs> = (data) =>
    loginMutation.mutate(data);

  return { onSubmit, loginMutation, showSignupDrawer, setShowSignupDrawer };
}
