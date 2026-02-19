'use client';
import { useFirebase, useCollection, useMemoFirebase } from "@/firebase";
import { redirect, useParams, notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { collection, query, where } from 'firebase/firestore';
import { InternshipPosting, InternshipApplication } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { ApplicantsTable } from "@/components/dashboard/company/applicants-table";

export default function ApplicantsPage() {
    const { user, firestore, isUserLoading } = useFirebase();
    const params = useParams();
    const slug = params.id as string;
    
    const internshipsCollectionRef = useMemoFirebase(() => collection(firestore, 'internship_postings'), [firestore]);
    const internshipQuery = useMemoFirebase(() => (slug ? query(internshipsCollectionRef, where('slug', '==', slug)) : null), [internshipsCollectionRef, slug]);
    const { data: internships, isLoading: isInternshipLoading } = useCollection<InternshipPosting>(internshipQuery);
    const internship = internships?.[0];

    const internshipId = internship?.id;

    const applicationsCollectionRef = useMemoFirebase(() => collection(firestore, 'internship_applications'), [firestore]);
    const applicationsQuery = useMemoFirebase(() => {
        if (!internshipId || !user) return null;
        // This query is now secure and verifiable by Firestore rules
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
        notFound();
        return null;
    }
    
    // Security check: only the company that posted the internship can view applicants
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
