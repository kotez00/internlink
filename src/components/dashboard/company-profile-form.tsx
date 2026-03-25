'use client';

import React, { useImperativeHandle, forwardRef, useEffect, useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CompanyProfile } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { doc, setDoc, type Firestore } from 'firebase/firestore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useFileUpload } from '@/hooks/use-file-upload';
import { Progress } from '@/components/ui/progress';
import type { User as AuthUser } from 'firebase/auth';
import type { FirebaseStorage } from 'firebase/storage';
import Image from 'next/image';
import { BrainCircuit, Loader2, X, FileText } from 'lucide-react';
import { parseCompanyProfile } from '@/ai/flows/parse-company-profile-flow';

const profileSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  industry: z.string().min(1, "Industry is required"),
  companySize: z.string().optional(),
  description: z.string().min(1, "Description is required"),
  missionStatement: z.string().optional(),
  cultureDescription: z.string().optional(),
  websiteUrl: z.string().url("Must be a valid URL").optional().or(z.literal('')),
  logoUrl: z.string().url("Must be a valid URL").optional().or(z.literal('')),
  headquartersLocation: z.string().optional(),
  contactEmail: z.string().email().optional().or(z.literal('')),
  contactPhone: z.string().optional(),
  foundedDate: z.string().optional(),
  kycUrls: z.array(z.string()).optional(),
});

export type CompanyProfileFormHandle = {
  submit: () => void;
};

interface CompanyProfileFormProps {
  profile: CompanyProfile;
  user: AuthUser | null;
  firestore: Firestore | null;
  storage: FirebaseStorage | null;
  onSubmittingChange: (isSubmitting: boolean) => void;
}

