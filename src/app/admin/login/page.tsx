'use client';

import { AdminLoginForm } from '@/components/auth/admin-login-form';
import { useUser } from '@/firebase';
import { redirect } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useEffect } from 'react';
import Image from 'next/image';

export default function AdminLoginPage() {
  const { user, isAdmin, isUserLoading, isAdminLoading } = useUser();

  const isLoading = isUserLoading || (user && isAdminLoading);

  useEffect(() => {
    if (!isLoading && user) {
      if (isAdmin) {
        redirect('/dashboard/admin');
      } else {
        // A non-admin user landed on the admin login page.
        // Send them to their regular dashboard.
        redirect('/dashboard');
      }
    }
  }, [isLoading, user, isAdmin]);

  // If we are loading, or if there is a user (which means the useEffect will trigger a redirect),
  // show a loader.
  if (isLoading || user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  
  // If not loading and no user, we can safely show the login form.
  return (
    <div className="relative flex min-h-screen items-center justify-center p-4">
      <Image
        src="/assets/adminbg.jpg"
        alt="Industrial plant background"
        fill
        priority
        className="object-cover -z-10"
      />
      <div className="absolute inset-0 bg-black/50 -z-10" />
      <AdminLoginForm />
    </div>
  );
}
