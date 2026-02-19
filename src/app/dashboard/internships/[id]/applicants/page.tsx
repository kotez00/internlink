'use client';
import { useUser, useCollection, useFirestore, useDoc } from "@/firebase";
import { redirect, useParams } from "next/navigation";
import { collection, query, where, doc } from 'firebase/firestore';
import { InternshipPosting, InternshipApplication } from '@/lib/types';
import { Loader2, AlertTriangle } from 'lucide-react';
import { ApplicantsTable } from "@/components/dashboard/company/applicants-table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import { useMemo } from "react";

export default function ApplicantsPage() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const params = useParams();
    const internshipId = params.id as string;
    
    const internshipRef = useMemo(() => (internshipId ? doc(firestore, 'internship_postings', internshipId) : null), [firestore, internshipId]);
    const { data: internship, isLoading: isInternshipLoading, error: internshipError } = useDoc<InternshipPosting>(internshipRef);

    const applicationsCollectionRef = useMemo(() => collection(firestore, 'internship_applications'), [firestore]);
    const applicationsQuery = useMemo(() => {
        if (!internshipId || !user) return null;
        return query(
            applicationsCollectionRef, 
            where('_authorizedUsers', 'array-contains', user.uid),
            where('internshipPostingId', '==', internshipId)
        );
    }, [applicationsCollectionRef, internshipId, user]);

    const { data: applications, isLoading: areApplicationsLoading } = useCollection<InternshipApplication>(applicationsQuery);

    const isLoading = isUserLoading || isInternshipLoading || areApplicationsLoading;

    if (isLoading) {
        return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    if (!user) {
        redirect("/login");
        return null;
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
        redirect("/dashboard/internships");
        return null;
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
