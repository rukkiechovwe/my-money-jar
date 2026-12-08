"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "../store/useAuthStore";
import { useBudgetStore } from "../store/useBudgetStore";
import { fetchUserProfile } from "../services/AuthenticationService";
import { GetAllBudgetsApi } from "../services/BudgetService";
import Loader from "../_components/loader";
import SideNavigation from "../_components/nav/sideNavigation";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { setProfile } = useAuthStore();
  const { setBudgets, setLoading } = useBudgetStore();

  // The middleware only lets this layout render when a session cookie exists.
  // A missing or expired session makes these requests 401, which sends the user to /login.
  const { data: profileResponse, isLoading: isLoadingProfile } = useQuery({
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
      {/* Leaves room for the sidebar on desktop and caps line length on wide screens. */}
      <div className="lg:pl-64">
        <div className="mx-auto w-full min-h-screen bg-white lg:bg-transparent">
          {isLoadingProfile ? <Loader /> : children}
        </div>
      </div>
    </div>
  );
}
