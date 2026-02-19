'use client';
import { useFirebase, useDoc, useMemoFirebase, useCollection } from '@/firebase';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight, Briefcase, Building, FileText, Users, Loader2 } from 'lucide-react';
import { doc, collection, query, where } from 'firebase/firestore';
import { User as AppUser, StudentProfile, CompanyProfile, InternshipApplication, InternshipPosting } from '@/lib/types';
import { StatCard } from '@/components/dashboard/stat-card';
import { useMemo } from 'react';
import { ApplicationStatusChart } from '@/components/dashboard/company/application-status-chart';
import { ApplicationsOverTimeChart } from '@/components/dashboard/company/applications-over-time-chart';

export default function DashboardPage() {
  const { user, firestore, isUserLoading } = useFirebase();

  // Existing profile queries
  const userProfileRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<AppUser>(userProfileRef);

  const studentProfileRef = useMemoFirebase(() => (user && userProfile?.role === 'student' ? doc(firestore, 'users', user.uid, 'studentProfile', user.uid) : null), [user, userProfile]);
  const { data: studentProfile, isLoading: isStudentProfileLoading } = useDoc<StudentProfile>(studentProfileRef);
  
  const companyProfileRef = useMemoFirebase(() => (user && userProfile?.role === 'company' ? doc(firestore, 'users', user.uid, 'companyProfile', user.uid) : null), [user, userProfile]);
  const { data: companyProfile, isLoading: isCompanyProfileLoading } = useDoc<CompanyProfile>(companyProfileRef);

  // New data queries for stats
  const applicationsCollectionRef = useMemoFirebase(() => collection(firestore, 'internship_applications'), [firestore]);
  const studentApplicationsQuery = useMemoFirebase(() => {
      if (!user || userProfile?.role !== 'student') return null;
      return query(applicationsCollectionRef, where('_authorizedUsers', 'array-contains', user.uid));
  }, [applicationsCollectionRef, user, userProfile]);
  const { data: studentApplications, isLoading: isLoadingStudentApps } = useCollection<InternshipApplication>(studentApplicationsQuery);

  const postingsCollectionRef = useMemoFirebase(() => collection(firestore, 'internship_postings'), [firestore]);
  const companyPostingsQuery = useMemoFirebase(() => {
      if (!user || userProfile?.role !== 'company') return null;
      return query(postingsCollectionRef, where('companyProfileId', '==', user.uid));
  }, [postingsCollectionRef, user, userProfile]);
  const { data: companyPostings, isLoading: isLoadingCompanyPostings } = useCollection<InternshipPosting>(companyPostingsQuery);

  const companyApplicationsQuery = useMemoFirebase(() => {
      if (!user || userProfile?.role !== 'company') return null;
      return query(applicationsCollectionRef, where('_authorizedUsers', 'array-contains', user.uid));
  }, [applicationsCollectionRef, user, userProfile]);
  const { data: companyApplications, isLoading: isLoadingCompanyApps } = useCollection<InternshipApplication>(companyApplicationsQuery);

  const isLoading = isUserLoading || isProfileLoading || isStudentProfileLoading || isCompanyProfileLoading || isLoadingStudentApps || isLoadingCompanyPostings || isLoadingCompanyApps;
  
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

  if (isLoading) {
    return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin" /></div>;
  }
  
  if (!user) {
    redirect('/login');
    return null;
  }

  if (!userProfile) {
    return (
        <div className="flex h-full items-center justify-center">
            <div className="text-center">
                <p className="text-lg font-semibold">We're having trouble loading your profile.</p>
                <p className="text-muted-foreground">This can happen if your account is still being set up. Please try refreshing in a moment.</p>
            </div>
        </div>
    );
  }

  const isStudentProfileIncomplete = userProfile.role === 'student' && studentProfile && (!studentProfile.summary || !studentProfile.headline || (studentProfile.skills || []).length === 0);
  const isCompanyProfileIncomplete = userProfile.role === 'company' && companyProfile && (!companyProfile.description || !companyProfile.industry);

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold tracking-tight">Welcome, {userProfile.name.split(' ')[0]}!</h1>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {userProfile.role === 'student' && (
          <>
            <StatCard 
              title="Applications Submitted" 
              value={studentApplications?.length ?? 0}
              icon={FileText}
              isLoading={isLoadingStudentApps}
            />
             <StatCard 
              title="Active Applications" 
              value={studentApplications?.filter(app => app.status !== 'rejected' && app.status !== 'accepted').length ?? 0}
              icon={Briefcase}
              isLoading={isLoadingStudentApps}
            />
          </>
        )}
        {userProfile.role === 'company' && (
          <>
            <StatCard 
              title="Internships Posted" 
              value={companyPostings?.length ?? 0}
              icon={Briefcase}
              isLoading={isLoadingCompanyPostings}
            />
            <StatCard 
              title="Total Applicants" 
              value={companyApplications?.length ?? 0}
              icon={Users}
              isLoading={isLoadingCompanyApps}
            />
          </>
        )}
      </div>

      {userProfile.role === 'company' && companyApplications && companyApplications.length > 0 && (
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
      )}
      
      {isStudentProfileIncomplete && (
        <Card className="bg-amber-50 border-amber-200 dark:bg-amber-950 dark:border-amber-800">
          <CardHeader>
            <CardTitle>Complete Your Profile</CardTitle>
            <CardDescription>
              A complete profile helps you stand out to recruiters. Add your summary, headline, and skills.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/dashboard/profile">
                Go to Profile
                <ArrowRight className="ml-2 h-4 w-4"/>
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {isCompanyProfileIncomplete && (
        <Card className="bg-amber-50 border-amber-200 dark:bg-amber-950 dark:border-amber-800">
          <CardHeader>
            <CardTitle>Complete Your Company Profile</CardTitle>
            <CardDescription>
              Provide more details about your company to attract the best candidates.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/dashboard/profile">
                Go to Profile
                <ArrowRight className="ml-2 h-4 w-4"/>
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {userProfile.role === 'student' && (
        <Card>
          <CardHeader>
            <CardTitle>Ready to find your dream internship?</CardTitle>
            <CardDescription>
              Your next career move is just a click away. Browse hundreds of opportunities from top companies.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="group">
              <Link href="/dashboard/internships">
                Browse Internships
                <Briefcase className="ml-2 h-4 w-4"/>
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {userProfile.role === 'company' && (
        <Card>
          <CardHeader>
            <CardTitle>Find the perfect talent for your team.</CardTitle>
            <CardDescription>
              Manage your company profile, post new internships, and review applications from top students.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row gap-4">
             <Button asChild className="group">
              <Link href="/dashboard/internships/new">
                Post an Internship
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/dashboard/profile">
                Manage Company Profile
                 <Building className="ml-2 h-4 w-4"/>
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

       {userProfile.role === 'admin' && (
        <Card>
          <CardHeader>
            <CardTitle>Admin Dashboard</CardTitle>
            <CardDescription>
              You have administrative privileges. You can manage users, oversee internship postings, and view platform analytics.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/dashboard/admin">
                Go to Admin Panel
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

    </div>
  );
}
