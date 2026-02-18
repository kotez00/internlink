'use client';

import { useState, useEffect } from 'react';
import { smartMatchInternshipForStudent } from '@/ai/flows/smart-match-internship-for-student';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BrainCircuit, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { doc, collection, query, where } from 'firebase/firestore';
import { InternshipPosting, StudentProfile, CompanyProfile } from '@/lib/types';


function SubmitButton({ pending }: { pending: boolean }) {
  return (
    <Button className="w-full" type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Analyzing...
        </>
      ) : (
        <>
          <BrainCircuit className="mr-2 h-4 w-4" />
          Check Your Match
        </>
      )}
    </Button>
  );
}

const CircularProgressBar = ({ score }: { score: number }) => {
    const sqSize = 100;
    const strokeWidth = 10;
    const radius = (sqSize - strokeWidth) / 2;
    const viewBox = `0 0 ${sqSize} ${sqSize}`;
    const dashArray = radius * Math.PI * 2;
    const dashOffset = dashArray - (dashArray * score) / 100;

    let colorClass = "text-destructive";
    if (score >= 75) {
        colorClass = "text-green-500";
    } else if (score >= 50) {
        colorClass = "text-yellow-500";
    }

    return (
        <svg width={sqSize} height={sqSize} viewBox={viewBox}>
            <circle
                className="text-muted"
                cx={sqSize / 2}
                cy={sqSize / 2}
                r={radius}
                strokeWidth={`${strokeWidth}px`}
                fill="none"
                stroke="currentColor"
            />
            <circle
                className={`transition-all duration-700 ease-in-out ${colorClass}`}
                cx={sqSize / 2}
                cy={sqSize / 2}
                r={radius}
                strokeWidth={`${strokeWidth}px`}
                transform={`rotate(-90 ${sqSize / 2} ${sqSize / 2})`}
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                style={{
                    strokeDasharray: dashArray,
                    strokeDashoffset: dashOffset,
                }}
            />
            <text
                className={`text-2xl font-bold ${colorClass}`}
                x="50%"
                y="50%"
                dy=".3em"
                textAnchor="middle"
                fill="currentColor"
            >
                {`${Math.round(score)}`}
            </text>
        </svg>
    );
};


export function SmartMatchCard({ internshipId }: { internshipId: string }) {
  const [score, setScore] = useState<number | null>(null);
  const [reasoning, setReasoning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const { toast } = useToast();
  const { firestore, user } = useFirebase();

  const studentProfileRef = useMemoFirebase(() => 
    user ? doc(firestore, 'users', user.uid, 'studentProfile', user.uid) : null, 
    [firestore, user]
  );
  const { data: studentProfile } = useDoc<StudentProfile>(studentProfileRef);
  
  const internshipRef = useMemoFirebase(() => 
    doc(firestore, 'internship_postings', internshipId), 
    [firestore, internshipId]
  );
  const { data: internship } = useDoc<InternshipPosting>(internshipRef);

  const companyProfileRef = useMemoFirebase(() => 
    internship ? doc(firestore, 'users', internship.companyProfileId, 'companyProfile', internship.companyProfileId) : null, 
    [firestore, internship]
  );
  const { data: companyProfile } = useDoc<CompanyProfile>(companyProfileRef);

  useEffect(() => {
    if (error) {
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: error,
      });
    }
  }, [error, toast]);

  const handleAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAnalyzing(true);
    setError(null);

    if (!studentProfile || !internship || !companyProfile) {
        setError("Could not retrieve all necessary data for analysis.");
        setIsAnalyzing(false);
        return;
    }

    try {
        const result = await smartMatchInternshipForStudent({
            studentSkills: studentProfile.skills || [],
            studentEducation: studentProfile.education?.map(e => `${e.degree} in ${e.fieldOfStudy} from ${e.institutionName}`) || [],
            studentExperience: studentProfile.experience?.map(e => `${e.title} at ${e.companyName}: ${e.description}`) || [],
            internshipRequirements: internship.requirements,
            internshipDescription: internship.description,
            companyDescription: companyProfile.description,
        });

        setScore(result.matchScore);
        setReasoning(result.matchReasoning);

    } catch (e: any) {
        console.error(e);
        const errorMessage = e instanceof Error ? e.message : 'An unexpected error occurred.';
        setError(errorMessage);
    } finally {
        setIsAnalyzing(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-center">AI Smart Match</CardTitle>
        <CardDescription className="text-center">
          See how your profile aligns with this opportunity.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {score === null && (
          <form onSubmit={handleAnalysis}>
            <SubmitButton pending={isAnalyzing} />
          </form>
        )}
        
        {score !== null && reasoning && (
          <div className="space-y-4 text-center">
            <div className="flex justify-center">
                <CircularProgressBar score={score} />
            </div>
            <div>
              <h3 className="font-bold">Match Reasoning</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{reasoning}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
