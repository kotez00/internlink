'use client';

import React, { useMemo, useState } from 'react';
import { useUser, useCollection, useFirestore } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { InternshipApplication } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { ApplicationCard } from '@/components/dashboard/application-card';
import { redirect } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

type ApplicationStatus = InternshipApplication['status'];
const TABS: { value: string; label: string; statuses?: ApplicationStatus[] }[] = [
    { value: 'all', label: 'All' },
    { value: 'active', label: 'Active', statuses: ['submitted', 'reviewed', 'shortlisted'] },
    { value: 'accepted', label: 'Accepted', statuses: ['accepted'] },
    { value: 'rejected', label: 'Rejected', statuses: ['rejected'] },
];

export default function ApplicationsPage() {
  const { user, userProfile, isUserLoading, isProfileLoading } = useUser();
  const firestore = useFirestore();
  const [activeTab, setActiveTab] = useState(TABS[0].value);

  const applicationsQuery = useMemo(() => {
    if (!firestore || !user || userProfile?.role !== 'student') return null;
    return query(
        collection(firestore, 'internship_applications'), 
        where('studentUserId', '==', user.uid)
    );
  }, [firestore, user, userProfile]);

  const { data: applications, isLoading: isLoadingApplications } = useCollection<InternshipApplication>(applicationsQuery);

  const filteredApplications = useMemo(() => {
    if (!applications) return [];
    const sortedApplications = [...applications].sort((a, b) => new Date(b.applicationDate).getTime() - new Date(a.applicationDate).getTime());
    
    const activeTabInfo = TABS.find(tab => tab.value === activeTab);
    if (!activeTabInfo || !activeTabInfo.statuses) return sortedApplications;
    return sortedApplications.filter(app => activeTabInfo.statuses!.includes(app.status));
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
      return (
        <Card className="w-full max-w-lg mx-auto mt-8">
            <CardHeader>
                <CardTitle>Access Denied</CardTitle>
                <CardDescription>
                    This page is for student accounts only. Your current profile does not have the required permissions.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                    If you believe this is an error, please contact support. If you are trying to view your applications, please ensure you are logged in with your student account.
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
