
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
import { Switch } from '@/components/ui/switch';
import { CompanyProfile, InternshipPosting } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useState, useRef, useMemo } from 'react';
import { CalendarIcon, UploadCloud, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFirestore, useUser, useDoc, errorEmitter, FirestorePermissionError } from '@/firebase';
import { collection, doc, addDoc, updateDoc } from 'firebase/firestore';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Calendar } from '../ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { parseInternshipPdf } from '@/ai/flows/parse-internship-pdf-flow';

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  employmentType: z.string().min(1, "Employment type is required"),
  description: z.string().min(1, "Description is required"),
  responsibilities: z.string().min(1, "At least one responsibility is required."),
  requirements: z.string().min(1, "At least one requirement is needed."),
  requiredSkills: z.string().min(1, "At least one skill is required."),
  location: z.string().min(1, "Location is required"),
  startDate: z.string().min(1, "Start date is required."),
  endDate: z.string().min(1, "End date is required."),
  isPaid: z.boolean().default(false),
  compensation: z.string().optional(),
  applicationDeadline: z.string().min(1, "Application deadline is required"),
}).superRefine((data, ctx) => {
  if (data.isPaid && (!data.compensation || data.compensation.trim() === '')) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['compensation'],
      message: 'Compensation details are required for paid internships (e.g., $20/hr, range).',
    });
  }
   if (new Date(data.startDate) >= new Date(data.endDate)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['endDate'],
      message: 'End date must be after the start date.',
    });
  }
});


interface InternshipFormProps {
  internship?: InternshipPosting;
}

