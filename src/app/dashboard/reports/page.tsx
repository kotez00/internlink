'use client';

import { useUser, useCollection, useFirestore } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { InternshipApplication, InternshipPosting } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { redirect } from 'next/navigation';
import { useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { StatCard } from '@/components/dashboard/stat-card';
import { ApplicationStatusChart } from '@/components/dashboard/company/application-status-chart';
import { ApplicationsOverTimeChart } from '@/components/dashboard/company/applications-over-time-chart';
import { Briefcase, Users, FileText } from 'lucide-react';

export default function ReportsPage() {
  const { user, userProfile, isUserLoading, isProfileLoading } = useUser();
  const firestore = useFirestore();

  // Queries for stats
  const companyPostingsQuery = useMemo(() => {
      if (!firestore || !user || (userProfile?.role !== 'company' && userProfile?.role !== 'admin')) return null;
      // If admin, we could potentially show all postings, but for now we stick to the company-centric view or adjust the logic.
      // For a true admin view, the query should be different.
      const baseQuery = collection(firestore, 'internship_postings');
      return userProfile?.role === 'company' ? query(baseQuery, where('companyProfileId', '==', user.uid)) : baseQuery;
  }, [firestore, user, userProfile]);
  const { data: companyPostings, isLoading: isLoadingCompanyPostings } = useCollection<InternshipPosting>(companyPostingsQuery);

  const companyApplicationsQuery = useMemo(() => {
      if (!firestore || !user || (userProfile?.role !== 'company' && userProfile?.role !== 'admin')) return null;
      const baseQuery = collection(firestore, 'internship_applications');
      return userProfile?.role === 'company' ? query(baseQuery, where('companyUserId', '==', user.uid)) : baseQuery;
  }, [firestore, user, userProfile]);
  const { data: companyApplications, isLoading: isLoadingCompanyApps } = useCollection<InternshipApplication>(companyApplicationsQuery);

  const isLoading = isUserLoading || isProfileLoading || isLoadingCompanyPostings || isLoadingCompanyApps;

  const applicationStatusData = useMemo(() => {
    if (!companyApplications) return [];
    
    const statusCounts: Record<InternshipApplication['status'], number> = {
      submitted: 0,
      reviewed: 0,
      shortlisted: 0,
      accepted: 0,
      rejected: 0,
    };

    companyApplications.forEach(app => {
      if (app.status in statusCounts) {
        statusCounts[app.status]++;
      }
    });

    const orderedStatuses: InternshipApplication['status'][] = ['submitted', 'reviewed', 'shortlisted', 'accepted', 'rejected'];

    return orderedStatuses.map(status => ({
        name: status.charAt(0).toUpperCase() + status.slice(1),
        count: statusCounts[status],
    }));
  }, [companyApplications]);

  const uniqueApplicants = useMemo(() => {
    if (!companyApplications) return 0;
    const studentIds = new Set(companyApplications.map(app => app.studentUserId));
    return studentIds.size;
  }, [companyApplications]);
  

  if (isLoading) {
      return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (!user) {
      redirect("/login");
      return null;
  }
  
  if (!userProfile || (userProfile.role !== 'company' && userProfile.role !== 'admin')) {
      return (
        <Card className="w-full max-w-lg mx-auto mt-8">
            <CardHeader>
                <CardTitle>Access Denied</CardTitle>
                <CardDescription>
                    This page is for company and admin accounts only. Your current profile does not have the required permissions.
                </CardDescription>
            </CardHeader>
            <CardContent>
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
            <h1 className="font-headline text-3xl font-bold tracking-tight">Reports & Analytics</h1>
            <p className="text-muted-foreground">An overview of your company's recruitment activity.</p>
        </div>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
             <StatCard 
              title="Total Postings" 
              value={companyPostings?.length ?? 0}
              icon={Briefcase}
              isLoading={isLoadingCompanyPostings}
            />
            <StatCard 
              title="Total Applications" 
              value={companyApplications?.length ?? 0}
              icon={FileText}
              isLoading={isLoadingCompanyApps}
            />
            <StatCard 
              title="Unique Applicants" 
              value={uniqueApplicants}
              icon={Users}
              isLoading={isLoadingCompanyApps}
            />
        </div>

        {companyApplications && companyApplications.length > 0 ? (
            <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Application Funnel</CardTitle>
                        <CardDescription>A breakdown of applicant statuses across all your postings.</CardDescription>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <ApplicationStatusChart data={applicationStatusData} />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Application Activity</CardTitle>
                        <CardDescription>A summary of incoming applications over time.</CardDescription>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <ApplicationsOverTimeChart applications={companyApplications} />
                    </CardContent>
                </Card>
            </div>
        ) : (
             <Card>
                <CardHeader>
                    <CardTitle>No Data Yet</CardTitle>
                    <CardDescription>
                        As you post opportunities and receive applications, your reports and analytics will appear here.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                     <Button asChild>
                        <Link href="/dashboard/internships/new">Post an Opportunity</Link>
                    </Button>
                </CardContent>
            </Card>
        )}
    </div>
  );
}