export const CompanyProfileForm = forwardRef<CompanyProfileFormHandle, CompanyProfileFormProps>(({ profile, user, firestore, storage, onSubmittingChange }, ref) => {
  const { toast } = useToast();
  const { uploadFile, isUploading, progress } = useFileUpload(user, storage);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const autofillFileInputRef = useRef<HTMLInputElement>(null);
  const kycFileInputRef = useRef<HTMLInputElement>(null);
  const { uploadFile: uploadKycFile, isUploading: isUploadingKyc, progress: kycProgress } = useFileUpload(user, storage);
  
  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      companyName: profile.companyName || '',
      industry: profile.industry || '',
      companySize: profile.companySize || '',
      description: profile.description || '',
      missionStatement: profile.missionStatement || '',
      cultureDescription: profile.cultureDescription || '',
      websiteUrl: profile.websiteUrl || '',
      logoUrl: profile.logoUrl || '',
      headquartersLocation: profile.headquartersLocation || '',
      contactEmail: profile.contactEmail || '',
      contactPhone: profile.contactPhone || '',
      foundedDate: profile.foundedDate || '',
      kycUrls: profile.kycUrls || [],
    },
  });

  const { formState: { isSubmitting } } = form;

  useEffect(() => {
    onSubmittingChange(isSubmitting);
  }, [isSubmitting, onSubmittingChange]);
  
  useImperativeHandle(ref, () => ({
    submit: () => {
      form.handleSubmit(onSubmit)();
    }
  }));

  const handleAutofillFromCompanyProfile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    setIsParsing(true);

    try {
      const pdfDataUri = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
      });

      const parsedData = await parseCompanyProfile({ pdfDataUri });

      if (parsedData && Object.keys(parsedData).length > 0) {
        const currentValues = form.getValues();
        
        const normalizeUrl = (url?: string): string => {
            if (!url) return '';
            if (!url.startsWith('http://') && !url.startsWith('https://')) {
              return `https://${url}`;
            }
            return url;
          };

        const mergedData = {
          ...currentValues,
          companyName: parsedData.companyName || currentValues.companyName,
          industry: parsedData.industry || currentValues.industry,
          companySize: parsedData.companySize || currentValues.companySize,
          description: parsedData.description || currentValues.description,
          missionStatement: parsedData.missionStatement || currentValues.missionStatement,
          cultureDescription: parsedData.cultureDescription || currentValues.cultureDescription,
          websiteUrl: normalizeUrl(parsedData.websiteUrl) || currentValues.websiteUrl,
          logoUrl: normalizeUrl(parsedData.logoUrl) || currentValues.logoUrl,
          headquartersLocation: parsedData.headquartersLocation || currentValues.headquartersLocation,
          contactEmail: parsedData.contactEmail || currentValues.contactEmail,
          contactPhone: parsedData.contactPhone || currentValues.contactPhone,
          foundedDate: parsedData.foundedDate || currentValues.foundedDate,
        };
        
        form.reset(mergedData);

        toast({
          variant: 'success',
          title: 'Profile Autofilled',
          description: 'Your company profile has been updated with information from the PDF. Please review and save.',
        });
      } else {
         toast({
            variant: 'destructive',
            title: 'Analysis Inconclusive',
            description: 'The AI could not extract any information from the document.',
          });
      }

    } catch (e: any) {
      console.error('Company Profile Autofill Error:', e);
      toast({
        variant: 'destructive',
        title: 'An Unexpected Error Occurred',
        description: e instanceof Error ? e.message : 'Could not process the document.',
      });
    } finally {
      setIsParsing(false);
      if (autofillFileInputRef.current) {
        autofillFileInputRef.current.value = '';
      }
    }
  };

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to upload a file.',
      });
      return;
    }

    const path = `company-logos/${user.uid}/${Date.now()}-${file.name}`;
    const newUrl = await uploadFile(file, path);

    if (newUrl) {
      form.setValue('logoUrl', newUrl, { shouldValidate: true });
    }
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  const handleKycUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;
    
    const path = `kyc-documents/${user.uid}/${Date.now()}-${file.name}`;
    const newUrl = await uploadKycFile(file, path, { 
        acceptedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
        typeErrorMsg: 'Please upload a PDF or Image (JPG/PNG).'
    });

    if (newUrl) {
      const currentKycUrls = form.getValues('kycUrls') || [];
      form.setValue('kycUrls', [...currentKycUrls, newUrl], { shouldValidate: true });
      toast({
          variant: 'success',
          title: 'Document Uploaded',
          description: 'Your KYC document has been uploaded successfully.'
      });
    }

    if (kycFileInputRef.current) {
        kycFileInputRef.current.value = '';
    }
  };

  const removeKycUrl = (index: number) => {
      const current = form.getValues('kycUrls') || [];
      form.setValue('kycUrls', current.filter((_, i) => i !== index), { shouldValidate: true });
  };

  async function onSubmit(values: z.infer<typeof profileSchema>) {
    if (!user || !firestore) {
        toast({
            variant: 'destructive',
            title: 'Authentication Error',
            description: 'You must be logged in to update your profile.',
        });
        return;
    };

    const profileRef = doc(firestore, 'users', user.uid, 'companyProfile', user.uid);
    
    try {
        await setDoc(profileRef, { ...values, updatedAt: new Date().toISOString() }, { merge: true });
        toast({
            variant: 'success',
            title: 'Profile Updated',
            description: 'Your company profile has been saved successfully.',
        });
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Save Failed',
            description: error.message || 'Could not save your profile. Please try again.',
        });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Autofill with AI</CardTitle>
                <CardDescription>
                    Upload a company profile or "About Us" PDF and let AI fill out the form for you.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col gap-4 sm:flex-row">
                    <Input
                        type="file"
                        accept="application/pdf"
                        ref={autofillFileInputRef}
                        className="hidden"
                        onChange={handleAutofillFromCompanyProfile}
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
                              Autofill from PDF
                            </>
                        )}
                    </Button>
                    {isParsing && (
                        <div className="flex items-center text-sm text-muted-foreground">
                            <span>Analyzing your document... This may take a moment.</span>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Company Information</CardTitle>
            <CardDescription>Provide details about your company to attract the best talent.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            
            <FormField
              control={form.control}
              name="logoUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Logo</FormLabel>
                  <div className="flex items-center gap-4">
                    <Image
                      src={field.value || '/assets/building.png'}
                      alt={form.getValues('companyName') || 'Company logo'}
                      width={80}
                      height={80}
                      className="rounded-full h-20 w-20 object-cover border"
                    />
                    <div className="w-full space-y-2">
                      <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                          Upload Image
                      </Button>
                      <Input
                          type="file"
                          accept="image/*"
                          ref={fileInputRef}
                          className="hidden"
                          onChange={handleLogoUpload}
                          disabled={isUploading}
                      />
                      <FormControl>
                        <Input placeholder="Or paste a public URL to your logo" {...field} />
                      </FormControl>
                      {isUploading && <Progress value={progress} className="w-full" />}
                    </div>
                  </div>
                  <FormDescription>
                    Upload a logo or paste a public URL. The preview will update automatically.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="companyName"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Company Name</FormLabel>
                    <FormControl>
                        <Input placeholder="Safaricom PLC" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="industry"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Industry</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g. Telecommunications" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
             <FormField
                control={form.control}
                name="companySize"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Company Size</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Select company size" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            <SelectItem value="1-10 employees">1-10 employees</SelectItem>
                            <SelectItem value="11-50 employees">11-50 employees</SelectItem>
                            <SelectItem value="51-200 employees">51-200 employees</SelectItem>
                            <SelectItem value="201-500 employees">201-500 employees</SelectItem>
                            <SelectItem value="5001+ employees">5001+ employees</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
            />
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="websiteUrl"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Website URL</FormLabel>
                    <FormControl>
                        <Input placeholder="https://safaricom.co.ke" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                    control={form.control}
                    name="headquartersLocation"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Headquarters</FormLabel>
                        <FormControl>
                            <Input placeholder="e.g. Nairobi, Kenya" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
            <FormField
                control={form.control}
                name="foundedDate"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Founded Date</FormLabel>
                    <FormControl>
                        <Input type="date" {...field} value={field.value ?? ''} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Tell us about your company, what you do, and what makes it a great place to work." className="min-h-[120px]" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="missionStatement"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mission Statement (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="What is your company's core purpose?" className="min-h-[80px]" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="cultureDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Culture (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Describe the work environment and values at your company." className="min-h-[120px]" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Contact Information</CardTitle>
                <CardDescription>How can interested candidates or the InternLink team get in touch?</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <FormField
                    control={form.control}
                    name="contactEmail"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Public Contact Email</FormLabel>
                        <FormControl>
                            <Input placeholder="careers@safaricom.co.ke" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                    control={form.control}
                    name="contactPhone"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Public Contact Phone</FormLabel>
                        <FormControl>
                            <Input placeholder="+254 722 000 000" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle className="font-headline">KYC Verification</CardTitle>
                <CardDescription>
                    Upload business registration documents, KRA PIN, or identity documents for verification.
                    Documents must be in PDF or Image format.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex flex-col gap-4">
                    {!mounted ? (
                        <div className="flex justify-center p-4">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    ) : (
                        <>
                            <Input
                                type="file"
                                accept="application/pdf,image/*"
                                ref={kycFileInputRef}
                                className="hidden"
                                onChange={handleKycUpload}
                                disabled={isUploadingKyc}
                            />
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => kycFileInputRef.current?.click()}
                                disabled={isUploadingKyc}
                            >
                                {isUploadingKyc ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Uploading ({kycProgress}%)...
                                    </>
                                ) : (
                                    'Upload KYC Document'
                                )}
                            </Button>
                            
                            <div className="space-y-2">
                                {(form.watch('kycUrls') || []).map((url, index) => (
                                    <div key={index} className="flex items-center justify-between p-2 border rounded-md bg-muted/50">
                                        <div className="flex items-center gap-2 overflow-hidden">
                                             <span className="text-sm truncate max-w-[200px]">Document {index + 1}</span>
                                             <Button asChild variant="link" size="sm" className="h-auto p-0 text-xs">
                                                 <a href={url} target="_blank" rel="noopener noreferrer">View</a>
                                             </Button>
                                        </div>
                                        <Button type="button" variant="ghost" size="sm" onClick={() => removeKycUrl(index)} className="h-8 w-8 p-0 text-destructive">
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}
                                {(form.watch('kycUrls') || []).length === 0 && (
                                    <p className="text-sm text-muted-foreground italic text-center py-4 border rounded-md border-dashed">
                                        No documents uploaded yet.
                                    </p>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </CardContent>
        </Card>
      </form>
    </Form>
  );
});
CompanyProfileForm.displayName = 'CompanyProfileForm';