export function InternshipForm({ internship }: InternshipFormProps) {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const companyProfileRef = useMemo(() => (user && firestore ? doc(firestore, 'users', user.uid, 'companyProfile', user.uid) : null), [user, firestore]);
  const { data: companyProfile, isLoading: isProfileLoading } = useDoc<CompanyProfile>(companyProfileRef);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: internship ? {
        ...internship,
        requirements: Array.isArray(internship.requirements) ? internship.requirements.join('\n') : (internship.requirements || ''),
        responsibilities: Array.isArray(internship.responsibilities) ? internship.responsibilities.join('\n') : (internship.responsibilities || ''),
        requiredSkills: Array.isArray(internship.requiredSkills) ? internship.requiredSkills.join(', ') : (internship.requiredSkills || ''),
        employmentType: internship.employmentType || 'Internship',
    } : {
      title: '',
      employmentType: 'Internship',
      description: '',
      responsibilities: '',
      requirements: '',
      requiredSkills: '',
      location: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(new Date().setMonth(new Date().getMonth() + 3)).toISOString().split('T')[0],
      isPaid: true,
      compensation: '',
      applicationDeadline: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString(),
    },
  });

  const isPaid = form.watch('isPaid');

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsParsing(true);

    try {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async () => {
            const pdfDataUri = reader.result as string;
            
            const parsedData = await parseInternshipPdf({ pdfDataUri });

            form.reset({
                ...form.getValues(),
                ...parsedData,
                requirements: Array.isArray(parsedData.requirements) ? parsedData.requirements.join('\n') : (parsedData.requirements || ''),
                requiredSkills: Array.isArray(parsedData.requiredSkills) ? parsedData.requiredSkills.join(', ') : (parsedData.requiredSkills || ''),
                responsibilities: Array.isArray(parsedData.responsibilities) ? parsedData.responsibilities.join('\n') : (parsedData.responsibilities || ''),
                applicationDeadline: parsedData.applicationDeadline ? new Date(parsedData.applicationDeadline).toISOString() : form.getValues('applicationDeadline'),
            });
            
            toast({
                title: 'Form Autofilled',
                description: 'The form has been populated with data from your PDF. Please review and complete it.',
            });
        };
        reader.onerror = (error) => {
            console.error("FileReader error:", error);
            toast({
                variant: 'destructive',
                title: 'File Read Failed',
                description: 'Could not read the selected PDF file.',
            });
        };

    } catch (e: any) {
        console.error("PDF parsing error:", e);
        toast({
            variant: 'destructive',
            title: 'AI Parsing Failed',
            description: e.message || 'The AI could not process the document. Please fill out the form manually.',
        });
    } finally {
        setIsParsing(false);
        if (event.target) {
            event.target.value = '';
        }
    }
  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || !firestore || !companyProfile) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to post an internship.',
      });
      return;
    }
    
    setIsSubmitting(true);
    
    const processedPayload = {
      ...values,
      requirements: values.requirements.split('\n').filter(req => req.trim() !== ''),
      responsibilities: values.responsibilities.split('\n').filter(res => res.trim() !== ''),
      requiredSkills: values.requiredSkills.split(',').map(skill => skill.trim()).filter(skill => skill !== ''),
      companyName: companyProfile.companyName,
      companyLogoUrl: companyProfile.logoUrl || '',
      companyIndustry: companyProfile.industry || '',
      companyDescription: companyProfile.description || '',
      companyWebsiteUrl: companyProfile.websiteUrl || '',
    };

    try {
        if (internship) {
            const docRef = doc(firestore, 'internship_postings', internship.id);
            await updateDoc(docRef, {
              ...processedPayload,
              updatedAt: new Date().toISOString(),
            });
        } else {
            const colRef = collection(firestore, 'internship_postings');
            await addDoc(colRef, {
              ...processedPayload,
              companyProfileId: user.uid,
              status: 'open' as const,
              postedDate: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              createdAt: new Date().toISOString(),
            });
        }

        toast({
          title: internship ? 'Internship Updated' : 'Internship Posted',
          description: 'Your internship listing has been saved.',
        });
        router.push('/dashboard/internships');

    } catch (error: any) {
        console.error("Internship form submission error:", error);

        let path: string, operation: 'create' | 'update', requestResourceData: any;
        if (internship) {
            path = `internship_postings/${internship.id}`;
            operation = 'update';
            requestResourceData = { ...processedPayload };
        } else {
            path = 'internship_postings';
            operation = 'create';
            requestResourceData = { ...processedPayload, companyProfileId: user.uid };
        }

        errorEmitter.emit(
            'permission-error',
            new FirestorePermissionError({ path, operation, requestResourceData })
        );

        toast({
            variant: 'destructive',
            title: 'Submission Failed',
            description: error.message || 'An unknown error occurred. Please check permissions and try again.',
        });
    } finally {
        setIsSubmitting(false);
    }
  }
  
  function onInvalidSubmit(errors: any) {
    toast({
      variant: 'destructive',
      title: 'Invalid Form Data',
      description: 'Please review the form and fill out all required fields.',
    });
  }

  if (isProfileLoading) {
      return (
          <div className="flex h-48 items-center justify-center">
              <Loader2 className="mr-2 h-6 w-6 animate-spin" />
              <span>Loading form...</span>
          </div>
      );
  }


  return (
    <div className="space-y-8">
      <Card>
          <CardHeader>
              <CardTitle className="font-headline">Autofill with AI</CardTitle>
              <CardDescription>
                  Have an internship description as a PDF? Upload it and let AI fill out the form for you.
              </CardDescription>
          </CardHeader>
          <CardContent>
              <div className="flex flex-col gap-4 sm:flex-row">
                  <Input
                      type="file"
                      accept="application/pdf"
                      ref={fileInputRef}
                      className="hidden"
                      onChange={handleFileChange}
                      disabled={isParsing}
                  />
                  <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isParsing}
                      className="w-full sm:w-auto"
                  >
                      <UploadCloud className="mr-2 h-4 w-4" />
                      Upload PDF
                  </Button>
                  {isParsing && (
                      <div className="flex items-center text-sm text-muted-foreground">
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          <span>Analyzing your document... This may take a moment.</span>
                      </div>
                  )}
              </div>
          </CardContent>
      </Card>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit, onInvalidSubmit)} className="space-y-8">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Internship Title</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Frontend Developer Intern" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
              control={form.control}
              name="employmentType"
              render={({ field }) => (
                  <FormItem>
                  <FormLabel>Employment Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                      <FormControl>
                      <SelectTrigger>
                          <SelectValue placeholder="Select employment type" />
                      </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                          <SelectItem value="Internship">Internship</SelectItem>
                          <SelectItem value="Full-time">Full-time</SelectItem>
                          <SelectItem value="Part-time">Part-time</SelectItem>
                          <SelectItem value="Contract">Contract</SelectItem>
                          <SelectItem value="Remote">Remote</SelectItem>
                          <SelectItem value="Hybrid">Hybrid</SelectItem>
                      </SelectContent>
                  </Select>
                  <FormMessage />
                  </FormItem>
              )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea placeholder="Describe the role and the ideal candidate." className="min-h-[150px]" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="responsibilities"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Responsibilities</FormLabel>
                <FormControl>
                  <Textarea placeholder="List the key duties and tasks for this role. One per line." className="min-h-[150px]" {...field} />
                </FormControl>
                <FormDescription>Enter each responsibility on a new line.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="requirements"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Requirements</FormLabel>
                <FormControl>
                  <Textarea placeholder="List the key requirements for this role, one per line." className="min-h-[150px]" {...field} />
                </FormControl>
                <FormDescription>Enter each requirement on a new line.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="requiredSkills"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Required Skills</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. JavaScript, Figma, Project Management" {...field} />
                </FormControl>
                <FormDescription>Enter skills separated by commas.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid md:grid-cols-2 gap-8">
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Remote, New York, NY" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="applicationDeadline"
                render={({ field }) => (
                  <FormItem className="flex flex-col pt-2">
                    <FormLabel>Application Deadline</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(new Date(field.value), "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value ? new Date(field.value) : undefined}
                          onSelect={(date) => field.onChange(date?.toISOString())}
                          disabled={(date) =>
                            date < new Date(new Date().setHours(0,0,0,0))
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
          </div>

          <div className="grid md:grid-cols-2 gap-8">
             <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Date</FormLabel>
                     <FormControl>
                        <Input type="date" {...field} value={field.value ?? ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Date</FormLabel>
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
            name="isPaid"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Paid Internship</FormLabel>
                  <FormDescription>
                    Is this a paid position?
                  </FormDescription>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          
          {isPaid && (
              <FormField
                  control={form.control}
                  name="compensation"
                  render={({ field }) => (
                  <FormItem>
                      <FormLabel>Compensation Details</FormLabel>
                      <FormControl>
                      <Input placeholder="e.g. $20/hour, $3000-$4000/month stipend" {...field} />
                      </FormControl>
                      <FormDescription>
                      Provide details about the payment or range for this internship.
                      </FormDescription>
                      <FormMessage />
                  </FormItem>
                  )}
              />
          )}


          <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : (internship ? 'Save Changes' : 'Post Internship')}
          </Button>
        </form>
      </Form>
    </div>
  );
}
