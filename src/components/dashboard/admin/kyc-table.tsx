'use client';

import { useState, useEffect } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, XCircle, Clock, ExternalLink, MoreHorizontal, FileText, Loader2 } from "lucide-react";
import { useCollection, useFirestore, useDoc, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';
import { User, CompanyProfile } from '@/lib/types';
import { useMemo } from 'react';

function KYCRow({ companyUser }: { companyUser: User }) {
    const firestore = useFirestore();
    const { toast } = useToast();

    const profileRef = useMemo(() => (firestore ? doc(firestore, 'users', companyUser.id, 'companyProfile', companyUser.id) : null), [firestore, companyUser.id]);
    const { data: profile, isLoading } = useDoc<CompanyProfile>(profileRef);

    const handleAction = (newStatus: boolean) => {
        if (!firestore || !profile) return;
        const profileRef = doc(firestore, 'users', companyUser.id, 'companyProfile', companyUser.id);
        updateDocumentNonBlocking(profileRef, { 
            isVerified: newStatus,
            updatedAt: new Date().toISOString()
        });
        
        toast({
            variant: 'success',
            title: `Verification Updated`,
            description: `${companyUser.name} is now ${newStatus ? 'Verified' : 'Unverified'}.`,
        });
    };

    if (isLoading) {
        return (
            <TableRow>
                <TableCell colSpan={5} className="text-center py-4">
                    <Loader2 className="h-4 w-4 animate-spin mx-auto" />
                </TableCell>
            </TableRow>
        );
    }

    const hasKyc = profile?.kycUrls && profile.kycUrls.length > 0;
    const status = profile?.isVerified ? 'verified' : (hasKyc ? 'pending' : 'unsubmitted');

    return (
        <TableRow>
            <TableCell>
                <div className="flex flex-col">
                    <span className="font-semibold">{companyUser.name}</span>
                    <span className="text-xs text-muted-foreground">{companyUser.email}</span>
                </div>
            </TableCell>
            <TableCell>
                <div className="flex flex-wrap gap-2">
                    {profile?.kycUrls?.map((url, idx) => (
                        <Badge key={idx} variant="outline" className="flex items-center gap-1 hover:bg-muted p-0 pr-2">
                             <Button asChild variant="link" size="sm" className="h-auto p-1 px-2 text-[10px]">
                                <a href={url} target="_blank" rel="noopener noreferrer">
                                    <FileText className="h-3 w-3 mr-1" />
                                    Doc {idx + 1}
                                </a>
                             </Button>
                        </Badge>
                    ))}
                    {!hasKyc && <span className="text-xs text-muted-foreground italic">No documents</span>}
                </div>
            </TableCell>
            <TableCell className="text-sm">
                {profile?.updatedAt ? new Date(profile.updatedAt).toLocaleDateString() : 'N/A'}
            </TableCell>
            <TableCell>
                <Badge variant="secondary" className={
                    status === 'verified' ? 'bg-green-100 text-green-800' :
                    status === 'pending' ? 'bg-amber-100 text-amber-800' :
                    'bg-slate-100 text-slate-800'
                }>
                    <div className="flex items-center gap-1">
                        {status === 'verified' && <CheckCircle2 className="h-3 w-3" />}
                        {status === 'pending' && <Clock className="h-3 w-3" />}
                        {status === 'unsubmitted' && <XCircle className="h-3 w-3" />}
                        <span className="capitalize">{status}</span>
                    </div>
                </Badge>
            </TableCell>
            <TableCell className="text-right">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Verification Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleAction(true)} disabled={profile?.isVerified}>
                            <CheckCircle2 className="mr-2 h-4 w-4 text-green-600" />
                            Approve Verification
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleAction(false)} disabled={!profile?.isVerified}>
                            <XCircle className="mr-2 h-4 w-4 text-red-600" />
                            Revoke Verification
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </TableCell>
        </TableRow>
    );
}

export function KYCTable() {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    
    const firestore = useFirestore();
    const companiesQuery = useMemo(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'users'), where('role', '==', 'company'));
    }, [firestore]);

    const { data: companies, isLoading } = useCollection<User>(companiesQuery);

    if (!mounted || isLoading) {
        return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Company KYC & Verification</CardTitle>
                <CardDescription>Review and verify business documents submitted by companies.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Company</TableHead>
                            <TableHead>Documents</TableHead>
                            <TableHead>Last Updated</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {companies && companies.length > 0 ? (
                            companies.map((company) => (
                                <KYCRow key={company.id} companyUser={company} />
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground italic">
                                    No company accounts found yet.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
