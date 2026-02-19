'use client';
import { useFirebase, useDoc, useMemoFirebase } from "@/firebase";
import { redirect, useParams } from "next/navigation";
import { InternshipForm } from "@/components/dashboard/internship-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { doc } from 'firebase/firestore';
import { InternshipPosting } from '@/lib/types';
import { Loader2, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import Link from 'next/link';

export default function EditInternshipPage() {
    const { user, firestore, isUserLoading } = useFirebase();
    const params = useParams();
    const id = params.id as string;
    
    const internshipRef = useMemoFirebase(() => (id ? doc(firestore, 'internship_postings', id) : null), [firestore, id]);
    const { data: internship, isLoading: isInternshipLoading, error: internshipError } = useDoc<InternshipPosting>(internshipRef);

    const isLoading = isUserLoading || isInternshipLoading;
    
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
                    <AlertTitle>Error Loading Internship for Editing</AlertTitle>
                    <AlertDescription>
                        We couldn't load the internship you are trying to edit. It might have been deleted, or there could be a permission issue.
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

    // Security check: only the company that posted the internship can edit it
    if (internship.companyProfileId !== user.uid) {
        redirect("/dashboard/internships");
        return null;
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-3xl">Edit Internship</CardTitle>
                    <CardDescription>Update the details for your internship posting.</CardDescription>
                </CardHeader>
                <CardContent>
                    <InternshipForm internship={internship}/>
                </CardContent>
            </Card>
        </div>
    );
}
