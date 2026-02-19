'use client';
import { useFirebase, useDoc, useMemoFirebase } from "@/firebase";
import { redirect } from "next/navigation";
import { InternshipForm } from "@/components/dashboard/internship-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { doc } from 'firebase/firestore';
import { User as AppUser } from '@/lib/types';
import { Loader2 } from 'lucide-react';

export default function NewInternshipPage() {
    const { user, firestore, isUserLoading } = useFirebase();
    const userProfileRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
    const { data: userProfile, isLoading: isProfileLoading } = useDoc<AppUser>(userProfileRef);
    
    if (isUserLoading || isProfileLoading) {
        return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin" /></div>;
    }

    if (!user || userProfile?.role !== 'company') {
        redirect("/dashboard");
        return null;
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-3xl">Post a New Internship</CardTitle>
                    <CardDescription>Fill out the details below, or upload a PDF to have AI do it for you.</CardDescription>
                </CardHeader>
                <CardContent>
                    <InternshipForm />
                </CardContent>
            </Card>
        </div>
    );
}
