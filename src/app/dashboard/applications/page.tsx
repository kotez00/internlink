'use client';

import React, { useMemo, useState } from 'react';
import { useFirebase, useCollection, useDoc, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, doc } from 'firebase/firestore';
import { InternshipApplication, User as AppUser } from '@/lib/types';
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
  const { user, firestore, isUserLoading } = useFirebase();
  const [activeTab, setActiveTab] = useState(TABS[0].value);

  const userProfileRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<AppUser>(userProfileRef);

  const applicationsCollectionRef = useMemoFirebase(() => collection(firestore, 'internship_applications'), [firestore]);

  // Query for applications where the user is the student.
  const applicationsQuery = useMemoFirebase(() => {
    if (!user || !userProfile || userProfile.role !== 'student') return null;
    return query(
        applicationsCollectionRef, 
        where('_authorizedUsers', 'array-contains', user.uid),
        orderBy('applicationDate', 'desc')
    );
  }, [applicationsCollectionRef, user, userProfile]);

  const { data: applications, isLoading: isLoadingApplications } = useCollection<InternshipApplication>(applicationsQuery);

  const filteredApplications = useMemo(() => {
    if (!applications) return [];
    const activeTabInfo = TABS.find(tab => tab.value === activeTab);
    if (!activeTabInfo || activeTabInfo.value === 'all') return applications;
    return applications.filter(app => activeTabInfo.statuses.includes(app.status));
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
