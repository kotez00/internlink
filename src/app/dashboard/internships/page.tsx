'use client';

import { useSearchParams } from 'next/navigation';
import { useFirebase, useCollection, useDoc, useMemoFirebase } from '@/firebase';
import { InternshipCard } from '@/components/dashboard/internship-card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle, Loader2 } from 'lucide-react';
import { collection, query, where, doc } from 'firebase/firestore';
import { InternshipPosting, User } from '@/lib/types';
import React, { useState, useEffect } from 'react';

export default function InternshipsPage() {
  const searchParams = useSearchParams();
  const { user, firestore, isUserLoading } = useFirebase();
  const [queryValue, setQueryValue] = useState(searchParams.get('query') || '');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('query') || '');

  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<User>(userDocRef);

  const internshipsCollectionRef = useMemoFirebase(() => collection(firestore, 'internship_postings'), [firestore]);
  
  const internshipsQuery = useMemoFirebase(() => {
    if (!userProfile || !user) return null;

    if (userProfile.role === 'company') {
      return query(internshipsCollectionRef, where('companyProfileId', '==', user.uid));
    }
    // For student and admin, fetch all and filter client-side for search
    return internshipsCollectionRef;
  }, [internshipsCollectionRef, userProfile, user]);

  const { data: internships, isLoading: internshipsLoading } = useCollection<InternshipPosting>(internshipsQuery);

  const [filteredInternships, setFilteredInternships] = useState<InternshipPosting[] | null>(null);

  useEffect(() => {
    if (internships) {
      if (searchQuery && userProfile?.role === 'student') {
        setFilteredInternships(
          internships.filter(
            (internship) =>
              internship.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
              internship.description.toLowerCase().includes(searchQuery.toLowerCase())
          )
        );
      } else {
        setFilteredInternships(internships);
      }
    } else {
      setFilteredInternships(null);
    }
  }, [internships, searchQuery, userProfile?.role]);

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSearchQuery(queryValue);
  };
  
  const isLoading = isUserLoading || isProfileLoading || internshipsLoading;

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="ml-4">Loading internships...</p>
      </div>
    );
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
  
  if (userProfile.role === 'student') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h1 className="font-headline text-3xl font-bold tracking-tight">
            Available Internships
            </h1>
            <form onSubmit={handleSearchSubmit} className="w-full md:w-1/2">
                <Input type="search" placeholder="Search internships..." value={queryValue} onChange={(e) => setQueryValue(e.target.value)} name="query" className="w-full" />
            </form>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredInternships?.map((internship) => (
            <InternshipCard
              key={internship.id}
              internship={internship}
            />
          ))}
           {filteredInternships?.length === 0 && (
            <div className="text-center text-muted-foreground col-span-full mt-8">
              No internships found matching your search.
            </div>
          )}
        </div>
      </div>
    );
  }

  if (userProfile.role === 'company') {
    const companyInternships = filteredInternships;

    return (
      <div className="space-y-6">
         <div className="flex items-center justify-between">
            <h1 className="font-headline text-3xl font-bold tracking-tight">Your Internships</h1>
            <Button asChild>
                <Link href="/dashboard/internships/new">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Post Internship
                </Link>
            </Button>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {companyInternships?.map((internship) => (
            <InternshipCard
              key={internship.id}
              internship={internship}
              showManageButton={true}
            />
          ))}
          {companyInternships?.length === 0 && (
            <div className="text-center text-muted-foreground col-span-full mt-8">
              You haven't posted any internships yet.
            </div>
          )}
        </div>
      </div>
    );
  }

  // Admin or other roles see all internships by default
  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold tracking-tight">All Internships</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {internships?.map((internship) => (
          <InternshipCard
            key={internship.id}
            internship={internship}
          />
        ))}
      </div>
    </div>
  );
}
