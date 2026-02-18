'use client';
import { useFirebase, useDoc, useMemoFirebase } from "@/firebase";
import { redirect } from "next/navigation";
import { StudentProfileForm } from "@/components/dashboard/student-profile-form";
import { CompanyProfileForm } from "@/components/dashboard/company-profile-form";
import { doc } from "firebase/firestore";
import { User as AppUser, StudentProfile, CompanyProfile } from "@/lib/types";
import { Loader2 } from "lucide-react";

export default function ProfilePage() {
  const { user, firestore, isUserLoading } = useFirebase();

  const userProfileRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<AppUser>(userProfileRef);

  const studentProfileRef = useMemoFirebase(() => (user && userProfile?.role === 'student' ? doc(firestore, 'users', user.uid, 'studentProfile', user.uid) : null), [user, userProfile]);
  const { data: studentProfile, isLoading: isStudentProfileLoading } = useDoc<StudentProfile>(studentProfileRef);
  
  const companyProfileRef = useMemoFirebase(() => (user && userProfile?.role === 'company' ? doc(firestore, 'users', user.uid, 'companyProfile', user.uid) : null), [user, userProfile]);
  const { data: companyProfile, isLoading: isCompanyProfileLoading } = useDoc<CompanyProfile>(companyProfileRef);

  const isLoading = isUserLoading || isProfileLoading || isStudentProfileLoading || isCompanyProfileLoading;

  if (isLoading) {
    return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin" /></div>;
  }

  if (!user) {
    redirect("/login");
    return null;
  }

  if (!userProfile) {
    return (
        <div className="flex h-full items-center justify-center">
            <div className="text-center">
                <p className="text-lg font-semibold">We're having trouble loading your profile.</p>
                <p className="text-muted-foreground">This can happen if your account is still being set up. Please try refreshing in a moment.</p>
            </div>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold tracking-tight">Manage Your Profile</h1>
      
      {userProfile.role === 'student' && studentProfile && (
        <StudentProfileForm
          profile={studentProfile}
        />
      )}

      {userProfile.role === 'company' && companyProfile && (
        <CompanyProfileForm
          profile={companyProfile}
        />
      )}

      {userProfile.role === 'admin' && (
        <p>This is an admin account. No profile to edit.</p>
      )}
    </div>
  );
}
