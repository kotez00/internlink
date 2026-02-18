'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CompanyProfile, InternshipApplication, InternshipPosting } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Skeleton } from '../ui/skeleton';
import { Building, Calendar, CheckCircle, Clock, MoreHorizontal, XCircle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';

interface ApplicationCardProps {
  application: InternshipApplication;
}

const statusConfig = {
    submitted: { label: 'Submitted', icon: <Clock className="h-3 w-3" />, color: 'bg-blue-500' },
    reviewed: { label: 'Reviewed', icon: <MoreHorizontal className="h-3 w-3" />, color: 'bg-yellow-500' },
    shortlisted: { label: 'Shortlisted', icon: <CheckCircle className="h-3 w-3" />, color: 'bg-green-500' },
    rejected: { label: 'Rejected', icon: <XCircle className="h-3 w-3" />, color: 'bg-red-500' },
    accepted: { label: 'Accepted', icon: <CheckCircle className="h-3 w-3" />, color: 'bg-purple-500' },
};


export function ApplicationCard({ application }: ApplicationCardProps) {
  const firestore = useFirestore();

  const internshipRef = useMemoFirebase(() => 
    doc(firestore, 'internship_postings', application.internshipPostingId),
    [firestore, application.internshipPostingId]
  );
  const { data: internship, isLoading: isLoadingInternship } = useDoc<InternshipPosting>(internshipRef);

  const companyProfileRef = useMemoFirebase(() => 
    internship ? doc(firestore, 'users', internship.companyProfileId, 'companyProfile', internship.companyProfileId) : null,
    [firestore, internship]
  );
  const { data: company, isLoading: isLoadingCompany } = useDoc<CompanyProfile>(companyProfileRef);

  const getInitials = (name: string) => {
    return name ? name.split(' ').map(n => n[0]).join('').toUpperCase() : '';
  }
  
  const currentStatus = statusConfig[application.status];

  if (isLoadingInternship || isLoadingCompany) {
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

  if (!internship || !company) {
      return (
          <Card>
              <CardHeader>
                  <CardTitle>Application Data Missing</CardTitle>
                  <CardDescription>The internship or company associated with this application could not be found.</CardDescription>
              </CardHeader>
          </Card>
      )
  }

  return (
    <Card>
        <CardHeader className="flex-row gap-4 items-start">
            <Avatar className="h-12 w-12">
                <AvatarImage src={company?.logoUrl} alt={company?.companyName} />
                <AvatarFallback>{company ? getInitials(company.companyName) : 'C'}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
                <CardTitle className="font-headline text-lg">{internship.title}</CardTitle>
                <CardDescription className="flex items-center gap-2"><Building className="h-4 w-4" />{company.companyName}</CardDescription>
            </div>
            <Badge variant="secondary" className="flex items-center gap-1.5">
                <div className={cn("h-2 w-2 rounded-full", currentStatus.color)}></div>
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
