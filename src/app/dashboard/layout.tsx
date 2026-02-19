'use client';

import { useMemo, useEffect } from 'react';
import { redirect } from 'next/navigation';
import { SidebarNav } from '@/components/dashboard/sidebar-nav';
import { useUser } from '@/firebase';
import { Logo } from '@/components/logo';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, userProfile, isUserLoading, isProfileLoading, profileError } = useUser();

  useEffect(() => {
    if (!isUserLoading && !user) {
      redirect('/login');
    }
  }, [isUserLoading, user]);

  const isLoading = isUserLoading || isProfileLoading;

  const combinedUser = useMemo(() => {
    if (user && userProfile) {
      return {
        id: user.uid,
        email: user.email!,
        name: user.displayName || userProfile.name,
        role: userProfile.role,
        avatarUrl: user.photoURL || userProfile.avatarUrl,
      };
    }
    return null;
  }, [user, userProfile]);

  if (isLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Logo imageClassName="h-16" />
        <p className="ml-4 animate-pulse">Loading dashboard...</p>
      </div>
    );
  }

  if (!combinedUser) {
    if (profileError) {
      console.error(profileError);
      return (
        <div className="flex h-screen items-center justify-center">
          <p>Error loading your profile. Please try again later.</p>
        </div>
      );
    }
     return (
      <div className="flex h-screen items-center justify-center">
        <Logo imageClassName="h-16" />
        <p className="ml-4 animate-pulse">Finalizing setup...</p>
      </div>
    );
  }

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <SidebarNav user={combinedUser} />
      <div className="flex flex-col">
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
