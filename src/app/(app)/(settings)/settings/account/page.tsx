'use client';
import InnerPageHeader from '@/components/layout/innerPageHeader';
import Input from '@/components/ui/input';
import UserAvatar from '@/components/ui/userAvatar';
import { useAuthStore } from '@/features/auth/useAuthStore';

const Page = () => {
  const { userData } = useAuthStore();
  const profile = userData?.profile;

  return (
    <div className="relative max-w-xl">
      <InnerPageHeader isHeaderDark link="/settings" title="Personal Information" />

      <div className="space-y-4 p-6">
        <div className="bg-gray-100 border border-gray-200 px-6 py-10 rounded-[20px]">
          <UserAvatar
            firstName={profile?.firstName}
            lastName={profile?.lastName}
            className="size-[110px] rounded-[28px] text-3xl mx-auto"
          />
        </div>
        <Input label="Name" inputName="name" type="text" placeholder="" value={profile?.name ?? ''} readOnly />
        <Input
          label="Email address"
          inputName="emailAddress"
          type="email"
          placeholder=""
          value={profile?.email ?? ''}
          readOnly
        />
      </div>
    </div>
  );
};

export default Page;
