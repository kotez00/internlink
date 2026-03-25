'use client';

import { useDoc, useFirestore } from '@/firebase';
import { notFound, useParams } from 'next/navigation';
import { doc } from 'firebase/firestore';
import { StudentProfile, User as AppUser, Education, Experience } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Briefcase, GraduationCap, Linkedin, Github, Globe, Mail, MapPin, Phone, Loader2, AlertTriangle, Download, FileText } from 'lucide-react';
import Link from 'next/link';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useMemo, useRef, useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useToast } from '@/hooks/use-toast';

function EducationCard({ education }: { education: Education }) {
    return (
        <div className="flex gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                <GraduationCap className="h-6 w-6" />
            </div>
            <div>
                <h3 className="font-semibold">{education.institutionName}</h3>
                <p className="text-sm text-muted-foreground">{education.degree} in {education.fieldOfStudy}</p>
                <p className="text-xs text-muted-foreground">
                    {new Date(education.startDate).getFullYear()} - {education.endDate ? new Date(education.endDate).getFullYear() : 'Present'}
                </p>
                {education.description && <p className="mt-2 text-sm">{education.description}</p>}
            </div>
        </div>
    )
}

function ExperienceCard({ experience }: { experience: Experience }) {
    return (
        <div className="flex gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                <Briefcase className="h-6 w-6" />
            </div>
            <div>
                <h3 className="font-semibold">{experience.title}</h3>
                <p className="text-sm text-muted-foreground">{experience.companyName} &middot; {experience.location}</p>
                <p className="text-xs text-muted-foreground">
                    {new Date(experience.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} - {experience.endDate ? new Date(experience.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Present'}
                </p>
                <p className="mt-2 text-sm whitespace-pre-wrap">{experience.description}</p>
            </div>
        </div>
    )
}

export default function StudentProfileViewPage() {
    const params = useParams();
    const studentId = params.id as string;
    const firestore = useFirestore();
    const { toast } = useToast();
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
    const profileRef = useRef<HTMLDivElement>(null);
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);


    const studentUserRef = useMemo(() => (firestore && studentId ? doc(firestore, 'users', studentId) : null), [firestore, studentId]);
    const { data: studentUser, isLoading: isUserLoading, error: userError } = useDoc<AppUser>(studentUserRef);
    
    const studentProfileRef = useMemo(() => (firestore && studentId ? doc(firestore, 'users', studentId, 'studentProfile', studentId) : null), [firestore, studentId]);
    const { data: studentProfile, isLoading: isProfileLoading, error: profileError } = useDoc<StudentProfile>(studentProfileRef);
    
    const isLoading = isUserLoading || isProfileLoading;

    const handleDownloadPdf = async () => {
        const input = profileRef.current;
        const buttonToHide = document.getElementById('pdf-download-button-container');
        if (!input || !studentUser) return;

        setIsGeneratingPdf(true);
        if (buttonToHide) buttonToHide.style.visibility = 'hidden';

        try {
            const canvas = await html2canvas(input, {
                scale: 2, // Higher resolution for better quality
                useCORS: true,
                logging: false,
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const imgProps= pdf.getImageProperties(imgData);
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
            
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`${studentUser.name.replace(/ /g, '_')}-Profile.pdf`);

        } catch (error) {
            console.error("Could not generate PDF:", error);
            toast({
                variant: 'destructive',
                title: 'PDF Generation Failed',
                description: 'An error occurred while creating the PDF for this profile.',
            });
        } finally {
            setIsGeneratingPdf(false);
            if (buttonToHide) buttonToHide.style.visibility = 'visible';
        }
    };

    if (!mounted || isLoading) {
        return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    if (userError || profileError) {
        return (
            <div className="container mx-auto max-w-4xl p-4">
                <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Error Loading Profile</AlertTitle>
                    <AlertDescription>
                        We couldn't load this profile due to an error. This is often caused by a permissions issue.
                        {(userError || profileError) && (
                            <pre className="mt-4 whitespace-pre-wrap rounded-md bg-muted p-4 font-mono text-xs">
                                {userError?.message}
                                {profileError?.message}
                            </pre>
                        )}
                        <Button asChild variant="outline" className="mt-4">
                            <Link href="/dashboard/applicants">Back to Applicants</Link>
                        </Button>
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    if (!studentUser || !studentProfile) {
        return notFound();
    }
    
    const getInitials = (name: string) => name?.split(' ').map(n => n[0]).join('').toUpperCase() || '';

    return (
        <div className="container mx-auto max-w-4xl space-y-8 p-4">
            <div id="pdf-download-button-container" className="flex justify-end gap-2">
                {studentProfile.resumeUrl && (
                    <Button asChild variant="outline">
                        <Link href={studentProfile.resumeUrl} target="_blank" rel="noopener noreferrer">
                            <FileText className="mr-2 h-4 w-4" /> View Resume
                        </Link>
                    </Button>
                )}
                <Button onClick={handleDownloadPdf} disabled={isGeneratingPdf}>
                    {isGeneratingPdf ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</>
                    ) : (
                        <><Download className="mr-2 h-4 w-4" /> Download Profile as PDF</>
                    )}
                </Button>
            </div>
            
            <div ref={profileRef} className="p-4 sm:p-8 bg-white rounded-lg shadow-lg">
                {/* Header Section */}
                <header className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
                    <Avatar className="h-24 w-24 border-4 border-primary">
                        <AvatarImage src={studentProfile.profileImageUrl} alt={studentUser.name} />
                        <AvatarFallback className="text-3xl">{getInitials(studentUser.name)}</AvatarFallback>
                    </Avatar>
                    <div className="w-full space-y-1">
                        <h1 className="font-headline text-4xl font-bold">{studentUser.name}</h1>
                        <p className="text-xl text-muted-foreground">{studentProfile.headline}</p>
                        {studentProfile.location && (
                            <p className="flex items-center justify-center gap-2 text-muted-foreground sm:justify-start">
                                <MapPin className="h-4 w-4" /> {studentProfile.location}
                            </p>
                        )}
                    </div>
                </header>

                {/* Contact Links */}
                <div className="mt-8 flex flex-wrap justify-center gap-4 text-muted-foreground sm:justify-start">
                    {studentUser.email && <Link href={`mailto:${studentUser.email}`} className="flex items-center gap-2 hover:text-primary"><Mail className="h-4 w-4" /> Email</Link>}
                    {studentProfile.contactNumber && <span className="flex items-center gap-2"><Phone className="h-4 w-4" /> {studentProfile.contactNumber}</span>}
                    {studentProfile.linkedinProfileUrl && <Link href={studentProfile.linkedinProfileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-primary"><Linkedin className="h-4 w-4" /> LinkedIn</Link>}
                    {studentProfile.githubProfileUrl && <Link href={studentProfile.githubProfileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-primary"><Github className="h-4 w-4" /> GitHub</Link>}
                    {studentProfile.portfolioUrl && <Link href={studentProfile.portfolioUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-primary"><Globe className="h-4 w-4" /> Portfolio</Link>}
                </div>

                <div className="mt-8 space-y-8">
                    {/* Summary */}
                    {studentProfile.summary && (
                        <Card>
                            <CardHeader><CardTitle className="font-headline">About</CardTitle></CardHeader>
                            <CardContent><p className="whitespace-pre-wrap">{studentProfile.summary}</p></CardContent>
                        </Card>
                    )}

                    {/* Skills */}
                    {studentProfile.skills && studentProfile.skills.length > 0 && (
                        <Card>
                            <CardHeader><CardTitle className="font-headline">Skills</CardTitle></CardHeader>
                            <CardContent className="flex flex-wrap gap-2">
                                {studentProfile.skills.map(skill => <Badge key={skill} variant="secondary">{skill}</Badge>)}
                            </CardContent>
                        </Card>
                    )}

                    {/* Experience */}
                    {studentProfile.experience && studentProfile.experience.length > 0 && (
                        <Card>
                            <CardHeader><CardTitle className="font-headline">Experience</CardTitle></CardHeader>
                            <CardContent className="space-y-6">
                                {studentProfile.experience.map((exp, index) => <ExperienceCard key={index} experience={exp} />)}
                            </CardContent>
                        </Card>
                    )}

                    {/* Education */}
                    {studentProfile.education && studentProfile.education.length > 0 && (
                        <Card>
                            <CardHeader><CardTitle className="font-headline">Education</CardTitle></CardHeader>
                            <CardContent className="space-y-6">
                                {studentProfile.education.map((edu, index) => <EducationCard key={index} education={edu} />)}
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}
