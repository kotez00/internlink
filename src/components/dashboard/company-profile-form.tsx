'use client';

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
import { useFirestore, useUser, setDocumentNonBlocking, useStorage } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useState, useRef } from 'react';
import { ref as storageRef, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { UploadCloud, Loader2 } from 'lucide-react';
import { Progress } from '../ui/progress';

const profileSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  industry: z.string().min(1, "Industry is required"),
  companySize: z.string().optional(),
  description: z.string().min(1, "Description is required"),
  missionStatement: z.string().optional(),
  cultureDescription: z.string().optional(),
  websiteUrl: z.string().url("Must be a valid URL").optional().or(z.literal('')),
  logoUrl: z.string().url().optional().or(z.literal('')),
  headquartersLocation: z.string().optional(),
  contactEmail: z.string().email().optional().or(z.literal('')),
  contactPhone: z.string().optional(),
  foundedDate: z.string().optional(),
});

export function CompanyProfileForm({ profile }: { profile: CompanyProfile }) {
  const { toast } = useToast();
  const { firestore } = useFirestore();
  const { user } = useUser();
  const storage = useStorage();
  
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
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

  const logoUrl = form.watch('logoUrl');

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    setIsUploading(true);
    setUploadProgress(0);

    const logoStorageRef = storageRef(storage, `company-logos/${user.uid}/${file.name}`);
    const uploadTask = uploadBytesResumable(logoStorageRef, file);

    uploadTask.on('state_changed', 
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setUploadProgress(progress);
      }, 
      (error) => {
        setIsUploading(false);
        toast({
          variant: 'destructive',
          title: 'Upload Failed',
          description: error.message,
        });
      }, 
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
          form.setValue('logoUrl', downloadURL, { shouldValidate: true });
          setIsUploading(false);
          toast({
            title: 'Logo Uploaded',
            description: 'Your new company logo has been uploaded. Remember to save your profile changes.',
          });
        });
      }
    );
  };


  function onSubmit(values: z.infer<typeof profileSchema>) {
    if (!user) return;
    const profileRef = doc(firestore, 'users', user.uid, 'companyProfile', user.uid);
    
    setDocumentNonBlocking(profileRef, { ...values, updatedAt: new Date().toISOString() }, { merge: true });
    
    toast({
      title: 'Profile Updated',
      description: 'Your company profile has been saved successfully.',
    });
  }

  const getInitials = (name: string) => name?.split(' ').map(n => n[0]).join('').toUpperCase() || '';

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
                            <Avatar className="h-20 w-20">
                                <AvatarImage src={logoUrl} alt={form.getValues('companyName')} />
                                <AvatarFallback className="text-2xl">{getInitials(form.getValues('companyName'))}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 space-y-2">
                                <Input
                                    type="file"
                                    accept="image/png, image/jpeg, image/gif"
                                    ref={fileInputRef}
                                    className="hidden"
                                    onChange={handleLogoUpload}
                                    disabled={isUploading}
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={isUploading}
                                >
                                    {isUploading ? (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    ) : (
                                        <UploadCloud className="mr-2 h-4 w-4" />
                                    )}
                                    Upload Logo
                                </Button>
                                {isUploading && <Progress value={uploadProgress} className="w-full" />}
                                <FormDescription>
                                    Recommended: a square image, under 2MB.
                                </FormDescription>
                            </div>
                        </div>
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
                            <SelectItem value="501-1000 employees">501-1000 employees</SelectItem>
                            <SelectItem value="1001-5000 employees">1001-5000 employees</SelectItem>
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
        
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? 'Saving...' : 'Save Changes'}
        </Button>
      </form>
    </Form>
  );
}
