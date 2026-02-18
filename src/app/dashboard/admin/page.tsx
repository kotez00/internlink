import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UsersTable } from "@/components/dashboard/admin/users-table";
import { InternshipsTable } from "@/components/dashboard/admin/internships-table";

export default async function AdminPage() {
    const session = await getSession();
    if (!session || session.user.role !== 'admin') {
        redirect('/dashboard');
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
