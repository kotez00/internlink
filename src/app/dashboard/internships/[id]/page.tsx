
'use client';

import { useUser, useDoc, useFirestore } from '@/firebase';
import { redirect, useParams } from 'next/navigation';
import { InternshipPosting, CompanyProfile } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Briefcase, Clock, Building, Globe, Loader2, Users, DollarSign, Calendar, AlertTriangle, ArrowRight, Download, CheckCircle2 } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { SmartMatchCard } from '@/components/dashboard/smart-match-card';
import { ApplyButton } from '@/components/dashboard/apply-button';
import { doc } from 'firebase/firestore';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { format, isValid } from 'date-fns';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useMemo, useRef, useState, useEffect } from 'react';
import { DeleteInternshipDialog } from '@/components/dashboard/delete-internship-dialog';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useToast } from '@/hooks/use-toast';
import { InternshipPdf } from '@/components/dashboard/internship-pdf';


export default function InternshipDetailPage() {
  const params = useParams();
  const { user, userProfile, isUserLoading, isProfileLoading } = useUser();
  const firestore = useFirestore();

  const id = params.id as string;
  
  const internshipRef = useMemo(
      () => (id && firestore ? doc(firestore as any, 'internship_postings', id) : null),
      [firestore, id]
  );
  
  const { data: internship, isLoading: isInternshipLoading, error: internshipError } = useDoc<InternshipPosting>(internshipRef);

  const { toast } = useToast();
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const pdfRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const companyProfileRef = useMemo(() => (firestore && internship?.companyProfileId ? doc(firestore, 'users', internship.companyProfileId, 'companyProfile', internship.companyProfileId) : null), [firestore, internship?.companyProfileId]);
  const { data: companyProfile } = useDoc<CompanyProfile>(companyProfileRef);

  const handleDownloadPdf = async () => {
    const input = pdfRef.current;
    if (!input || !internship) {
        toast({
            variant: 'destructive',
            title: 'PDF Generation Failed',
            description: 'Could not find the content to generate the PDF.',
        });
        return;
    }

    setIsGeneratingPdf(true);
    try {
        const canvas = await html2canvas(input, {
            scale: 2, // Higher resolution
            useCORS: true,
        });
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const imgProps = pdf.getImageProperties(imgData);
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`${internship.title.replace(/ /g, '_')}_Opportunity.pdf`);
    } catch (error) {
        console.error("Could not generate PDF:", error);
        toast({
            variant: 'destructive',
            title: 'PDF Generation Failed',
            description: 'An error occurred while creating the PDF for this opportunity.',
        });
    } finally {
        setIsGeneratingPdf(false);
    }
  };


  const isLoading = isUserLoading || isProfileLoading || isInternshipLoading;

  if (!mounted || isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="ml-4">Loading opportunity details...</p>
      </div>
    );
  }
  
  if (!internship) {
    return (
        <div className="container mx-auto p-4">
             <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Error Loading Opportunity</AlertTitle>
                <AlertDescription>
                    We couldn't load the details for this opportunity. It might have been deleted, or there could be a permission issue.
                    {internshipError && (
                        <pre className="mt-4 whitespace-pre-wrap rounded-md bg-muted p-4 font-mono text-xs">
                            {internshipError.message}
                        </pre>
                    )}
                     <Button asChild variant="outline" className="mt-4">
                        <Link href="/dashboard/internships">Back to Opportunities</Link>
                    </Button>
                </AlertDescription>
            </Alert>
        </div>
    );
  }

  if (!user) {
    redirect('/login');
    return null;
  }

  const isCompanyOwner = userProfile?.role === 'company' && user.uid === internship.companyProfileId;
  
  const requirementsList = (Array.isArray(internship.requirements) 
    ? internship.requirements 
    : ((internship.requirements as any) || '').split('\n').filter((r: string) => r.trim() !== '')) as string[];

  const responsibilitiesList = (Array.isArray(internship.responsibilities) 
    ? internship.responsibilities 
    : ((internship.responsibilities as any) || '').split('\n').filter((r: string) => r.trim() !== '')) as string[];
  
  const applicationDeadline = new Date(internship.applicationDeadline);
  const startDate = new Date(internship.startDate);
  const endDate = new Date(internship.endDate);

  return (
    <div className="grid md:grid-cols-3 gap-8">
      <div className="md:col-span-2 space-y-6">
        <div className="space-y-2">
            <div className="flex items-center gap-2">
                <h1 className="font-headline text-4xl font-bold">{internship.title}</h1>
                {companyProfile?.isVerified && (
                     <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-green-200">
                        <CheckCircle2 className="mr-1 h-3 w-3" /> Verified
                    </Badge>
                )}
            </div>
            <p className="text-xl text-muted-foreground">{internship.companyName || 'A Company'}</p>
        </div>
        
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> {internship.location}</span>
            <span className="flex items-center gap-2"><Briefcase className="h-4 w-4 text-primary" /> {internship.employmentType}</span>
            {internship.isPaid ? (
                <span className="flex items-center gap-2"><DollarSign className="h-4 w-4 text-primary" /> {internship.compensation || 'Paid'}</span>
            ) : (
                <span className="flex items-center gap-2 text-muted-foreground">Unpaid</span>
            )}
             <span className="flex items-center gap-2"><Calendar className="h-4 w-4 text-primary" /> Apply by {isValid(applicationDeadline) ? format(applicationDeadline, 'PPP') : 'N/A'}</span>
             <div className="flex items-center gap-2 col-span-full">
                <Clock className="h-4 w-4 text-primary" /> 
                <span>{isValid(startDate) ? format(startDate, 'MMM yyyy') : 'N/A'}</span>
                <ArrowRight className="h-4 w-4" />
                <span>{isValid(endDate) ? format(endDate, 'MMM yyyy') : 'N/A'}</span>
             </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">{internship.description}</p>
          </CardContent>
        </Card>

        {responsibilitiesList.length > 0 && (
            <Card>
                <CardHeader>
                <CardTitle className="font-headline">Responsibilities</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc space-y-2 pl-5">
                    {responsibilitiesList.map((res, index) => (
                      <li key={index}>{res}</li>
                    ))}
                  </ul>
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
        <Card>
            <CardHeader className="items-center">
              <Image
                src={internship.companyLogoUrl || '/assets/building.png'}
                alt={`${internship.companyName || 'Company'} logo`}
                width={80}
                height={80}
                className="rounded-full border p-1 object-cover h-20 w-20"
              />
              <CardTitle className="font-headline text-center flex items-center justify-center gap-2">
                  {internship.companyName || 'A Company'}
                  {companyProfile?.isVerified && <CheckCircle2 className="h-4 w-4 text-green-600" />}
              </CardTitle>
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

        <Card>
            <CardContent className="p-4">
                <Button onClick={handleDownloadPdf} disabled={isGeneratingPdf} variant="outline" className="w-full">
                    {isGeneratingPdf ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</>
                    ) : (
                        <><Download className="mr-2 h-4 w-4" /> Download as PDF</>
                    )}
                </Button>
            </CardContent>
        </Card>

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
                  Edit Posting
                </Link>
              </Button>
              <DeleteInternshipDialog internshipId={internship.id} internshipTitle={internship.title} />
            </div>
        )}
      </div>
      <div style={{ position: 'absolute', left: '-9999px', width: '800px', backgroundColor: 'white' }}>
          <div ref={pdfRef}>
              <InternshipPdf internship={internship} />
          </div>
      </div>
    </div>
  );
}
