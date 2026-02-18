import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { InternshipForm } from "@/components/dashboard/internship-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default async function NewInternshipPage() {
    const session = await getSession();
    if (!session || session.user.role !== 'company') {
        redirect("/dashboard");
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-3xl">Post a New Internship</CardTitle>
                    <CardDescription>Fill out the details below to find your next great hire.</CardDescription>
                </CardHeader>
                <CardContent>
                    <InternshipForm />
                </CardContent>
            </Card>
        </div>
    );
}
