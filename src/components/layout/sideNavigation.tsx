"use client";

import Link from "next/link";
import cn from "classnames";
import { usePathname } from "next/navigation";
import Brand from "../ui/brand";
import UserAvatar from "../ui/userAvatar";
import { useAuthStore } from "@/features/auth/useAuthStore";
import { isNavItemActive, navItems } from "./bottomNavigation";

/** Left sidebar shown from the `lg` breakpoint up. Phones use the bottom nav. */
export default function SideNavigation() {
  const pathname = usePathname();
  const { userData } = useAuthStore();
  const profile = userData?.profile;

  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-64 flex-col border-r border-gray-200 bg-white">
      <div className="px-6 py-7">
        <Link href="/home" aria-label="Expense tracker home">
          <Brand />
        </Link>
      </div>
      <nav aria-label="Main" className="flex-1 px-3">
        <ul className="space-y-1 md:space-y-3">
          {navItems.map((item) => {
            const isActive = isNavItemActive(pathname, item.link);
            return (
              <li key={item.link}>
                <Link
                  href={item.link}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-xl p-3 md:p-5 text-sm md:text-base font-medium transition-colors",
                    isActive
                      ? "bg-primary-50 text-primary-700"
                      : "text-gray-600 hover:bg-gray-100 hover:text-primary-600",
                  )}
                >
                  {item.icon(isActive)}
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <Link
        href="/settings/account"
        className="m-3 flex items-center gap-3 rounded-xl p-3 hover:bg-gray-100"
      >
        <UserAvatar
          firstName={profile?.firstName}
          lastName={profile?.lastName}
          photoUrl={profile?.profilePhotoUrl}
          className="size-9"
        />
        <span className="min-w-0">
          <span className="block text-sm font-medium text-black-800 truncate">
            {profile?.firstName
              ? `${profile.firstName} ${profile.lastName}`
              : "Account"}
          </span>
          <span className="block text-xs text-gray-500 truncate">
            {profile?.email}
          </span>
        </span>
      </Link>
    </aside>
  );
}
