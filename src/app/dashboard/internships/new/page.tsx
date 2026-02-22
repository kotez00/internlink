'use client';
import { useUser } from "@/firebase";
import { redirect } from "next/navigation";
import { InternshipForm } from "@/components/dashboard/internship-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2 } from 'lucide-react';
import { useState } from "react";

export default function NewInternshipPage() {
    const { user, userProfile, isUserLoading, isProfileLoading } = useUser();
    const [isFormSubmitting, setIsFormSubmitting] = useState(false);
    
    if (isUserLoading || (user && isProfileLoading)) {
        return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin" /></div>;
    }

    if (!isFormSubmitting && (!user || userProfile?.role !== 'company')) {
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
                    <InternshipForm onSubmittingChange={setIsFormSubmitting} />
                </CardContent>
            </Card>
        </div>
    );
}
