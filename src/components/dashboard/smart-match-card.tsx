'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { getSmartMatchScore } from '@/lib/actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BrainCircuit, Loader2 } from 'lucide-react';
import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

const initialState = {
  score: null,
  reasoning: null,
  error: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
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
                {`${score}`}
            </text>
        </svg>
    );
};


export function SmartMatchCard({ internshipId }: { internshipId: string }) {
  const [state, formAction] = useFormState(getSmartMatchScore, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state.error) {
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: state.error,
      });
    }
  }, [state.error, toast]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-center">AI Smart Match</CardTitle>
        <CardDescription className="text-center">
          See how your profile aligns with this opportunity.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {state.score === null && (
          <form action={formAction}>
            <input type="hidden" name="internshipId" value={internshipId} />
            <SubmitButton />
          </form>
        )}
        
        {state.score !== null && state.reasoning && (
          <div className="space-y-4 text-center">
            <div className="flex justify-center">
                <CircularProgressBar score={state.score} />
            </div>
            <div>
              <h3 className="font-bold">Match Reasoning</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{state.reasoning}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
