'use client';

import { useUser, useCollection, useFirestore } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { InternshipApplication } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { ApplicantsTable } from '@/components/dashboard/company/applicants-table';
import { redirect } from 'next/navigation';
import { useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function AllApplicantsPage() {
  const { user, userProfile, isUserLoading, isProfileLoading } = useUser();
  const firestore = useFirestore();

  const allCompanyApplicationsQuery = useMemo(() => {
    if (!firestore || !user || !userProfile || userProfile.role !== 'company') return null;
    return query(
        collection(firestore, 'internship_applications'), 
        where('companyUserId', '==', user.uid)
    );
  }, [firestore, user, userProfile]);

  const { data: applications, isLoading: areApplicationsLoading } = useCollection<InternshipApplication>(allCompanyApplicationsQuery);

  const isLoading = isUserLoading || isProfileLoading || areApplicationsLoading;

  if (isLoading) {
      return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (!user) {
      redirect("/login");
      return null;
  }
  
  if (!userProfile || userProfile.role !== 'company') {
      return (
        <Card className="w-full max-w-lg mx-auto mt-8">
            <CardHeader>
                <CardTitle>Access Denied</CardTitle>
                <CardDescription>
                    This page is for company accounts only. Your current profile does not have the required permissions.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                    If you believe this is an error, please contact support. If you are trying to manage company postings, please ensure you are logged in with your company account.
                </p>
                <Button asChild>
                    <Link href="/dashboard">Return to Dashboard</Link>
                </Button>
            </CardContent>
        </Card>
      );
  }

  return (
    <div className="space-y-6">
        <div className="space-y-1">
            <h1 className="font-headline text-3xl font-bold tracking-tight">All Applicants</h1>
            <p className="text-muted-foreground">Review applications from all your internship postings.</p>
        </div>
        <ApplicantsTable applications={applications || []} />
    </div>
  );
}
