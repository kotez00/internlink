'use client';
import { useUser, useDoc, useFirestore, useStorage } from "@/firebase";
import { redirect } from "next/navigation";
import { StudentProfileForm, type StudentProfileFormHandle } from "@/components/dashboard/student-profile-form";
import { CompanyProfileForm, type CompanyProfileFormHandle } from "@/components/dashboard/company-profile-form";
import { doc } from "firebase/firestore";
import { StudentProfile, CompanyProfile } from "@/lib/types";
import { Loader2 } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

export default function ProfilePage() {
  const { user, userProfile, isUserLoading, isProfileLoading } = useUser();
  const firestore = useFirestore();
  const storage = useStorage();

  const [isSaving, setIsSaving] = useState(false);
  const studentFormRef = useRef<StudentProfileFormHandle>(null);
  const companyFormRef = useRef<CompanyProfileFormHandle>(null);

  const studentProfileRef = useMemo(() => (user && userProfile?.role === 'student' ? doc(firestore, 'users', user.uid, 'studentProfile', user.uid) : null), [user, userProfile, firestore]);
  const { data: studentProfileData, isLoading: isStudentProfileLoading } = useDoc<StudentProfile>(studentProfileRef);
  
  const companyProfileRef = useMemo(() => (user && userProfile?.role === 'company' ? doc(firestore, 'users', user.uid, 'companyProfile', user.uid) : null), [user, userProfile, firestore]);
  const { data: companyProfileData, isLoading: isCompanyProfileLoading } = useDoc<CompanyProfile>(companyProfileRef);

  const isLoading = isUserLoading || isProfileLoading || (userProfile?.role === 'student' && isStudentProfileLoading) || (userProfile?.role === 'company' && isCompanyProfileLoading);

  const handleSave = () => {
    if (userProfile?.role === 'student') {
      studentFormRef.current?.submit();
    } else if (userProfile?.role === 'company') {
      companyFormRef.current?.submit();
    }
  };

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
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold tracking-tight">Manage Your Profile</h1>
        <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
      
      {userProfile.role === 'student' && studentProfileData && (
        <StudentProfileForm
          ref={studentFormRef}
          profile={studentProfileData}
          user={user}
          firestore={firestore}
          storage={storage}
          onSubmittingChange={setIsSaving}
        />
      )}

      {userProfile.role === 'company' && companyProfileData && (
        <CompanyProfileForm
          ref={companyFormRef}
          profile={companyProfileData}
          user={user}
          firestore={firestore}
          storage={storage}
          onSubmittingChange={setIsSaving}
        />
      )}

      {userProfile.role === 'admin' && (
        <p>This is an admin account. No profile to edit.</p>
      )}
    </div>
  );
}
