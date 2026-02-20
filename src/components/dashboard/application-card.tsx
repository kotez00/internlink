'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { InternshipApplication, InternshipPosting } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { useDoc, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Skeleton } from '../ui/skeleton';
import { Building, Calendar } from 'lucide-react';
import Link from 'next/link';
import { Button } from '../ui/button';
import { useMemo } from 'react';
import { ApplicationStatusTracker } from './application-status-tracker';
import { Separator } from '../ui/separator';

interface ApplicationCardProps {
  application: InternshipApplication;
}

export function ApplicationCard({ application }: ApplicationCardProps) {
  const firestore = useFirestore();

  const internshipRef = useMemo(() => 
    (firestore ? doc(firestore, 'internship_postings', application.internshipPostingId) : null),
    [firestore, application.internshipPostingId]
  );
  const { data: internship, isLoading: isLoadingInternship } = useDoc<InternshipPosting>(internshipRef);
  
  if (isLoadingInternship) {
    return (
        <Card>
            <CardHeader className="flex-row gap-4 items-center">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                </div>
            </CardHeader>
            <CardContent className="space-y-2">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-4 w-1/3" />
            </CardContent>
             <CardFooter>
                <Skeleton className="h-8 w-24" />
            </CardFooter>
        </Card>
    );
  }

  if (!internship) {
      return (
          <Card>
              <CardHeader>
                  <CardTitle>Application Data Missing</CardTitle>
                  <CardDescription>The internship associated with this application could not be found. It may have been deleted.</CardDescription>
              </CardHeader>
          </Card>
      )
  }

  return (
    <Card>
        <CardHeader className="flex-row gap-4 items-start">
            <Avatar className="h-12 w-12">
                <AvatarImage src={internship.companyLogoUrl} alt={internship.companyName || ''} />
                <AvatarFallback>
                  <Building className="h-6 w-6 text-muted-foreground" />
                </AvatarFallback>
            </Avatar>
            <div className="flex-1">
                <CardTitle className="font-headline text-lg">{internship.title}</CardTitle>
                <CardDescription className="flex items-center gap-2"><Building className="h-4 w-4" />{internship.companyName || 'A Company'}</CardDescription>
                 <div className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                    <Calendar className="h-4 w-4" />
                    <span>Applied on {new Date(application.applicationDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                 </div>
            </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-0">
            <Separator />
            <div className="pt-4">
                <ApplicationStatusTracker status={application.status} />
            </div>
        </CardContent>
        <CardFooter>
            <Button asChild variant="outline" size="sm">
                <Link href={`/dashboard/internships/${internship.id}`}>
                    View Posting Details
                </Link>
            </Button>
        </CardFooter>
    </Card>
  );
}
