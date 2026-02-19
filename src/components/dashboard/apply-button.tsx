'use client';

import React, { useState, useMemo } from 'react';
import { useUser, useCollection, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { InternshipApplication } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

interface ApplyButtonProps {
    internshipId: string;
    companyProfileId: string;
    internshipTitle: string;
}

export function ApplyButton({ internshipId, companyProfileId, internshipTitle }: ApplyButtonProps) {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const [isApplying, setIsApplying] = useState(false);

    const applicationsCollectionRef = useMemo(() => collection(firestore, 'internship_applications'), [firestore]);
    
    const existingApplicationQuery = useMemo(() => {
        if (!user || !internshipId) return null;
        return query(
            applicationsCollectionRef,
            where('_authorizedUsers', 'array-contains', user.uid),
            where('internshipPostingId', '==', internshipId)
        );
    }, [applicationsCollectionRef, user, internshipId]);

    const { data: existingApplications, isLoading: isLoadingApplications, error: applicationsError } = useCollection<InternshipApplication>(existingApplicationQuery);
    
    if (applicationsError) {
        throw applicationsError;
    }

    const hasApplied = existingApplications && existingApplications.length > 0;

    const handleApply = () => {
        if (!user || !companyProfileId) return;
        setIsApplying(true);

        const applicationPayload = {
            studentUserId: user.uid,
            internshipPostingId: internshipId,
            companyUserId: companyProfileId,
            applicationDate: new Date().toISOString(),
            status: 'submitted' as const,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            _authorizedUsers: [user.uid, companyProfileId],
        };
        
        addDocumentNonBlocking(collection(firestore, 'internship_applications'), applicationPayload)
            .then(() => {
                toast({
                    title: 'Application Sent!',
                    description: `Your application for ${internshipTitle} has been submitted.`,
                });
            })
            .catch((error: any) => {
                toast({
                    variant: 'destructive',
                    title: 'Application Failed',
                    description: error.message || 'There was an error submitting your application. Please try again.',
                });
            })
            .finally(() => {
                setIsApplying(false);
            });
    };

    const isLoading = isUserLoading || isLoadingApplications;

    if (isLoading) {
        return (
            <Button size="lg" className="w-full" disabled>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading...
            </Button>
        );
    }
    
    return (
        <Button size="lg" className="w-full" onClick={handleApply} disabled={isApplying || hasApplied}>
            {isApplying ? 'Submitting...' : (hasApplied ? 'Applied' : 'Apply Now')}
        </Button>
    );
}
