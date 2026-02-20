'use client';

import { CheckCircle, FileText, UserCheck, Trophy, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { InternshipApplication } from '@/lib/types';

type Status = InternshipApplication['status'];

const statusOrder: Status[] = ['submitted', 'reviewed', 'shortlisted', 'accepted'];

const statusDetails: Record<Status, { label: string; icon: React.ReactNode }> = {
    submitted: { label: 'Submitted', icon: <FileText className="h-5 w-5" /> },
    reviewed: { label: 'Reviewed', icon: <UserCheck className="h-5 w-5" /> },
    shortlisted: { label: 'Shortlisted', icon: <Trophy className="h-5 w-5" /> },
    accepted: { label: 'Accepted', icon: <CheckCircle className="h-5 w-5" /> },
    rejected: { label: 'Rejected', icon: <XCircle className="h-5 w-5 text-destructive" /> },
};

interface ApplicationStatusTrackerProps {
    status: Status;
}

export function ApplicationStatusTracker({ status }: ApplicationStatusTrackerProps) {
    const currentStatusIndex = statusOrder.indexOf(status);
    const isRejected = status === 'rejected';
    const isAccepted = status === 'accepted';

    const renderStep = (stepStatus: Status, index: number) => {
        const detail = statusDetails[stepStatus];
        let state: 'completed' | 'current' | 'upcoming' = 'upcoming';
        
        if (isAccepted || currentStatusIndex > index) {
            state = 'completed';
        } else if (currentStatusIndex === index) {
            state = 'current';
        }

        const isFinalAcceptedStep = isAccepted && stepStatus === 'accepted';

        return (
            <div key={stepStatus} className="relative flex-1 flex flex-col items-center text-center">
                <div className="relative z-10">
                    <div className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-300",
                        state === 'completed' && "bg-primary border-primary text-primary-foreground",
                        state === 'current' && "bg-primary/20 border-primary text-primary animate-pulse",
                        state === 'upcoming' && "bg-muted border-border text-muted-foreground",
                        isFinalAcceptedStep && "bg-green-500 border-green-500 text-white"
                    )}>
                        {state === 'completed' ? <CheckCircle className="h-5 w-5" /> : detail.icon}
                    </div>
                </div>
                <p className={cn(
                    "text-xs mt-2 font-medium w-20",
                    state === 'current' ? "text-primary" : "text-muted-foreground",
                    (state === 'completed' && !isFinalAcceptedStep) && "text-foreground",
                    isFinalAcceptedStep && "text-green-600 dark:text-green-400"
                )}>
                    {detail.label}
                </p>
                {/* Connector Line */}
                {index < statusOrder.length - 1 && (
                     <div className={cn(
                        "absolute top-5 left-1/2 w-full h-0.5 transition-colors duration-300",
                        (index < currentStatusIndex || isAccepted) ? 'bg-primary' : 'bg-border'
                     )} />
                )}
            </div>
        );
    };

    if (isRejected) {
        return (
            <div>
                <h4 className="text-sm font-semibold mb-4 text-center">Application Progress</h4>
                <div className="flex justify-center items-center gap-4 p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                    {statusDetails.rejected.icon}
                    <div className='text-left'>
                        <h4 className="font-semibold text-destructive">Not Successful</h4>
                        <p className="text-sm text-destructive/80">The company has decided not to move forward at this time.</p>
                    </div>
                </div>
            </div>
        );
    }
    
    return (
        <div>
            <h4 className="text-sm font-semibold mb-4 text-center">Application Progress</h4>
            <div className="flex justify-between items-start">
                {statusOrder.map((step, index) => renderStep(step, index))}
            </div>
        </div>
    );
}
