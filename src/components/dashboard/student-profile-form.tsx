'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { StudentProfile, type Education, type Experience } from '@/lib/types';
import { PlusCircle, Trash2, X, UploadCloud, FileText, BrainCircuit, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import React, { useState, useRef, useImperativeHandle, forwardRef, useEffect } from 'react';
import { doc, setDoc, type Firestore } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { useFileUpload } from '@/hooks/use-file-upload';
import { Progress } from '@/components/ui/progress';
import type { User as AuthUser } from 'firebase/auth';
import type { FirebaseStorage } from 'firebase/storage';
import Link from 'next/link';
import { parseCvPdf, type ParseCvPdfOutput } from '@/ai/flows/parse-cv-pdf-flow';

const profileSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  headline: z.string().optional(),
  summary: z.string().optional(),
  location: z.string().optional(),
  contactNumber: z.string().optional(),
  portfolioUrl: z.string().url("Must be a valid URL starting with http:// or https://").optional().or(z.literal('')),
  resumeUrl: z.string().url("Must be a valid URL starting with http:// or https://").optional().or(z.literal('')),
  profileImageUrl: z.string().url("Must be a valid URL.").optional().or(z.literal('')),
  linkedinProfileUrl: z.string().url("Must be a valid URL starting with http:// or https://").optional().or(z.literal('')),
  githubProfileUrl: z.string().url("Must be a valid URL starting with http:// or https://").optional().or(z.literal('')),
  education: z.array(z.object({
    institutionName: z.string().min(1, "Required"),
    degree: z.string().min(1, "Required"),
    fieldOfStudy: z.string().min(1, "Required"),
    startDate: z.string().min(1, "Required"),
    endDate: z.string().optional(),
    description: z.string().optional(),
    gpa: z.preprocess(
        (val) => (val === "" ? undefined : val),
        z.coerce.number().optional()
    )
  })),
  skills: z.array(z.string()),
  experience: z.array(z.object({
    title: z.string().min(1, "Required"),
    companyName: z.string().min(1, "Required"),
    location: z.string().optional(),
    startDate: z.string().min(1, "Required"),
    endDate: z.string().optional(),
    description: z.string().min(1, "Required"),
  })),
});

export type StudentProfileFormHandle = {
  submit: () => void;
};

interface StudentProfileFormProps {
  profile: StudentProfile;
  user: AuthUser | null;
  firestore: Firestore | null;
  storage: FirebaseStorage | null;
  onSubmittingChange: (isSubmitting: boolean) => void;
}

