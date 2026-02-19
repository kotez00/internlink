'use client';

import { useMemo, useEffect } from 'react';
import { redirect } from 'next/navigation';
import { SidebarNav } from '@/components/dashboard/sidebar-nav';
import { useUser, useDoc, useMemoFirebase, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { User } from '@/lib/types';
import { Logo } from '@/components/logo';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [user, firestore]
  );
  const {
    data: userProfile,
    isLoading: isProfileLoading,
    error,
  } = useDoc<User>(userDocRef);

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
    // This can happen if the user doc hasn't been created yet after signup
    // or if there is an error fetching it.
    if (error) {
      console.error(error);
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
