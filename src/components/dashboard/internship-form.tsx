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
import { InternshipPosting } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { CalendarIcon, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { collection, doc, addDoc, updateDoc } from 'firebase/firestore';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Calendar } from '../ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  internshipType: z.string().optional(),
  description: z.string().min(1, "Description is required"),
  responsibilities: z.string().optional(),
  requirements: z.array(z.string()).min(1, "At least one requirement is needed"),
  skills: z.array(z.string()).optional(),
  location: z.string().min(1, "Location is required"),
  duration: z.string().min(1, "Duration is required"),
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
});


interface InternshipFormProps {
  internship?: InternshipPosting;
}

export function InternshipForm({ internship }: InternshipFormProps) {
  const { toast } = useToast();
  const router = useRouter();
  const { firestore, user } = useFirebase();
  const [requirementInput, setRequirementInput] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: internship ? {
        ...internship,
        skills: internship.skills || [],
    } : {
      title: '',
      internshipType: 'Full-time',
      description: '',
      responsibilities: '',
      requirements: [],
      skills: [],
      location: '',
      duration: '',
      isPaid: true,
      compensation: '',
      applicationDeadline: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString(),
    },
  });

  const requirements = form.watch('requirements');
  const skills = form.watch('skills');
  const isPaid = form.watch('isPaid');

  const handleAddRequirement = () => {
    if (requirementInput && !requirements.includes(requirementInput)) {
      form.setValue('requirements', [...requirements, requirementInput]);
      setRequirementInput('');
    }
  };

  const handleRemoveRequirement = (reqToRemove: string) => {
    form.setValue('requirements', requirements.filter(req => req !== reqToRemove));
  };

  const handleAddSkill = () => {
    if (skillInput && !skills?.includes(skillInput)) {
      form.setValue('skills', [...(skills || []), skillInput]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    form.setValue('skills', skills?.filter(req => req !== skillToRemove));
  };


  function onValidSubmit(values: z.infer<typeof formSchema>) {
    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to post an internship.',
      });
      return;
    }
    
    setIsSubmitting(true);

    const submissionPromise = internship
      ? updateDoc(doc(firestore, 'internship_postings', internship.id), {
          ...values,
          updatedAt: new Date().toISOString(),
        })
      : addDoc(collection(firestore, 'internship_postings'), {
          ...values,
          companyProfileId: user.uid,
          status: 'open' as const,
          postedDate: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
        });
    
    submissionPromise
      .then(() => {
        toast({
          title: internship ? 'Internship Updated' : 'Internship Posted',
          description: 'Your internship listing has been saved.',
        });
        router.push('/dashboard/internships');
        router.refresh();
      })
      .catch((error) => {
        console.error("Internship form submission error:", error);
        toast({
            variant: 'destructive',
            title: 'Submission Failed',
            description: error instanceof Error ? error.message : 'An unknown error occurred. Please try again.',
        });
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  }
  
  function onInvalidSubmit() {
    toast({
      variant: 'destructive',
      title: 'Invalid Form Data',
      description: 'Please review the form and fill out all required fields.',
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onValidSubmit, onInvalidSubmit)} className="space-y-8">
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
            name="internshipType"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Internship Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Select internship type" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        <SelectItem value="Full-time">Full-time</SelectItem>
                        <SelectItem value="Part-time">Part-time</SelectItem>
                        <SelectItem value="Contract">Contract</SelectItem>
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
              <FormLabel>Responsibilities (Optional)</FormLabel>
              <FormControl>
                <Textarea placeholder="List the key duties and tasks for this role. One per line." className="min-h-[150px]" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormItem>
          <FormLabel>Requirements</FormLabel>
          <div className="flex gap-2">
            <Input 
              value={requirementInput}
              onChange={(e) => setRequirementInput(e.target.value)}
              placeholder="e.g. Experience with React" 
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddRequirement())}
            />
            <Button type="button" onClick={handleAddRequirement}>Add</Button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {requirements.map((req) => (
                <div key={req} className="flex items-center gap-1 bg-secondary text-secondary-foreground rounded-full px-3 py-1 text-sm">
                    {req}
                    <button type="button" onClick={() => handleRemoveRequirement(req)} className="rounded-full hover:bg-muted-foreground/20 p-0.5">
                        <X className="h-3 w-3" />
                    </button>
                </div>
            ))}
          </div>
          <FormMessage>{form.formState.errors.requirements?.message}</FormMessage>
        </FormItem>
        <FormItem>
          <FormLabel>Skills</FormLabel>
          <FormDescription>
            Add key skills needed for this role.
          </FormDescription>
          <div className="flex gap-2">
            <Input 
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              placeholder="e.g. JavaScript, Figma" 
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
            />
            <Button type="button" onClick={handleAddSkill}>Add</Button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {skills?.map((skill) => (
                <div key={skill} className="flex items-center gap-1 bg-secondary text-secondary-foreground rounded-full px-3 py-1 text-sm">
                    {skill}
                    <button type="button" onClick={() => handleRemoveSkill(skill)} className="rounded-full hover:bg-muted-foreground/20 p-0.5">
                        <X className="h-3 w-3" />
                    </button>
                </div>
            ))}
          </div>
          <FormMessage>{form.formState.errors.skills?.message}</FormMessage>
        </FormItem>

        <div className="grid md:grid-cols-3 gap-8">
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
              name="duration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Duration</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. 3 months, 10 weeks" {...field} />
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
  );
}
