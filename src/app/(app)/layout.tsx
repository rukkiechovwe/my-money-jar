"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/features/auth/useAuthStore";
import { useBudgetStore } from "@/features/budgets/useBudgetStore";
import { fetchUserProfile } from "@/features/auth/api";
import { GetAllBudgetsApi } from "@/features/budgets/api";
import SideNavigation from "@/components/layout/sideNavigation";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { setProfile } = useAuthStore();
  const { setBudgets, setLoading } = useBudgetStore();

  const { data: profileResponse } = useQuery({
    queryKey: ["getUserProfile"],
    queryFn: fetchUserProfile,
    refetchOnWindowFocus: false,
  });

  const { data: budgets, isLoading: isLoadingBudgets } = useQuery({
    queryKey: ["getAllBudgets"],
    queryFn: GetAllBudgetsApi,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (profileResponse?.success) setProfile(profileResponse.data);
  }, [profileResponse, setProfile]);

  useEffect(() => {
    if (budgets) setBudgets(budgets);
  }, [budgets, setBudgets]);

  useEffect(() => {
    setLoading(isLoadingBudgets);
  }, [isLoadingBudgets, setLoading]);

  return (
    <div className="min-h-screen bg-white lg:bg-gray-50">
      <SideNavigation />
      <div className="lg:pl-64">
        <div className="mx-auto w-full min-h-screen bg-white lg:bg-transparent">
          {children}
        </div>
      </div>
    </div>
  );
}
