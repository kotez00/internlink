'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { InternshipApplication, InternshipPosting } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { useDoc, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Skeleton } from '../ui/skeleton';
import { Building, Calendar, CheckCircle, Clock, MoreHorizontal, XCircle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';
import { useMemo } from 'react';

interface ApplicationCardProps {
  application: InternshipApplication;
}

const statusConfig: Record<InternshipApplication['status'], { label: string; icon: React.ReactNode; color: string; }> = {
    submitted: { label: 'Submitted', icon: <Clock className="h-3 w-3" />, color: 'bg-blue-500 text-blue-foreground' },
    reviewed: { label: 'Reviewed', icon: <MoreHorizontal className="h-3 w-3" />, color: 'bg-yellow-500 text-yellow-foreground' },
    shortlisted: { label: 'Shortlisted', icon: <CheckCircle className="h-3 w-3" />, color: 'bg-green-500 text-green-foreground' },
    accepted: { label: 'Accepted', icon: <CheckCircle className="h-3 w-3" />, color: 'bg-purple-500 text-purple-foreground' },
    rejected: { label: 'Rejected', icon: <XCircle className="h-3 w-3" />, color: 'bg-red-500 text-red-foreground' },
};


export function ApplicationCard({ application }: ApplicationCardProps) {
  const firestore = useFirestore();

  const internshipRef = useMemo(() => 
    (firestore ? doc(firestore, 'internship_postings', application.internshipPostingId) : null),
    [firestore, application.internshipPostingId]
  );
  const { data: internship, isLoading: isLoadingInternship } = useDoc<InternshipPosting>(internshipRef);
  
  const currentStatus = statusConfig[application.status];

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
            </div>
             <Badge variant="secondary" className={cn("flex items-center gap-1.5", currentStatus.color)}>
                {currentStatus.icon}
                {currentStatus.label}
            </Badge>
        </CardHeader>
        <CardContent>
             <div className="text-sm text-muted-foreground flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>Applied on {new Date(application.applicationDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
             </div>
        </CardContent>
        <CardFooter>
            <Button asChild variant="outline" size="sm">
                <Link href={`/dashboard/internships/${internship.id}`}>
                    View Posting
                </Link>
            </Button>
        </CardFooter>
    </Card>
  );
}
