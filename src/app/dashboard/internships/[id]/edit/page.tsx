'use client';
import { useFirebase, useCollection, useMemoFirebase } from "@/firebase";
import { redirect, useParams, notFound } from "next/navigation";
import { InternshipForm } from "@/components/dashboard/internship-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { collection, query, where } from 'firebase/firestore';
import { InternshipPosting } from '@/lib/types';
import { Loader2 } from 'lucide-react';

export default function EditInternshipPage() {
    const { user, firestore, isUserLoading } = useFirebase();
    const params = useParams();
    const slug = params.id as string;
    
    const internshipsCollectionRef = useMemoFirebase(() => collection(firestore, 'internship_postings'), [firestore]);
    const internshipQuery = useMemoFirebase(() => (slug ? query(internshipsCollectionRef, where('slug', '==', slug)) : null), [internshipsCollectionRef, slug]);
    const { data: internships, isLoading: isInternshipLoading } = useCollection<InternshipPosting>(internshipQuery);
    const internship = internships?.[0];

    const isLoading = isUserLoading || isInternshipLoading;
    
    if (isLoading) {
        return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin" /></div>;
    }

    if (!user) {
        redirect("/login");
        return null;
    }
    
    if (!internship) {
        notFound();
        return null;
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
