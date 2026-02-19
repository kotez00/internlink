import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { InternshipPosting } from '@/lib/types';
import { MapPin, ArrowRight, DollarSign } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';

interface InternshipCardProps {
  internship: InternshipPosting;
  showManageButton?: boolean;
}

export function InternshipCard({ internship, showManageButton = false }: InternshipCardProps) {
  const getInitials = (name?: string) => {
    return name ? name.split(' ').map(n => n[0]).join('').toUpperCase() : '';
  }

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row gap-4 items-start">
        <Avatar>
          <AvatarImage src={internship.companyLogoUrl} alt={internship.companyName || ''} />
          <AvatarFallback>{getInitials(internship.companyName || 'C')}</AvatarFallback>
        </Avatar>
        <div>
          <CardTitle className="font-headline text-lg">{internship.title}</CardTitle>
          <CardDescription>{internship.companyName || 'A Company'}</CardDescription>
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
          <Link href={`/dashboard/internships/${internship.slug}`}>
            {showManageButton ? 'Manage' : 'View Details'}
            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
