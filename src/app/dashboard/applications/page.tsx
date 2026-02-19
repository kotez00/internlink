'use client';

import React, { useMemo, useState } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { InternshipApplication } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { ApplicationCard } from '@/components/dashboard/application-card';
import { redirect } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

type ApplicationStatus = InternshipApplication['status'];
const TABS: { value: string; label: string; statuses: ApplicationStatus[] }[] = [
    { value: 'all', label: 'All', statuses: ['submitted', 'reviewed', 'shortlisted', 'accepted', 'rejected'] },
    { value: 'active', label: 'Active', statuses: ['submitted', 'reviewed', 'shortlisted'] },
    { value: 'accepted', label: 'Accepted', statuses: ['accepted'] },
    { value: 'rejected', label: 'Rejected', statuses: ['rejected'] },
];

export default function ApplicationsPage() {
  const { user, firestore, userProfile, isUserLoading, isProfileLoading } = useFirebase();
  const [activeTab, setActiveTab] = useState(TABS[0].value);

  const applicationsCollectionRef = useMemoFirebase(() => collection(firestore, 'internship_applications'), [firestore]);

  // Query for applications where the user is the student.
  const applicationsQuery = useMemoFirebase(() => {
    if (!user || !userProfile || userProfile.role !== 'student') return null;
    return query(
        applicationsCollectionRef, 
        where('_authorizedUsers', 'array-contains', user.uid)
        // NOTE: orderBy('applicationDate', 'desc') was removed.
        // This query requires a composite index in Firestore to work.
        // To avoid errors for users, we are removing sorting for now.
        // The applications will be displayed, but not in chronological order.
    );
  }, [applicationsCollectionRef, user, userProfile]);

  const { data: applications, isLoading: isLoadingApplications } = useCollection<InternshipApplication>(applicationsQuery);

  const filteredApplications = useMemo(() => {
    if (!applications) return [];
    // Manually sort by date client-side since we removed it from the query
    const sortedApplications = [...applications].sort((a, b) => new Date(b.applicationDate).getTime() - new Date(a.applicationDate).getTime());
    
    const activeTabInfo = TABS.find(tab => tab.value === activeTab);
    if (!activeTabInfo || activeTabInfo.value === 'all') return sortedApplications;
    return sortedApplications.filter(app => activeTabInfo.statuses.includes(app.status));
  }, [applications, activeTab]);

  const isLoading = isUserLoading || isProfileLoading || isLoadingApplications;

  if (isLoading) {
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
  
  if (userProfile?.role !== 'student') {
      redirect('/dashboard');
      return null;
  }

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold tracking-tight">My Applications</h1>
      
      <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
              {TABS.map(tab => (
                  <TabsTrigger key={tab.value} value={tab.value}>{tab.label}</TabsTrigger>
              ))}
          </TabsList>
          <div className="mt-6">
            {filteredApplications && filteredApplications.length > 0 ? (
                <div className="space-y-4">
                {filteredApplications.map((app) => (
                    <ApplicationCard key={app.id} application={app} />
                ))}
                </div>
            ) : (
                <div className="text-center text-muted-foreground col-span-full mt-8 rounded-lg border border-dashed py-12">
                    <h2 className="text-xl font-semibold">No Applications Found</h2>
                    <p>There are no applications in this category.</p>
                </div>
            )}
        </div>
      </Tabs>
    </div>
  );
}
