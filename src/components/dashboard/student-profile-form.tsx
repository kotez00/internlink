'use client';

import { useForm, useFieldArray } from 'react-hook-form';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { StudentProfile } from '@/lib/types';
import { PlusCircle, Trash2, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

const profileSchema = z.object({
  education: z.array(z.object({
    institution: z.string().min(1, "Required"),
    degree: z.string().min(1, "Required"),
    fieldOfStudy: z.string().min(1, "Required"),
    graduationYear: z.coerce.number().min(1900).max(2100),
  })),
  skills: z.array(z.string()),
  experience: z.array(z.object({
    title: z.string().min(1, "Required"),
    company: z.string().min(1, "Required"),
    duration: z.string().min(1, "Required"),
    description: z.string().min(1, "Required"),
  })),
});

export function StudentProfileForm({ profile }: { profile: StudentProfile }) {
  const { toast } = useToast();
  const [skillInput, setSkillInput] = useState('');
  
  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: profile,
  });

  const { fields: educationFields, append: appendEducation, remove: removeEducation } = useFieldArray({
    control: form.control,
    name: "education",
  });

  const { fields: experienceFields, append: appendExperience, remove: removeExperience } = useFieldArray({
    control: form.control,
    name: "experience",
  });
  
  const skills = form.watch('skills');

  const handleAddSkill = () => {
    if (skillInput && !skills.includes(skillInput)) {
      form.setValue('skills', [...skills, skillInput]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    form.setValue('skills', skills.filter(skill => skill !== skillToRemove));
  };


  function onSubmit(values: z.infer<typeof profileSchema>) {
    console.log(values);
    toast({
      title: 'Profile Updated',
      description: 'Your profile has been saved successfully.',
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Education</CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="multiple" className="w-full">
              {educationFields.map((field, index) => (
                <AccordionItem value={`item-${index}`} key={field.id}>
                  <AccordionTrigger>{form.watch(`education.${index}.institution`) || 'New Entry'}</AccordionTrigger>
                  <AccordionContent className="space-y-4">
                    <FormField control={form.control} name={`education.${index}.institution`} render={({ field }) => (
                      <FormItem><FormLabel>Institution</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name={`education.${index}.degree`} render={({ field }) => (
                        <FormItem><FormLabel>Degree</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={form.control} name={`education.${index}.fieldOfStudy`} render={({ field }) => (
                        <FormItem><FormLabel>Field of Study</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                    </div>
                    <FormField control={form.control} name={`education.${index}.graduationYear`} render={({ field }) => (
                      <FormItem><FormLabel>Graduation Year</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <Button type="button" variant="destructive" size="sm" onClick={() => removeEducation(index)}>
                      <Trash2 className="mr-2 h-4 w-4" /> Remove
                    </Button>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
            <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => appendEducation({ institution: '', degree: '', fieldOfStudy: '', graduationYear: new Date().getFullYear() })}>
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
                  <AccordionContent className="space-y-4">
                    <FormField control={form.control} name={`experience.${index}.title`} render={({ field }) => (
                      <FormItem><FormLabel>Job Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                     <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name={`experience.${index}.company`} render={({ field }) => (
                        <FormItem><FormLabel>Company</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={form.control} name={`experience.${index}.duration`} render={({ field }) => (
                        <FormItem><FormLabel>Duration</FormLabel><FormControl><Input placeholder="e.g. Summer 2023" {...field} /></FormControl><FormMessage /></FormItem>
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
            <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => appendExperience({ title: '', company: '', duration: '', description: '' })}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Experience
            </Button>
          </CardContent>
        </Card>
        
        <Button type="submit">Save Changes</Button>
      </form>
    </Form>
  );
}
