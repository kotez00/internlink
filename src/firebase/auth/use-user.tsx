'use client';

import { useState, useEffect, useMemo } from 'react';
import { onAuthStateChanged, type User as AuthUser } from 'firebase/auth';
import { doc } from 'firebase/firestore';
import { useAuth, useFirestore, useDoc } from '@/firebase';
import { User as AppUser } from '@/lib/types';

export interface UseUserResult {
  user: AuthUser | null;
  userProfile: AppUser | null;
  isAdmin: boolean;
  isUserLoading: boolean;
  isProfileLoading: boolean;
  isAdminLoading: boolean;
  profileError: Error | null;
}

export function useUser(): UseUserResult {
  const auth = useAuth();
  const firestore = useFirestore();
  const [authState, setAuthState] = useState<{
    user: AuthUser | null;
    isLoading: boolean;
  }>({ user: null, isLoading: true });

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthState({ user, isLoading: false });
    });
    return () => unsubscribe();
  }, [auth]);

  const userProfileRef = useMemo(() => {
    if (authState.user && firestore) {
      return doc(firestore, 'users', authState.user.uid);
    }
    return null;
  }, [authState.user, firestore]);
  
  const adminRef = useMemo(() => {
    if (authState.user && firestore) {
      return doc(firestore, 'admins', authState.user.uid);
    }
    return null;
  }, [authState.user, firestore]);


  const { data: userProfile, isLoading: isProfileLoading, error: profileError } = useDoc<AppUser>(userProfileRef);
  const { data: adminDoc, isLoading: isAdminLoading } = useDoc(adminRef);

  return {
    user: authState.user,
    isUserLoading: authState.isLoading,
    userProfile: userProfile ?? null,
    isAdmin: !!adminDoc,
    isProfileLoading: isProfileLoading,
    isAdminLoading: isAdminLoading,
    profileError: profileError,
  };
}
