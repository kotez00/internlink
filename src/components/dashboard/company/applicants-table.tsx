'use client';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MoreHorizontal, Loader2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { useDoc, useFirestore, updateDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase"
import { collection, doc } from "firebase/firestore"
import { User as AppUser, InternshipApplication, StudentProfile } from "@/lib/types"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import { useRouter } from "next/navigation"
import { useMemo } from "react";

const statusConfig: Record<InternshipApplication['status'], { label: string; color: string; }> = {
    submitted: { label: 'Submitted', color: 'bg-blue-500' },
    reviewed: { label: 'Reviewed', color: 'bg-yellow-500' },
    shortlisted: { label: 'Shortlisted', color: 'bg-green-500' },
    rejected: { label: 'Rejected', color: 'bg-red-500' },
    accepted: { label: 'Accepted', color: 'bg-purple-500' },
};


function ApplicantRow({ application }: { application: InternshipApplication }) {
    const firestore = useFirestore();
    const { toast } = useToast();
    const router = useRouter();

    const studentUserRef = useMemo(() => (firestore ? doc(firestore, 'users', application.studentUserId) : null), [firestore, application.studentUserId]);
    const { data: studentUser, isLoading: isUserLoading } = useDoc<AppUser>(studentUserRef);
    
    const studentProfileRef = useMemo(() => (firestore ? doc(firestore, 'users', application.studentUserId, 'studentProfile', application.studentUserId) : null), [firestore, application.studentUserId]);
    const { data: studentProfile, isLoading: isProfileLoading } = useDoc<StudentProfile>(studentProfileRef);
    
    const handleStatusUpdate = (newStatus: InternshipApplication['status']) => {
        if (!firestore) return;
        const applicationRef = doc(firestore, 'internship_applications', application.id);
        updateDocumentNonBlocking(applicationRef, { status: newStatus, updatedAt: new Date().toISOString() });
        toast({
            variant: 'success',
            title: "Status Updated",
            description: `${studentUser?.name || 'Applicant'}'s status set to ${newStatus}.`
        });

        // Create notification for student
        const notificationPayload = {
            userId: application.studentUserId,
            title: `Application status updated`,
            body: `Your application for "${application.internshipTitle}" has been updated to: ${newStatus}.`,
            link: `/dashboard/applications`,
            isRead: false,
            createdAt: new Date().toISOString(),
        };
        addDocumentNonBlocking(collection(firestore, 'users', application.studentUserId, 'notifications'), notificationPayload);
    };

    const viewProfile = () => {
        router.push(`/dashboard/profile/${application.studentUserId}`);
    };
    
    if (isUserLoading || isProfileLoading) {
        return (
            <TableRow>
                <TableCell colSpan={4} className="text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                </TableCell>
            </TableRow>
        );
    }
    
    if (!studentUser || !studentProfile) {
        return (
            <TableRow>
                <TableCell colSpan={4} className="text-center text-destructive">
                    Could not load applicant data.
                </TableCell>
            </TableRow>
        )
    }

    const getInitials = (name: string) => name?.split(' ').map(n => n[0]).join('').toUpperCase() || '';
    const currentStatus = statusConfig[application.status];

    return (
         <TableRow>
            <TableCell>
                <div className="flex items-center gap-3">
                    <Avatar>
                        <AvatarImage src={studentProfile.profileImageUrl} />
                        <AvatarFallback>{getInitials(studentUser.name)}</AvatarFallback>
                    </Avatar>
                    <div className="grid gap-0.5">
                        <span className="font-medium">{studentUser.name}</span>
                        <span className="text-xs text-muted-foreground">{studentProfile.headline}</span>
                    </div>
                </div>
            </TableCell>
            <TableCell>
                {new Date(application.applicationDate).toLocaleDateString()}
            </TableCell>
            <TableCell>
                <Badge variant="secondary" className="flex items-center gap-1.5 capitalize">
                    <div className={cn("h-2 w-2 rounded-full", currentStatus.color)}></div>
                    {application.status}
                </Badge>
            </TableCell>
            <TableCell>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onSelect={viewProfile} className="cursor-pointer">View Profile</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel>Update Status</DropdownMenuLabel>
                        <DropdownMenuItem onSelect={() => handleStatusUpdate('reviewed')} disabled={application.status === 'reviewed'}>
                            Mark as Reviewed
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => handleStatusUpdate('shortlisted')} disabled={application.status === 'shortlisted'}>
                            Shortlist
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => handleStatusUpdate('accepted')} disabled={application.status === 'accepted'}>
                            Accept
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => handleStatusUpdate('rejected')} disabled={application.status === 'rejected'} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                            Reject
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </TableCell>
        </TableRow>
    )
}


export function ApplicantsTable({ applications }: { applications: InternshipApplication[] }) {

  if (applications.length === 0) {
    return (
        <div className="text-center text-muted-foreground col-span-full mt-8 rounded-lg border border-dashed py-12">
            <h2 className="text-xl font-semibold">No Applicants Yet</h2>
            <p>Check back later to see who has applied.</p>
        </div>
    )
  }

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Applicant</TableHead>
              <TableHead>Applied On</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {applications.map((app) => (
              <ApplicantRow key={app.id} application={app} />
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

    
