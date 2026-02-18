'use client';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight, Briefcase, Building, Loader2 } from 'lucide-react';
import { doc } from 'firebase/firestore';
import { User as AppUser, StudentProfile, CompanyProfile } from '@/lib/types';

export default function DashboardPage() {
  const { user, firestore, isUserLoading } = useFirebase();

  const userProfileRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<AppUser>(userProfileRef);

  const studentProfileRef = useMemoFirebase(() => (user && userProfile?.role === 'student' ? doc(firestore, 'users', user.uid, 'studentProfile', user.uid) : null), [user, userProfile]);
  const { data: studentProfile, isLoading: isStudentProfileLoading } = useDoc<StudentProfile>(studentProfileRef);
  
  const companyProfileRef = useMemoFirebase(() => (user && userProfile?.role === 'company' ? doc(firestore, 'users', user.uid, 'companyProfile', user.uid) : null), [user, userProfile]);
  const { data: companyProfile, isLoading: isCompanyProfileLoading } = useDoc<CompanyProfile>(companyProfileRef);

  const isLoading = isUserLoading || isProfileLoading || isStudentProfileLoading || isCompanyProfileLoading;
  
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
