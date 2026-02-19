'use client';

import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { InternshipApplication } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { ApplicantsTable } from '@/components/dashboard/company/applicants-table';
import { redirect } from 'next/navigation';

export default function AllApplicantsPage() {
  const { user, firestore, userProfile, isUserLoading, isProfileLoading } = useFirebase();

  const applicationsCollectionRef = useMemoFirebase(() => collection(firestore, 'internship_applications'), [firestore]);

  const allCompanyApplicationsQuery = useMemoFirebase(() => {
    if (!user || !userProfile || userProfile.role !== 'company') return null;
    // This query is provably secure because the rules check if the user's UID is in this array.
    return query(
        applicationsCollectionRef, 
        where('_authorizedUsers', 'array-contains', user.uid)
    );
  }, [applicationsCollectionRef, user, userProfile]);

  const { data: applications, isLoading: areApplicationsLoading } = useCollection<InternshipApplication>(allCompanyApplicationsQuery);

  const isLoading = isUserLoading || isProfileLoading || areApplicationsLoading;

  if (isLoading) {
      return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (!user) {
      redirect("/login");
      return null;
  }
  
  if (userProfile?.role !== 'company') {
      redirect('/dashboard');
      return null;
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
