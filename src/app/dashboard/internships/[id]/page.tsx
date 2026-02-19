'use client';

import { useFirebase, useDoc, useMemoFirebase, useCollection } from '@/firebase';
import { redirect, notFound, useParams } from 'next/navigation';
import { InternshipPosting, InternshipApplication } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Briefcase, Clock, Building, Globe, Loader2, Users, DollarSign, Calendar } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { SmartMatchCard } from '@/components/dashboard/smart-match-card';
import { collection, doc, query, where } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';
import React, { useState } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';

export default function InternshipDetailPage() {
  const params = useParams();
  const { user, firestore, userProfile, isUserLoading, isProfileLoading } = useFirebase();
  const { toast } = useToast();
  const [isApplying, setIsApplying] = useState(false);

  const internshipId = params.id as string;
  
  const internshipRef = useMemoFirebase(
    () => (internshipId ? doc(firestore, 'internship_postings', internshipId) : null),
    [firestore, internshipId]
  );
  const { data: internship, isLoading: isInternshipLoading, error: internshipError } = useDoc<InternshipPosting>(internshipRef);

  const applicationsCollectionRef = useMemoFirebase(() => collection(firestore, 'internship_applications'), [firestore]);
  const existingApplicationQuery = useMemoFirebase(() => {
      if (!user || !internshipId) return null;
      return query(
          applicationsCollectionRef,
          where('_authorizedUsers', 'array-contains', user.uid),
          where('internshipPostingId', '==', internshipId)
      );
  }, [applicationsCollectionRef, user, internshipId]);
  const { data: existingApplications, isLoading: isLoadingApplications } = useCollection<InternshipApplication>(existingApplicationQuery);

  const hasApplied = existingApplications && existingApplications.length > 0;

  const handleApply = () => {
    if (!user || !internship || !internship.companyProfileId) return;
    setIsApplying(true);

    const applicationPayload = {
      studentUserId: user.uid,
      internshipPostingId: internship.id,
      companyUserId: internship.companyProfileId,
      applicationDate: new Date().toISOString(),
      status: 'submitted' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      _authorizedUsers: [user.uid, internship.companyProfileId],
    };
    
    addDocumentNonBlocking(collection(firestore, 'internship_applications'), applicationPayload)
      .then(() => {
        toast({
            title: 'Application Sent!',
            description: `Your application for ${internship.title} has been submitted.`,
        });
      })
      .catch((error: any) => {
         toast({
            variant: 'destructive',
            title: 'Application Failed',
            description: error.message || 'There was an error submitting your application. Please try again.',
        });
      })
      .finally(() => {
        setIsApplying(false);
      });
  };

  const isLoading = isUserLoading || isProfileLoading || isInternshipLoading || isLoadingApplications;

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="ml-4">Loading internship details...</p>
      </div>
    );
  }
  
  if (internshipError) {
      // This will be caught by the global error boundary and display a detailed message.
      throw internshipError;
  }

  if (!user) {
    redirect('/login');
    return null;
  }
  
  if (!internship) {
    notFound();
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
        {internship.companyName && (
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
              <CardTitle className="font-headline text-center">{internship.companyName}</CardTitle>
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Building className="h-4 w-4" /> {internship.companyIndustry || 'Industry'}</span>
                  {internship.companyWebsiteUrl && <a href={internship.companyWebsiteUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary"><Globe className="h-4 w-4" /> Website</a>}
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-center text-muted-foreground">{internship.companyDescription}</p>
            </CardContent>
          </Card>
        )}

        {userProfile?.role === 'student' && <SmartMatchCard internshipId={internship.id} />}
        
        {userProfile?.role === 'student' && (
           <Button size="lg" className="w-full" onClick={handleApply} disabled={isApplying || hasApplied}>
              {isApplying ? 'Submitting...' : (hasApplied ? 'Applied' : 'Apply Now')}
          </Button>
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

    