
'use client';
import { useUser } from "@/firebase";
import { redirect } from "next/navigation";
import { InternshipForm } from "@/components/dashboard/internship-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2 } from 'lucide-react';
import { Card as CustomCard, CardHeader as CustomCardHeader, CardTitle as CustomCardTitle, CardDescription as CustomCardDescription, CardContent as CustomCardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from 'next/link';

export default function NewInternshipPage() {
    const { user, userProfile, isUserLoading, isProfileLoading } = useUser();

    const isLoading = isUserLoading || (user && isProfileLoading);

    if (isLoading) {
        return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin" /></div>;
    }

    if (!user) {
        redirect("/login");
        return null;
    }
    
    // This is a simpler, more robust guard.
    // It runs only *after* loading is complete.
    if (userProfile?.role !== 'company') {
        return (
            <CustomCard className="w-full max-w-lg mx-auto mt-8">
                <CustomCardHeader>
                    <CustomCardTitle>Access Denied</CustomCardTitle>
                    <CustomCardDescription>
                        Only users with a company profile can post new opportunities.
                    </CustomCardDescription>
                </CustomCardHeader>
                <CustomCardContent>
                    <Button asChild>
                        <Link href="/dashboard">Return to Dashboard</Link>
                    </Button>
                </CustomCardContent>
            </CustomCard>
        );
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-3xl">Post a New Opportunity</CardTitle>
                    <CardDescription>Fill out the details below for the internship or attachment, or upload a PDF to have AI do it for you.</CardDescription>
                </CardHeader>
                <CardContent>
                    <InternshipForm />
                </CardContent>
            </Card>
        </div>
    );
}
