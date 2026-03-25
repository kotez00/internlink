'use client';

import { useUser } from '@/firebase';
import { redirect } from "next/navigation";
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UsersTable } from "@/components/dashboard/admin/users-table";
import { InternshipsTable } from "@/components/dashboard/admin/internships-table";
import { ApplicationsTable } from "@/components/dashboard/admin/applications-table";
import { KYCTable } from "@/components/dashboard/admin/kyc-table";
import { Loader2, Users, Briefcase, FileText } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { StatCard } from "@/components/dashboard/stat-card";
import { useCollection, useFirestore } from "@/firebase";
import { collection } from "firebase/firestore";
import { InternshipPosting, InternshipApplication, User } from "@/lib/types";

export default function AdminPage() {
    const { user, isAdmin, isUserLoading, isAdminLoading } = useUser();
    const firestore = useFirestore();

    const usersRef = useMemo(() => (firestore ? collection(firestore, 'users') : null), [firestore]);
    const internshipsRef = useMemo(() => (firestore ? collection(firestore, 'internship_postings') : null), [firestore]);
    const applicationsRef = useMemo(() => (firestore ? collection(firestore, 'internship_applications') : null), [firestore]);

    const { data: users, isLoading: isUsersCollLoading } = useCollection<User>(usersRef);
    const { data: internships, isLoading: isInternshipsCollLoading } = useCollection<InternshipPosting>(internshipsRef);
    const { data: applications, isLoading: isApplicationsCollLoading } = useCollection<InternshipApplication>(applicationsRef);

    const isLoading = isUserLoading || (user && isAdminLoading);

    useEffect(() => {
        if (!isLoading) {
            console.log('[ADMIN ACCESS CHECK]', { 
                email: user?.email, 
                isAdmin, 
                isAdminLoading, 
                isUserLoading 
            });
        }
    }, [isLoading, user, isAdmin, isAdminLoading, isUserLoading]);

    // Show a loading spinner while we verify auth and admin status.
    if (isLoading) {
        return (
            <div className="flex h-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    // Handle case where user is not an admin
    if (!user || !isAdmin) {
        return (
            <div className="flex h-full flex-col items-center justify-center space-y-4">
                <h1 className="text-2xl font-bold text-destructive">Unauthorized</h1>
                <p className="text-muted-foreground">You do not have administrative privileges to view this page.</p>
                <Link href="/dashboard" className="text-blue-600 hover:underline">Return to Dashboard</Link>
            </div>
        );
    }
    
    // Only render the content if all checks have passed.
    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2">
                <h1 className="font-headline text-3xl font-bold tracking-tight">Admin Panel</h1>
                <p className="text-muted-foreground text-lg">Manage platform users, internships, and applications.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <StatCard 
                    title="Total Users" 
                    value={users?.length ?? 0}
                    icon={Users}
                    isLoading={isUsersCollLoading}
                />
                <StatCard 
                    title="Active Postings" 
                    value={internships?.filter(i => i.status === 'open').length ?? 0}
                    icon={Briefcase}
                    isLoading={isInternshipsCollLoading}
                />
                <StatCard 
                    title="Total Applications" 
                    value={applications?.length ?? 0}
                    icon={FileText}
                    isLoading={isApplicationsCollLoading}
                />
            </div>

            <Tabs defaultValue="users">
                <TabsList className="grid w-full grid-cols-4 md:w-[800px]">
                    <TabsTrigger value="users">Users</TabsTrigger>
                    <TabsTrigger value="internships">Internships</TabsTrigger>
                    <TabsTrigger value="applications">Applications</TabsTrigger>
                    <TabsTrigger value="kyc">KYC & Verification</TabsTrigger>
                </TabsList>
                <TabsContent value="users">
                    <UsersTable />
                </TabsContent>
                <TabsContent value="internships">
                    <InternshipsTable />
                </TabsContent>
                <TabsContent value="applications">
                    <ApplicationsTable />
                </TabsContent>
                <TabsContent value="kyc">
                    <KYCTable />
                </TabsContent>
            </Tabs>
        </div>
    );
}
