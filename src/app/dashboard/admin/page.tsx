'use client';

import { useUser } from '@/firebase';
import { redirect } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UsersTable } from "@/components/dashboard/admin/users-table";
import { InternshipsTable } from "@/components/dashboard/admin/internships-table";
import { Loader2 } from 'lucide-react';
import { useEffect } from 'react';

export default function AdminPage() {
    const { user, isAdmin, isUserLoading, isAdminLoading } = useUser();

    const isLoading = isUserLoading || (user && isAdminLoading);

    // This effect handles redirection logic when loading is complete.
    useEffect(() => {
        if (!isLoading) {
            if (!user || !isAdmin) {
                redirect('/dashboard');
            }
        }
    }, [isLoading, user, isAdmin]);

    // Show a loading spinner while we verify auth and admin status.
    // This also acts as a buffer to prevent content flashing during redirection.
    if (isLoading || !user || !isAdmin) {
        return (
            <div className="flex h-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }
    
    // Only render the content if all checks have passed.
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