export const StudentProfileForm = forwardRef<StudentProfileFormHandle, StudentProfileFormProps>(({ profile, user, firestore, storage, onSubmittingChange }, ref) => {
  const { toast } = useToast();
  const [skillInput, setSkillInput] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  
  const { uploadFile: uploadProfileImage, isUploading: isProfileImageUploading, progress: profileImageProgress } = useFileUpload(user, storage);
  const { uploadFile: uploadResume, isUploading: isResumeUploading, progress: resumeProgress } = useFileUpload(user, storage);

  const profileImageInputRef = useRef<HTMLInputElement>(null);
  const resumeFileInputRef = useRef<HTMLInputElement>(null);
  const autofillFileInputRef = useRef<HTMLInputElement>(null);
  
  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: profile.firstName || '',
      lastName: profile.lastName || '',
      headline: profile.headline || '',
      summary: profile.summary || '',
      location: profile.location || '',
      contactNumber: profile.contactNumber || '',
      portfolioUrl: profile.portfolioUrl || '',
      resumeUrl: profile.resumeUrl || '',
      profileImageUrl: profile.profileImageUrl || '',
      linkedinProfileUrl: profile.linkedinProfileUrl || '',
      githubProfileUrl: profile.githubProfileUrl || '',
      education: profile.education || [],
      skills: profile.skills || [],
      experience: profile.experience || [],
    },
  });

  const { formState: { isSubmitting } } = form;

  useEffect(() => {
    onSubmittingChange(isSubmitting);
  }, [isSubmitting, onSubmittingChange]);

  useImperativeHandle(ref, () => ({
    submit: () => {
      form.handleSubmit(onSubmit)();
    },
  }));

  const { fields: educationFields, append: appendEducation, remove: removeEducation } = useFieldArray({
    control: form.control, name: "education",
  });

  const { fields: experienceFields, append: appendExperience, remove: removeExperience } = useFieldArray({
    control: form.control, name: "experience",
  });
  
  const skills = form.watch('skills');
  const firstName = form.watch('firstName');
  const lastName = form.watch('lastName');

  const handleAddSkill = () => {
    if (skillInput && !skills.includes(skillInput)) {
      form.setValue('skills', [...skills, skillInput]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    form.setValue('skills', skills.filter(skill => skill !== skillToRemove));
  };
  
  const handleProfileImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const path = `profile-pictures/${user!.uid}/${Date.now()}-${file.name}`;
    const newUrl = await uploadProfileImage(file, path);

    if (newUrl) {
      form.setValue('profileImageUrl', newUrl, { shouldValidate: true });
    }
    
    if (profileImageInputRef.current) {
      profileImageInputRef.current.value = '';
    }
  };
  
  const handleResumeUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const path = `resumes/${user!.uid}/${Date.now()}-${file.name}`;
    const newUrl = await uploadResume(file, path, { acceptedTypes: ['application/pdf'], typeErrorMsg: 'Please select a PDF file.' });

    if (newUrl) {
      form.setValue('resumeUrl', newUrl, { shouldValidate: true });
       toast({
          variant: 'success',
          title: "Resume Uploaded",
          description: "Your new resume has been uploaded. Don't forget to save your changes.",
      });
    }
    
    if (resumeFileInputRef.current) {
      resumeFileInputRef.current.value = '';
    }
  };

  const handleAutofillFromCv = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;
  
    setIsParsing(true);
  
    try {
      // --- Step 1: Read File ---
      const pdfDataUri = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
      });
  
      // --- Step 2: Initiate Parsing and Uploading in Parallel ---
      const parsingPromise = parseCvPdf({ pdfDataUri });
      const uploadPromise = uploadResume(file, `resumes/${user.uid}/${Date.now()}-${file.name}`, {
        acceptedTypes: ['application/pdf'],
        typeErrorMsg: 'Please select a PDF file.',
      });
  
      const [parsingResult, uploadResult] = await Promise.allSettled([parsingPromise, uploadPromise]);
  
      // --- Step 3: Handle Upload Result ---
      let newResumeUrl: string | null = null;
      if (uploadResult.status === 'fulfilled') {
        newResumeUrl = uploadResult.value;
        // The hook now shows its own toasts, so we don't need to double-toast here.
        if (newResumeUrl) {
          form.setValue('resumeUrl', newResumeUrl);
        }
      } else {
        console.error('CV Upload Failed:', uploadResult.reason);
        // The `uploadResume` hook already shows a toast on failure.
      }
  
      // --- Step 4: Handle Parsing Result ---
      if (parsingResult.status === 'fulfilled') {
        const parsedData = parsingResult.value;
        if (parsedData && Object.keys(parsedData).length > 0) {
          // --- Step 5: Merge Data and Update Form ---
          const currentValues = form.getValues();
  
          const normalizeUrl = (url?: string): string => {
            if (!url) return '';
            if (!url.startsWith('http://') && !url.startsWith('https://')) {
              return `https://${url}`;
            }
            return url;
          };
  
          const newTopLevelValues = {
            firstName: parsedData.firstName || currentValues.firstName,
            lastName: parsedData.lastName || currentValues.lastName,
            headline: parsedData.headline || currentValues.headline,
            summary: parsedData.summary || currentValues.summary,
            location: parsedData.location || currentValues.location,
            contactNumber: parsedData.contactNumber || currentValues.contactNumber,
            portfolioUrl: normalizeUrl(parsedData.portfolioUrl) || currentValues.portfolioUrl,
            linkedinProfileUrl: normalizeUrl(parsedData.linkedinProfileUrl) || currentValues.linkedinProfileUrl,
            githubProfileUrl: normalizeUrl(parsedData.githubProfileUrl) || currentValues.githubProfileUrl,
          };
  
          const mergedSkills = [...new Set([...(currentValues.skills || []), ...(parsedData.skills || [])])];
  
          const mergeSubArray = <T extends { [key: string]: any }>(
            existing: T[] = [],
            incoming: T[] = [],
            keyFn: (item: T) => string
          ): T[] => {
            const itemMap = new Map<string, T>();
            existing.forEach((item) => {
              const key = keyFn(item);
              if (key) itemMap.set(key, item);
            });
            (incoming || []).forEach((item) => {
              const key = keyFn(item);
              if (key) itemMap.set(key, item);
            });
            return Array.from(itemMap.values());
          };
  
          const mergedEducation = mergeSubArray(
            currentValues.education,
            parsedData.education,
            (e) => `${e.institutionName?.toLowerCase().trim() ?? ''}-${e.degree?.toLowerCase().trim() ?? ''}`
          );
  
          const mergedExperience = mergeSubArray(
            currentValues.experience,
            parsedData.experience,
            (e) => `${e.title?.toLowerCase().trim() ?? ''}-${e.companyName?.toLowerCase().trim() ?? ''}`
          );
  
          form.reset({
            ...currentValues,
            ...newTopLevelValues,
            skills: mergedSkills,
            education: mergedEducation,
            experience: mergedExperience,
            resumeUrl: newResumeUrl || currentValues.resumeUrl,
          });
  
          toast({
            variant: 'success',
            title: 'Profile Autofilled',
            description: 'Your profile has been updated with information from your CV. Please review and save.',
          });
        } else {
          toast({
            variant: 'destructive',
            title: 'Analysis Inconclusive',
            description: 'The AI could not extract any information, but your CV was still uploaded. Your CV might be an image or in an unsupported format.',
          });
        }
      } else {
        console.error('AI Parsing Failed:', parsingResult.reason);
        toast({
          variant: 'destructive',
          title: 'AI Analysis Failed',
          description: parsingResult.reason instanceof Error ? parsingResult.reason.message : 'An unexpected error occurred during analysis.',
        });
      }
    } catch (e) {
      console.error('CV Autofill Error:', e);
      toast({
        variant: 'destructive',
        title: 'An Unexpected Error Occurred',
        description: e instanceof Error ? e.message : 'Could not process the CV.',
      });
    } finally {
      setIsParsing(false);
      if (autofillFileInputRef.current) {
        autofillFileInputRef.current.value = '';
      }
    }
  };


  async function onSubmit(values: z.infer<typeof profileSchema>) {
    if (!user || !firestore) {
        toast({
            variant: 'destructive',
            title: 'Authentication Error',
            description: 'You must be logged in to update your profile.',
        });
        return;
    }

    const profileRef = doc(firestore, 'users', user.uid, 'studentProfile', user.uid);
    try {
        // Sanitize arrays to ensure they are plain objects and don't contain extra RHF metadata or complex types
        const sanitizedEducation = values.education.map(edu => ({
            institutionName: edu.institutionName || '',
            degree: edu.degree || '',
            fieldOfStudy: edu.fieldOfStudy || '',
            startDate: edu.startDate || '',
            endDate: edu.endDate || '',
            description: edu.description || '',
            gpa: typeof edu.gpa === 'number' ? edu.gpa : null,
        }));

        const sanitizedExperience = values.experience.map(exp => ({
            title: exp.title || '',
            companyName: exp.companyName || '',
            location: exp.location || '',
            startDate: exp.startDate || '',
            endDate: exp.endDate || '',
            description: exp.description || '',
        }));

        const sanitizedValues = {
            ...values,
            education: sanitizedEducation,
            experience: sanitizedExperience,
            updatedAt: new Date().toISOString(),
        };

        await setDoc(profileRef, sanitizedValues, { merge: true });

        toast({
            variant: 'success',
            title: 'Profile Updated',
            description: 'Your profile has been saved successfully.',
        });
    } catch (error: any) {
         toast({
            variant: 'destructive',
            title: 'Save Failed',
            description: error.message || 'Could not save your profile. Please try again.',
        });
    }
  }
  
  const getInitials = (first: string, last: string) => (first?.[0] || '') + (last?.[0] || '');

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Autofill with AI</CardTitle>
                <CardDescription>
                    Upload your CV/resume (PDF) and let AI fill out your profile automatically.
                </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4 sm:flex-row">
                  <Input
                      type="file"
                      accept="application/pdf"
                      ref={autofillFileInputRef}
                      className="hidden"
                      onChange={handleAutofillFromCv}
                      disabled={isParsing}
                  />
                  <Button
                      type="button"
                      variant="outline"
                      onClick={() => autofillFileInputRef.current?.click()}
                      disabled={isParsing}
                      className="w-full sm:w-auto"
                  >
                      {isParsing ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Analyzing...
                          </>
                      ) : (
                          <>
                            <BrainCircuit className="mr-2 h-4 w-4" />
                            Autofill from CV
                          </>
                      )}
                  </Button>
                  {isParsing && (
                      <div className="flex items-center text-sm text-muted-foreground">
                          <span>Uploading and analyzing your document... This may take a moment.</span>
                      </div>
                  )}
              </div>
            </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="firstName" render={({ field }) => (
                    <FormItem><FormLabel>First Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="lastName" render={({ field }) => (
                    <FormItem><FormLabel>Last Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
            </div>
            <FormField control={form.control} name="headline" render={({ field }) => (
                <FormItem><FormLabel>Headline</FormLabel><FormControl><Input placeholder="e.g. Aspiring Software Engineer" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="summary" render={({ field }) => (
                <FormItem><FormLabel>Summary</FormLabel><FormControl><Textarea placeholder="Tell us about yourself" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
          </CardContent>
        </Card>

        <Card>
            <CardHeader><CardTitle className="font-headline">Profile Picture</CardTitle></CardHeader>
            <CardContent>
                <FormField
                    control={form.control}
                    name="profileImageUrl"
                    render={({ field }) => (
                    <FormItem>
                        <div className="flex items-center gap-4">
                            <Avatar className="h-24 w-24">
                                <AvatarImage src={field.value || undefined} alt={`${firstName} ${lastName}`} />
                                <AvatarFallback className="text-3xl">{getInitials(firstName, lastName)}</AvatarFallback>
                            </Avatar>
                            <div className="w-full space-y-2">
                                <FormLabel>Profile Picture</FormLabel>
                                <Button type="button" variant="outline" onClick={() => profileImageInputRef.current?.click()} disabled={isProfileImageUploading}>
                                    {isProfileImageUploading ? 'Uploading...' : 'Upload Image'}
                                </Button>
                                <Input
                                    type="file"
                                    accept="image/*"
                                    ref={profileImageInputRef}
                                    className="hidden"
                                    onChange={handleProfileImageUpload}
                                    disabled={isProfileImageUploading}
                                />
                                <FormControl>
                                    <Input placeholder="Or paste a public URL to your picture" {...field} />
                                </FormControl>
                                {isProfileImageUploading && <Progress value={profileImageProgress} className="w-full" />}
                            </div>
                        </div>
                        <FormDescription>
                           Upload a picture or paste a public URL. The preview will update.
                        </FormDescription>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
              <CardTitle className="font-headline">Contact & Links</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField control={form.control} name="location" render={({ field }) => (
                      <FormItem><FormLabel>Location</FormLabel><FormControl><Input placeholder="e.g. Nairobi, Kenya" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="contactNumber" render={({ field }) => (
                      <FormItem><FormLabel>Contact Number</FormLabel><FormControl><Input placeholder="+254 712 345 678" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
              </div>
              <FormField
                control={form.control}
                name="resumeUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Resume/CV</FormLabel>
                    <div className="space-y-2">
                        <div className="flex gap-2">
                            <Button type="button" variant="outline" onClick={() => resumeFileInputRef.current?.click()} disabled={isResumeUploading}>
                                <UploadCloud className="mr-2 h-4 w-4"/>
                                {isResumeUploading ? 'Uploading...' : 'Upload PDF'}
                            </Button>
                            {field.value && 
                              <Button asChild variant="secondary">
                                  <Link href={field.value} target="_blank" rel="noopener noreferrer">
                                    <FileText className="mr-2 h-4 w-4"/>
                                    View CV
                                  </Link>
                              </Button>
                            }
                        </div>
                        {isResumeUploading && <Progress value={resumeProgress} />}
                        <FormControl>
                          <Input placeholder="Or paste public URL" {...field} value={field.value || ''} />
                        </FormControl>
                        <Input
                            type="file"
                            accept="application/pdf"
                            ref={resumeFileInputRef}
                            className="hidden"
                            onChange={handleResumeUpload}
                            disabled={isResumeUploading}
                        />
                    </div>
                    <FormDescription>Upload a PDF or paste a link to your resume.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField control={form.control} name="portfolioUrl" render={({ field }) => (
                  <FormItem><FormLabel>Portfolio URL</FormLabel><FormControl><Input placeholder="https://your-portfolio.com" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField control={form.control} name="linkedinProfileUrl" render={({ field }) => (
                      <FormItem><FormLabel>LinkedIn Profile URL</FormLabel><FormControl><Input placeholder="https://linkedin.com/in/..." {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="githubProfileUrl" render={({ field }) => (
                      <FormItem><FormLabel>GitHub Profile URL</FormLabel><FormControl><Input placeholder="https://github.com/..." {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
              </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Education</CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="multiple" className="w-full">
              {educationFields.map((field, index) => (
                <AccordionItem value={`item-${index}`} key={field.id}>
                  <AccordionTrigger>{form.watch(`education.${index}.institutionName`) || 'New Entry'}</AccordionTrigger>
                  <AccordionContent className="space-y-4 pt-4">
                    <FormField control={form.control} name={`education.${index}.institutionName`} render={({ field }) => (
                      <FormItem><FormLabel>Institution</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField control={form.control} name={`education.${index}.degree`} render={({ field }) => (
                        <FormItem><FormLabel>Degree</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={form.control} name={`education.${index}.fieldOfStudy`} render={({ field }) => (
                        <FormItem><FormLabel>Field of Study</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField control={form.control} name={`education.${index}.startDate`} render={({ field }) => (
                          <FormItem><FormLabel>Start Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name={`education.${index}.endDate`} render={({ field }) => (
                          <FormItem><FormLabel>End Date (Optional)</FormLabel><FormControl><Input type="date" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                        )} />
                    </div>
                     <FormField control={form.control} name={`education.${index}.description`} render={({ field }) => (
                      <FormItem><FormLabel>Description (Optional)</FormLabel><FormControl><Textarea placeholder="Achievements, coursework, activities..." {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name={`education.${index}.gpa`} render={({ field }) => (
                      <FormItem><FormLabel>GPA (Optional)</FormLabel><FormControl><Input type="number" step="0.01" placeholder="e.g. 3.8" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <Button type="button" variant="destructive" size="sm" onClick={() => removeEducation(index)}>
                      <Trash2 className="mr-2 h-4 w-4" /> Remove
                    </Button>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
            <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => appendEducation({ institutionName: '', degree: '', fieldOfStudy: '', startDate: '', endDate: '', description: '' })}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Education
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Skills</CardTitle>
          </CardHeader>
          <CardContent>
              <div className="flex gap-2 mb-4">
                <Input value={skillInput} onChange={(e) => setSkillInput(e.target.value)} placeholder="e.g. React" onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())} />
                <Button type="button" onClick={handleAddSkill}>Add</Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                    <div key={skill} className="flex items-center gap-1 bg-secondary text-secondary-foreground rounded-full px-3 py-1 text-sm">
                        {skill}
                        <button type="button" onClick={() => handleRemoveSkill(skill)} className="rounded-full hover:bg-muted-foreground/20 p-0.5">
                            <X className="h-3 w-3" />
                        </button>
                    </div>
                ))}
              </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Experience</CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="multiple" className="w-full">
              {experienceFields.map((field, index) => (
                <AccordionItem value={`item-${index}`} key={field.id}>
                  <AccordionTrigger>{form.watch(`experience.${index}.title`) || 'New Entry'}</AccordionTrigger>
                  <AccordionContent className="space-y-4 pt-4">
                    <FormField control={form.control} name={`experience.${index}.title`} render={({ field }) => (
                      <FormItem><FormLabel>Job Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                     <FormField control={form.control} name={`experience.${index}.companyName`} render={({ field }) => (
                        <FormItem><FormLabel>Company</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                    <FormField control={form.control} name={`experience.${index}.location`} render={({ field }) => (
                        <FormItem><FormLabel>Location</FormLabel><FormControl><Input placeholder="e.g. San Francisco, CA" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField control={form.control} name={`experience.${index}.startDate`} render={({ field }) => (
                          <FormItem><FormLabel>Start Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={form.control} name={`experience.${index}.endDate`} render={({ field }) => (
                          <FormItem><FormLabel>End Date (Optional)</FormLabel><FormControl><Input type="date" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                      )} />
                    </div>
                    <FormField control={form.control} name={`experience.${index}.description`} render={({ field }) => (
                      <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <Button type="button" variant="destructive" size="sm" onClick={() => removeExperience(index)}>
                      <Trash2 className="mr-2 h-4 w-4" /> Remove
                    </Button>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
            <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => appendExperience({ title: '', companyName: '', location: '', startDate: '', endDate: '', description: '' })}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Experience
            </Button>
          </CardContent>
        </Card>
      </form>
    </Form>
  );
});
StudentProfileForm.displayName = 'StudentProfileForm';
