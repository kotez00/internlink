'use client';

import React, { useImperativeHandle, forwardRef, useEffect } from 'react';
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
                        <Input placeholder="Innovate Corp." {...field} />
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
                        <Input placeholder="e.g. Technology" {...field} />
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
                        <Input placeholder="https://innovatecorp.com" {...field} />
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
                            <Input placeholder="e.g. San Francisco, CA" {...field} />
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
                            <Input placeholder="hiring@innovatecorp.com" {...field} />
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
                            <Input placeholder="(123) 456-7890" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </CardContent>
        </Card>
      </form>
    </Form>
  );
});
CompanyProfileForm.displayName = 'CompanyProfileForm';
