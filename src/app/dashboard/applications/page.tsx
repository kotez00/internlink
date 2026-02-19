'use client';

import React from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { InternshipApplication } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { ApplicationCard } from '@/components/dashboard/application-card';
import { redirect } from 'next/navigation';

export default function ApplicationsPage() {
  const { user, firestore, isUserLoading } = useFirebase();

  const applicationsCollectionRef = useMemoFirebase(() => collection(firestore, 'internship_applications'), [firestore]);

  const applicationsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
        applicationsCollectionRef, 
        where('_authorizedUsers', 'array-contains', user.uid),
        orderBy('applicationDate', 'desc')
    );
  }, [applicationsCollectionRef, user]);

  const { data: applications, isLoading: isLoadingApplications } = useCollection<InternshipApplication>(applicationsQuery);

  if (isUserLoading || isLoadingApplications) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="ml-4">Loading your applications...</p>
      </div>
    );
  }

  if (!user) {
    redirect('/login');
    return null;
  }
  
  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold tracking-tight">My Applications</h1>
      {applications && applications.length > 0 ? (
        <div className="space-y-4">
          {applications.map((app) => (
            <ApplicationCard key={app.id} application={app} />
          ))}
        </div>
      ) : (
        <div className="text-center text-muted-foreground col-span-full mt-8 rounded-lg border border-dashed py-12">
            <h2 className="text-xl font-semibold">No Applications Found</h2>
            <p>You haven&apos;t applied to any internships yet.</p>
        </div>
      )}
    </div>
  );
}
