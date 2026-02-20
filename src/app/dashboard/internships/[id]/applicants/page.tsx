'use client';
import { useUser, useCollection, useFirestore, useDoc } from "@/firebase";
import { redirect, useParams } from "next/navigation";
import { collection, query, where, doc } from 'firebase/firestore';
import { InternshipPosting, InternshipApplication } from '@/lib/types';
import { Loader2, AlertTriangle, Building } from 'lucide-react';
import { ApplicantsTable } from "@/components/dashboard/company/applicants-table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ApplicantsPage() {
    const { user, userProfile, isUserLoading, isProfileLoading } = useUser();
    const firestore = useFirestore();
    const params = useParams();
    const internshipId = params.id as string;
    
    const internshipRef = useMemo(() => (firestore && internshipId ? doc(firestore, 'internship_postings', internshipId) : null), [firestore, internshipId]);
    const { data: internship, isLoading: isInternshipLoading, error: internshipError } = useDoc<InternshipPosting>(internshipRef);

    const applicationsQuery = useMemo(() => {
        if (!firestore || !internshipId || !user) return null;
        return query(
            collection(firestore, 'internship_applications'), 
            where('companyUserId', '==', user.uid),
            where('internshipPostingId', '==', internshipId)
        );
    }, [firestore, internshipId, user]);

    const { data: applications, isLoading: areApplicationsLoading } = useCollection<InternshipApplication>(applicationsQuery);

    const isLoading = isUserLoading || isProfileLoading || isInternshipLoading || areApplicationsLoading;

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
                    <Button asChild>
                        <Link href="/dashboard">Return to Dashboard</Link>
                    </Button>
                </CardContent>
            </Card>
        );
    }

    if (!internship) {
        return (
            <div className="container mx-auto p-4">
                 <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Error Loading Internship</AlertTitle>
                    <AlertDescription>
                        We couldn't load the internship for which you are trying to view applicants. It may have been deleted or there could be a permission issue.
                        {internshipError && (
                            <pre className="mt-4 whitespace-pre-wrap rounded-md bg-muted p-4 font-mono text-xs">
                                {internshipError.message}
                            </pre>
                        )}
                         <Button asChild variant="outline" className="mt-4">
                            <Link href="/dashboard/internships">Back to Internships</Link>
                        </Button>
                    </AlertDescription>
                </Alert>
            </div>
        );
    }
    
    if (internship.companyProfileId !== user.uid) {
        return (
             <Card className="w-full max-w-lg mx-auto mt-8">
                <CardHeader>
                    <CardTitle>Permission Denied</CardTitle>
                    <CardDescription>
                        You do not have permission to view applicants for this internship posting as you are not the owner.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Button asChild>
                        <Link href="/dashboard/internships">Return to Internships</Link>
                    </Button>
                </CardContent>
            </Card>
        );
    }
    
    return (
        <div className="space-y-6">
            <div className="space-y-1">
                <h1 className="font-headline text-3xl font-bold tracking-tight">Applicants</h1>
                <p className="text-muted-foreground">Students who applied for: <span className="font-semibold text-foreground">{internship.title}</span></p>
            </div>
            <ApplicantsTable applications={applications || []} />
        </div>
    );
}
