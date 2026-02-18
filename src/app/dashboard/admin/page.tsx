'use client';

import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { redirect } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UsersTable } from "@/components/dashboard/admin/users-table";
import { InternshipsTable } from "@/components/dashboard/admin/internships-table";
import { doc } from 'firebase/firestore';
import { User as AppUser } from '@/lib/types';
import { Loader2 } from 'lucide-react';

export default function AdminPage() {
    const { user, firestore, isUserLoading } = useFirebase();

    const userProfileRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
    const { data: userProfile, isLoading: isProfileLoading } = useDoc<AppUser>(userProfileRef);

    if (isUserLoading || isProfileLoading) {
        return (
            <div className="flex h-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }
    
    if (!user || userProfile?.role !== 'admin') {
        redirect('/dashboard');
        return null;
    }

    return (
        <div className="space-y-6">
            <h1 className="font-headline text-3xl font-bold tracking-tight">Admin Panel</h1>
            <Tabs defaultValue="users">
                <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
                    <TabsTrigger value="users">Users</TabsTrigger>
                    <TabsTrigger value="internships">Internships</TabsTrigger>
                </TabsList>
                <TabsContent value="users">
                    <UsersTable />
                </TabsContent>
                <TabsContent value="internships">
                    <InternshipsTable />
                </TabsContent>
            </Tabs>
        </div>
    );
}
