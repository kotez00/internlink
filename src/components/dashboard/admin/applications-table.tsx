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
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MoreHorizontal, Loader2, Trash2, ExternalLink, CheckCircle, XCircle, Clock } from "lucide-react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { useCollection, useDoc, useFirestore } from "@/firebase"
import { collection, doc, deleteDoc, updateDoc } from "firebase/firestore"
import { InternshipApplication, User } from "@/lib/types"
import { useMemo, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import Link from "next/link";

function ApplicationTableRow({ application }: { application: InternshipApplication }) {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

    const studentUserRef = useMemo(() => (
        firestore ? doc(firestore, 'users', application.studentUserId) : null
    ), [firestore, application.studentUserId]);
    
    const { data: studentUser, isLoading: isStudentLoading } = useDoc<User>(studentUserRef);

    const handleStatusUpdate = async (newStatus: InternshipApplication['status']) => {
        if (!firestore || application.status === newStatus) return;
        const docRef = doc(firestore, 'internship_applications', application.id);
        try {
            await updateDoc(docRef, { 
                status: newStatus,
                updatedAt: new Date().toISOString()
            });
            toast({
                variant: 'success',
                title: 'Status Updated',
                description: `Application status changed to ${newStatus}.`,
            });
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Update Failed',
                description: error.message || 'Could not update the application status.',
            });
        }
    };

    const handleDelete = async () => {
        if (!firestore) return;
        const docRef = doc(firestore, 'internship_applications', application.id);
        try {
            await deleteDoc(docRef);
            toast({
                variant: 'success',
                title: 'Application Deleted',
                description: `The application has been permanently removed.`,
            });
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Deletion Failed',
                description: error.message || 'An error occurred while deleting the application.',
            });
        }
        setIsDeleteDialogOpen(false);
    };

    return (
        <TableRow>
            <TableCell className="font-medium">
                {isStudentLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : studentUser?.name || 'Unknown User'}
            </TableCell>
            <TableCell>{application.internshipTitle}</TableCell>
            <TableCell>
                <Badge variant={
                    application.status === 'accepted' ? 'default' :
                    application.status === 'rejected' ? 'destructive' :
                    'secondary'
                } className={cn(
                    'capitalize', 
                    application.status === 'shortlisted' && 'bg-blue-600 hover:bg-blue-700',
                    application.status === 'accepted' && 'bg-success text-success-foreground hover:bg-success/90'
                )}>
                    {application.status}
                </Badge>
            </TableCell>
            <TableCell>{new Date(application.applicationDate).toLocaleDateString()}</TableCell>
            <TableCell>
                <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This will permanently delete this internship application. This action cannot be undone.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Delete Application</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" asChild>
                        <Link href={`/dashboard/internships/${application.internshipPostingId}`}>
                            <ExternalLink className="h-4 w-4" />
                            <span className="sr-only">View Posting</span>
                        </Link>
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button aria-haspopup="true" size="icon" variant="ghost">
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Toggle menu</span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSub>
                                <DropdownMenuSubTrigger>Update Status</DropdownMenuSubTrigger>
                                <DropdownMenuPortal>
                                    <DropdownMenuSubContent>
                                        <DropdownMenuItem onSelect={() => handleStatusUpdate('submitted')}>
                                            <Clock className="mr-2 h-4 w-4" /> Submitted
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onSelect={() => handleStatusUpdate('reviewed')}>
                                            <ExternalLink className="mr-2 h-4 w-4" /> Reviewed
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onSelect={() => handleStatusUpdate('shortlisted')}>
                                            <CheckCircle className="mr-2 h-4 w-4" /> Shortlisted
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onSelect={() => handleStatusUpdate('accepted')}>
                                            <CheckCircle className="mr-2 h-4 w-4 text-success" /> Accepted
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onSelect={() => handleStatusUpdate('rejected')}>
                                            <XCircle className="mr-2 h-4 w-4 text-destructive" /> Rejected
                                        </DropdownMenuItem>
                                    </DropdownMenuSubContent>
                                </DropdownMenuPortal>
                            </DropdownMenuSub>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onSelect={() => setIsDeleteDialogOpen(true)} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" /> Delete Application
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </TableCell>
        </TableRow>
    )
}

export function ApplicationsTable() {
  const firestore = useFirestore();
  const applicationsCollectionRef = useMemo(() => (firestore ? collection(firestore, 'internship_applications') : null), [firestore]);
  const { data: applications, isLoading } = useCollection<InternshipApplication>(applicationsCollectionRef);

  if (isLoading) {
    return <div className="flex justify-center items-center h-48"><Loader2 className="animate-spin" /></div>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Internship Applications</CardTitle>
        <CardDescription>Manage all student applications submitted across the platform.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Applicant</TableHead>
              <TableHead>Internship</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date Applied</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {applications && applications.length > 0 ? (
                applications.map((app) => (
                    <ApplicationTableRow key={app.id} application={app} />
                ))
            ) : (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                        No applications found.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
