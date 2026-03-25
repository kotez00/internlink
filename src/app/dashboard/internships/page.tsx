
'use client';

import { useSearchParams } from 'next/navigation';
import { useUser, useCollection, useFirestore } from '@/firebase';
import { InternshipCard } from '@/components/dashboard/internship-card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle, Loader2 } from 'lucide-react';
import { collection, query, where } from 'firebase/firestore';
import { InternshipPosting } from '@/lib/types';
import React, { useState, useEffect, useMemo } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

export default function InternshipsPage() {
  const searchParams = useSearchParams();
  const { user, userProfile, isUserLoading, isProfileLoading } = useUser();
  const firestore = useFirestore();
  const [queryValue, setQueryValue] = useState(searchParams.get('query') || '');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('query') || '');

  const [locationFilter, setLocationFilter] = useState<string>('');
  const [isPaidFilter, setIsPaidFilter] = useState<boolean>(false);

  const internshipsQuery = useMemo(() => {
    if (!firestore || !userProfile || !user) return null;
    
    const internshipsCollectionRef = collection(firestore, 'internship_postings');

    if (userProfile.role === 'company') {
      return query(internshipsCollectionRef, where('companyProfileId', '==', user.uid));
    }
    return internshipsCollectionRef;
  }, [firestore, userProfile, user]);

  const { data: internships, isLoading: internshipsLoading } = useCollection<InternshipPosting>(internshipsQuery);

  const [filteredInternships, setFilteredInternships] = useState<InternshipPosting[] | null>(null);

  const uniqueLocations = useMemo(() => {
    if (!internships) return [];
    const locations = internships.map(i => i.location).filter(Boolean);
    return [...new Set(locations)].sort();
  }, [internships]);

  useEffect(() => {
    if (internships) {
        let results = internships;

        if (userProfile?.role === 'student') {
            // Filter out internships where the application deadline has passed.
            const today = new Date();
            today.setHours(0, 0, 0, 0); // Set to start of day for comparison
            
            results = results.filter(internship => {
                try {
                    const deadline = new Date(internship.applicationDeadline);
                    return deadline >= today;
                } catch (e) {
                    // If the date is invalid, filter it out
                    return false;
                }
            });
            
            if (searchQuery) {
                results = results.filter(
                    (internship) =>
                    internship.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    internship.description.toLowerCase().includes(searchQuery.toLowerCase())
                );
            }
            if (locationFilter && locationFilter !== '_all_') {
                results = results.filter(internship => internship.location === locationFilter);
            }
            if (isPaidFilter) {
                results = results.filter(internship => internship.isPaid);
            }
        }
        
        setFilteredInternships(results);
    } else {
      setFilteredInternships(null);
    }
  }, [internships, searchQuery, locationFilter, isPaidFilter, userProfile?.role]);

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSearchQuery(queryValue);
  };

  const clearFilters = () => {
    setQueryValue('');
    setSearchQuery('');
    setLocationFilter('');
    setIsPaidFilter(false);
  }
  
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isLoading = isUserLoading || isProfileLoading || internshipsLoading;

  if (!mounted || isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="ml-4">Loading opportunities...</p>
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
        <div className="space-y-4">
            <h1 className="font-headline text-3xl font-bold tracking-tight">
            Available Opportunities
            </h1>
            <div className="p-4 border rounded-lg bg-card space-y-4">
                <form onSubmit={handleSearchSubmit} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                    <div className="sm:col-span-2 lg:col-span-4">
                        <Label htmlFor="search-query">Search by keyword</Label>
                        <Input id="search-query" type="search" placeholder="Search by title, skill, or company..." value={queryValue} onChange={(e) => setQueryValue(e.target.value)} name="query" />
                    </div>
                    <div className="grid gap-1.5">
                        <Label>Location</Label>
                        <Select value={locationFilter} onValueChange={setLocationFilter}>
                            <SelectTrigger>
                                <SelectValue placeholder="All Locations" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="_all_">All Locations</SelectItem>
                                {uniqueLocations.map(loc => <SelectItem key={loc} value={loc}>{loc}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex items-center space-x-2 pt-6">
                        <Switch id="paid-only" checked={isPaidFilter} onCheckedChange={setIsPaidFilter} />
                        <Label htmlFor="paid-only">Show paid only</Label>
                    </div>
                    <Button type="submit" className="w-full">Search</Button>
                    <Button type="button" variant="ghost" className="w-full" onClick={clearFilters}>Clear Filters</Button>
                </form>
            </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredInternships && filteredInternships.length > 0 && filteredInternships.map((internship) => (
            <InternshipCard
              key={internship.id}
              internship={internship}
            />
          ))}
        </div>
        {filteredInternships?.length === 0 && (
            <div className="text-center text-muted-foreground col-span-full mt-8 rounded-lg border border-dashed py-12">
                <h2 className="text-xl font-semibold">No Opportunities Found</h2>
                <p>Try adjusting your search filters to find more opportunities.</p>
            </div>
        )}
      </div>
    );
  }

  if (userProfile.role === 'company') {
    const companyInternships = internships;

    return (
      <div className="space-y-6">
         <div className="flex items-center justify-between">
            <h1 className="font-headline text-3xl font-bold tracking-tight">Your Postings</h1>
            <Button asChild>
                <Link href="/dashboard/internships/new">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Post Opportunity
                </Link>
            </Button>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {companyInternships && companyInternships.length > 0 ? (
            companyInternships.map((internship) => (
              <InternshipCard
                key={internship.id}
                internship={internship}
                showManageButton={true}
              />
            ))
          ) : (
            <div className="text-center text-muted-foreground col-span-full mt-8 rounded-lg border border-dashed py-12">
              <h2 className="text-xl font-semibold">No Opportunities Posted</h2>
              <p>You haven't posted any opportunities yet. Click "Post Opportunity" to get started.</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold tracking-tight">All Opportunities</h1>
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
