'use server';

import { smartMatchInternshipForStudent } from '@/ai/flows/smart-match-internship-for-student';
import { companyProfiles, internships, studentProfiles } from './data';
import { getSession } from './auth';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';

const getSmartMatchScoreState = z.object({
  internshipId: z.string(),
});

export async function getSmartMatchScore(
  prevState: any,
  formData: FormData,
): Promise<{
  score: number | null;
  reasoning: string | null;
  error: string | null;
}> {
  try {
    const session = await getSession();
    if (!session || session.user.role !== 'student') {
      return { score: null, reasoning: null, error: 'You must be logged in as a student.' };
    }

    const { internshipId } = getSmartMatchScoreState.parse({
      internshipId: formData.get('internshipId'),
    });

    const studentProfile = studentProfiles.find((p) => p.userId === session.user.id);
    if (!studentProfile) {
      return { score: null, reasoning: null, error: 'Student profile not found.' };
    }
    
    const internship = internships.find((i) => i.id === internshipId);
    if (!internship) {
      return { score: null, reasoning: null, error: 'Internship not found.' };
    }
    
    const companyProfile = companyProfiles.find((c) => c.userId === internship.companyId);
    if (!companyProfile) {
      return { score: null, reasoning: null, error: 'Company not found.' };
    }

    const result = await smartMatchInternshipForStudent({
      studentSkills: studentProfile.skills,
      studentEducation: studentProfile.education.map(e => `${e.degree} in ${e.fieldOfStudy} from ${e.institution}`),
      studentExperience: studentProfile.experience.map(e => `${e.title} at ${e.company}: ${e.description}`),
      internshipRequirements: internship.requirements,
      internshipDescription: internship.description,
      companyDescription: companyProfile.description,
    });
    
    revalidatePath(`/dashboard/internships/${internshipId}`);

    return {
      score: result.matchScore,
      reasoning: result.matchReasoning,
      error: null,
    };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unexpected error occurred.';
    return { score: null, reasoning: null, error: errorMessage };
  }
}
