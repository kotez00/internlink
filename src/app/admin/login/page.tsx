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
    if (!isLoading) {
      if (user && isAdmin) {
        redirect('/dashboard/admin');
      } else if (user && !isAdmin) {
        // A non-admin user landed on the admin login page.
        // Send them to their regular dashboard.
        redirect('/dashboard');
      }
    }
  }, [isLoading, user, isAdmin]);

  if (isLoading || (user && !isAdmin)) {
    // Show loader if we are checking auth/admin status, or if a user is logged in (while we redirect).
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  
  if (user && isAdmin) {
    redirect('/dashboard/admin');
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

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
