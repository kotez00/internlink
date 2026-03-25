'use client';

import { useMemo, useEffect, useState } from 'react';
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
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!isUserLoading && !user) {
      redirect('/login');
    }
  }, [isUserLoading, user]);

  const isLoading = isUserLoading || (user && isProfileLoading);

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

  if (!mounted) {
    // Return an empty shell with the background color to match the layout perfectly during hydration.
    // This avoids all structural mismatches (like <a> or <img> gaps).
    return <div className="min-h-screen bg-background" />;
  }

  if (isLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <img src="/assets/internlink_transparent.png" alt="Logo" className="h-16 w-auto animate-pulse" />
        <p className="ml-4 animate-pulse">Loading dashboard...</p>
      </div>
    );
  }

  // This handles the case where the user is logged in, but we are still fetching their profile,
  // or the profile failed to load.
  if (!combinedUser) {
    if (profileError) {
      console.error("Profile loading error:", profileError);
      return (
        <div className="flex h-screen items-center justify-center p-4 text-center">
          <div>
            <p className="font-semibold text-destructive">Error loading your profile.</p>
            <p className="text-sm text-muted-foreground">We couldn't fetch your user details. Please try refreshing the page.</p>
          </div>
        </div>
      );
    }
     // If user is authenticated but profile isn't loaded yet, show a loading state.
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
