'use client';

import { useUser } from '@/firebase';
import { redirect } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UsersTable } from "@/components/dashboard/admin/users-table";
import { InternshipsTable } from "@/components/dashboard/admin/internships-table";
import { Loader2 } from 'lucide-react';

export default function AdminPage() {
    const { user, isAdmin, isUserLoading, isAdminLoading } = useUser();

    const isLoading = isUserLoading || (user && isAdminLoading);

    if (isLoading) {
        return (
            <div className="flex h-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }
    
    if (!user || !isAdmin) {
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
