import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CompanyProfile, InternshipPosting } from '@/lib/types';
import { MapPin, ArrowRight, DollarSign, Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Skeleton } from '../ui/skeleton';

interface InternshipCardProps {
  internship: InternshipPosting;
  showManageButton?: boolean;
}

export function InternshipCard({ internship, showManageButton = false }: InternshipCardProps) {
  const firestore = useFirestore();

  // The company profile is a single document in a subcollection, where the doc ID is the company's user ID.
  const companyProfileRef = useMemoFirebase(() => 
    internship.companyProfileId ? doc(firestore, 'users', internship.companyProfileId, 'companyProfile', internship.companyProfileId) : null,
    [firestore, internship.companyProfileId]
  );
  const { data: company, isLoading } = useDoc<CompanyProfile>(companyProfileRef);

  const getInitials = (name: string) => {
    return name ? name.split(' ').map(n => n[0]).join('').toUpperCase() : '';
  }

  if (isLoading) {
    return (
        <Card className="flex flex-col">
            <CardHeader className="flex-row gap-4 items-start">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-2">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                </div>
            </CardHeader>
            <CardContent className="flex-grow space-y-4">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/6" />
                </div>
            </CardContent>
            <CardFooter>
                 <Button className="w-full" disabled>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Loading...
                </Button>
            </CardFooter>
        </Card>
    );
  }

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row gap-4 items-start">
        <Avatar>
          <AvatarImage src={company?.logoUrl} alt={company?.companyName} />
          <AvatarFallback>{company ? getInitials(company.companyName) : 'C'}</AvatarFallback>
        </Avatar>
        <div>
          <CardTitle className="font-headline text-lg">{internship.title}</CardTitle>
          <CardDescription>{company?.companyName}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-3">{internship.description}</p>
        <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {internship.location}
            </Badge>
            {internship.isPaid && (
                <Badge variant="secondary" className="flex items-center gap-1">
                    <DollarSign className="h-3 w-3" />
                    Paid
                </Badge>
            )}
        </div>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full group">
          <Link href={`/dashboard/internships/${internship.id}`}>
            {showManageButton ? 'Manage' : 'View Details'}
            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
