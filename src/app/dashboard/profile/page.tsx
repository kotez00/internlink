import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { studentProfiles, companyProfiles } from "@/lib/data";
import { StudentProfileForm } from "@/components/dashboard/student-profile-form";
import { CompanyProfileForm } from "@/components/dashboard/company-profile-form";

export default async function ProfilePage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const { user } = session;

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold tracking-tight">Manage Your Profile</h1>
      
      {user.role === 'student' && (
        <StudentProfileForm
          profile={studentProfiles.find((p) => p.userId === user.id)!}
        />
      )}

      {user.role === 'company' && (
        <CompanyProfileForm
          profile={companyProfiles.find((p) => p.userId === user.id)!}
        />
      )}

      {user.role === 'admin' && (
        <p>This is an admin account. No profile to edit.</p>
      )}
    </div>
  );
}
