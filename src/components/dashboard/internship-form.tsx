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
import { X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFirebase, addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  requirements: z.array(z.string()).min(1, "At least one requirement is needed"),
  location: z.string().min(1, "Location is required"),
  duration: z.string().min(1, "Duration is required"),
  isPaid: z.boolean().default(false),
});

interface InternshipFormProps {
  internship?: InternshipPosting;
}

export function InternshipForm({ internship }: InternshipFormProps) {
  const { toast } = useToast();
  const router = useRouter();
  const { firestore, user } = useFirebase();
  const [requirementInput, setRequirementInput] = useState('');

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: internship ? {
        title: internship.title,
        description: internship.description,
        requirements: internship.requirements,
        location: internship.location,
        duration: internship.duration,
        isPaid: internship.isPaid,
    } : {
      title: '',
      description: '',
      requirements: [],
      location: '',
      duration: '',
      isPaid: true,
    },
  });

  const requirements = form.watch('requirements');

  const handleAddRequirement = () => {
    if (requirementInput && !requirements.includes(requirementInput)) {
      form.setValue('requirements', [...requirements, requirementInput]);
      setRequirementInput('');
    }
  };

  const handleRemoveRequirement = (reqToRemove: string) => {
    form.setValue('requirements', requirements.filter(req => req !== reqToRemove));
  };

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || !firestore) return;

    const payload = {
        ...values,
        companyProfileId: user.uid,
        postedDate: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'open' as const,
        applicationDeadline: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString(), // 30 days from now
    };

    if (internship) {
        const internshipRef = doc(firestore, 'internship_postings', internship.id);
        updateDocumentNonBlocking(internshipRef, { ...payload, postedDate: internship.postedDate });
    } else {
        const internshipsCollection = collection(firestore, 'internship_postings');
        addDocumentNonBlocking(internshipsCollection, { ...payload, createdAt: new Date().toISOString() });
    }

    toast({
      title: internship ? 'Internship Updated' : 'Internship Posted',
      description: 'Your internship listing is now live.',
    });
    router.push('/dashboard/internships');
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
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
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Describe the role and responsibilities" className="min-h-[150px]" {...field} />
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

        <Button type="submit" size="lg" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Saving...' : (internship ? 'Save Changes' : 'Post Internship')}
        </Button>
      </form>
    </Form>
  );
}
