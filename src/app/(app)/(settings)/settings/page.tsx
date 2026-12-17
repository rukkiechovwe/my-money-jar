"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { BsChevronRight } from "react-icons/bs";
import DashboardWrapper from "@/components/layout/dashboardWrapper";
import DashboardHeader from "@/components/layout/DashboardHeader";
import Button from "@/components/ui/button";
import UserAvatar from "@/components/ui/userAvatar";
import { Icons } from "@/components/icons";
import { useAuthStore } from "@/features/auth/useAuthStore";

const settingsItems = [
  {
    name: "Budget Categories",
    icon: Icons.category,
    link: "/settings/budget-categories",
  },
  { name: "Reports", icon: Icons.document, link: "/reports" },
  { name: "Password", icon: Icons.keySquare, link: "/settings/password" },
];

export default function Page() {
  const { userData, logout } = useAuthStore();
  const profile = userData?.profile;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="pb-8"
    >
      <DashboardWrapper>
        <DashboardHeader
          headerTitle="Settings"
          description="Budget & track your expenses easily."
        >
          <Link
            href="/settings/account"
            className="mt-2 p-4 flex justify-between items-center w-full bg-white rounded-2xl shadow-[8px_8px_8px_0px_#4C1D950D]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <UserAvatar
                firstName={profile?.firstName}
                lastName={profile?.lastName}
                photoUrl={profile?.profilePhotoUrl}
                className="size-12"
              />
              <div className="min-w-0">
                <p className="font-medium text-black-970 text-base sm:text-lg truncate">
                  {profile?.firstName
                    ? `${profile.firstName} ${profile.lastName}`
                    : "User"}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {profile?.email}
                </p>
              </div>
            </div>
            <BsChevronRight size={20} />
          </Link>
        </DashboardHeader>

        <div className="p-page space-y-section">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-stack">
            {settingsItems.map((item) => (
              <Link
                href={item.link}
                key={item.name}
                className="block p-card bg-gray-100 hover:bg-primary-50 border border-gray-200 rounded-[20px] space-y-2 text-gray-600 transition-colors"
              >
                <span className="bg-white w-10 h-10 rounded-full flex items-center justify-center text-primary-600">
                  {item.icon}
                </span>
                <span className="block text-sm">{item.name}</span>
              </Link>
            ))}
          </div>
          <Button
            className="!text-red-600 !bg-red-100 hover:!bg-red-200 md:max-w-xs"
            onClick={logout}
          >
            {Icons.logout} <span>Logout</span>
          </Button>
        </div>
      </DashboardWrapper>
    </motion.div>
  );
}
