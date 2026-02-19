'use client';

import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { redirect, notFound, useParams } from 'next/navigation';
import { InternshipPosting } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Briefcase, Clock, Building, Globe, Loader2, Users, DollarSign, Calendar } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { SmartMatchCard } from '@/components/dashboard/smart-match-card';
import { ApplyButton } from '@/components/dashboard/apply-button'; // New Component
import { doc } from 'firebase/firestore';
import Link from 'next/link';
import { format } from 'date-fns';

export default function InternshipDetailPage() {
  const params = useParams();
  const { user, firestore, userProfile, isUserLoading, isProfileLoading } = useFirebase();

  const internshipId = params.id as string;
  
  const internshipRef = useMemoFirebase(
    () => (internshipId ? doc(firestore, 'internship_postings', internshipId) : null),
    [firestore, internshipId]
  );
  // This is the primary data fetch. If this fails, the page fails.
  const { data: internship, isLoading: isInternshipLoading, error: internshipError } = useDoc<InternshipPosting>(internshipRef);

  const isLoading = isUserLoading || isProfileLoading || isInternshipLoading;

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="ml-4">Loading internship details...</p>
      </div>
    );
  }
  
  // If useDoc returns an error (e.g. permissions), throw it to the error boundary.
  if (internshipError) {
      throw internshipError;
  }

  // If loading is finished and there's no data and no error, it means the doc doesn't exist.
  if (!internship) {
    notFound();
    return null;
  }
  
  if (!user) {
    redirect('/login');
    return null;
  }


  const isCompanyOwner = userProfile?.role === 'company' && user.uid === internship.companyProfileId;
  
  // Handle both string[] and string for requirements to support old data.
  const requirementsList = Array.isArray(internship.requirements) 
    ? internship.requirements 
    : (internship.requirements || '').split('\n').filter(r => r.trim() !== '');


  return (
    <div className="grid md:grid-cols-3 gap-8">
      <div className="md:col-span-2 space-y-6">
        <div className="space-y-2">
            <h1 className="font-headline text-4xl font-bold">{internship.title}</h1>
            {/* Use denormalized companyName, with a fallback */}
            <p className="text-xl text-muted-foreground">{internship.companyName || 'A Company'}</p>
        </div>
        
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> {internship.location}</span>
            <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /> {internship.duration}</span>
            {internship.isPaid ? (
                <span className="flex items-center gap-2"><DollarSign className="h-4 w-4 text-primary" /> {internship.compensation || 'Paid'}</span>
            ) : (
                <span className="flex items-center gap-2"><Briefcase className="h-4 w-4 text-primary" /> Unpaid</span>
            )}
             <span className="flex items-center gap-2"><Calendar className="h-4 w-4 text-primary" /> Apply by {format(new Date(internship.applicationDeadline), 'PPP')}</span>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Internship Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">{internship.description}</p>
          </CardContent>
        </Card>

        {internship.responsibilities && (
            <Card>
                <CardHeader>
                <CardTitle className="font-headline">Responsibilities</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap">{internship.responsibilities}</p>
                </CardContent>
            </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Requirements</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-5">
              {requirementsList.map((req, index) => (
                <li key={index}>{req}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        {/* Company info card now uses only denormalized data */}
        <Card>
            <CardHeader className="items-center">
              {internship.companyLogoUrl && (
                <Image
                  src={internship.companyLogoUrl}
                  alt={`${internship.companyName} logo`}
                  width={80}
                  height={80}
                  className="rounded-full border p-1"
                />
              )}
              <CardTitle className="font-headline text-center">{internship.companyName || 'A Company'}</CardTitle>
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                  {internship.companyIndustry && <span className="flex items-center gap-1"><Building className="h-4 w-4" /> {internship.companyIndustry}</span>}
                  {internship.companyWebsiteUrl && <a href={internship.companyWebsiteUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary"><Globe className="h-4 w-4" /> Website</a>}
              </div>
            </CardHeader>
            {internship.companyDescription && 
              <CardContent>
                <p className="text-sm text-center text-muted-foreground">{internship.companyDescription}</p>
              </CardContent>
            }
        </Card>

        {/* These components are user-role specific and contain their own data fetching */}
        {userProfile?.role === 'student' && <SmartMatchCard internshipId={internship.id} />}
        
        {userProfile?.role === 'student' && (
           <ApplyButton 
                internshipId={internship.id} 
                companyProfileId={internship.companyProfileId} 
                internshipTitle={internship.title}
            />
        )}
        
        {isCompanyOwner && (
            <div className="space-y-2">
              <Button asChild size="lg" className="w-full">
                <Link href={`/dashboard/internships/${internship.id}/applicants`}>
                  <Users className="mr-2 h-4 w-4" />
                  View Applicants
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary" className="w-full">
                <Link href={`/dashboard/internships/${internship.id}/edit`}>
                  Edit Internship
                </Link>
              </Button>
            </div>
        )}
      </div>
    </div>
  );
}
