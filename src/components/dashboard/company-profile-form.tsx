'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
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
import { useFirebase } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

const profileSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  industry: z.string().min(1, "Industry is required"),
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
  const { firestore, user } = useFirebase();
  const router = useRouter();
  
  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      companyName: profile.companyName || '',
      industry: profile.industry || '',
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

  async function onSubmit(values: z.infer<typeof profileSchema>) {
    if (!user) return;
    const profileRef = doc(firestore, 'users', user.uid, 'companyProfile', user.uid);
    
    try {
      await setDoc(profileRef, { ...values, updatedAt: new Date().toISOString() }, { merge: true });
      
      toast({
        title: 'Profile Updated',
        description: 'Your company profile has been saved successfully.',
      });

      router.push('/dashboard');

    } catch (error) {
        console.error("Error updating profile:", error);
        toast({
            variant: 'destructive',
            title: 'Update Failed',
            description: 'There was a problem saving your profile. Please try again.',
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
                name="logoUrl"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Logo URL</FormLabel>
                    <FormControl>
                        <Input placeholder="https://innovatecorp.com/logo.png" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            </div>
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
