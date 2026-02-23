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
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MoreHorizontal, Loader2 } from "lucide-react"
import { useCollection, useDoc, useFirestore } from "@/firebase"
import { collection, doc, deleteDoc, updateDoc } from "firebase/firestore"
import { InternshipPosting, CompanyProfile } from "@/lib/types"
import { useMemo, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

function CompanyName({ companyId }: { companyId: string }) {
    const firestore = useFirestore();
    const companyProfileRef = useMemo(() => (firestore ? doc(firestore, 'users', companyId, 'companyProfile', companyId) : null), [firestore, companyId]);
    const { data: company, isLoading } = useDoc<CompanyProfile>(companyProfileRef);

    if (isLoading) return <Loader2 className="animate-spin h-4 w-4" />;
    return <>{company?.companyName || 'Unknown'}</>;
}

function InternshipActions({ internship }: { internship: InternshipPosting }) {
    const firestore = useFirestore();
    const router = useRouter();
    const { toast } = useToast();
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

    const handleView = () => {
        router.push(`/dashboard/internships/${internship.id}`);
    };

    const handleToggleStatus = async () => {
        if (!firestore) return;
        const newStatus = internship.status === 'open' ? 'closed' : 'open';
        const docRef = doc(firestore, 'internship_postings', internship.id);
        try {
            await updateDoc(docRef, { status: newStatus });
            toast({
                variant: 'success',
                title: 'Status Updated',
                description: `"${internship.title}" has been set to ${newStatus}.`,
            });
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Update Failed',
                description: error.message || "Could not update the posting's status.",
            });
        }
    };

    const handleDelete = async () => {
        if (!firestore) return;
        const docRef = doc(firestore, 'internship_postings', internship.id);
        try {
            await deleteDoc(docRef);
            toast({
                variant: 'success',
                title: 'Posting Deleted',
                description: `"${internship.title}" has been successfully deleted.`,
            });
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Deletion Failed',
                description: error.message || 'An error occurred while deleting the posting.',
            });
        }
        setIsDeleteDialogOpen(false);
    };

    return (
        <>
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete the posting for "{internship.title}". This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button aria-haspopup="true" size="icon" variant="ghost">
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Toggle menu</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuItem onSelect={handleView}>View Posting</DropdownMenuItem>
                    <DropdownMenuItem onSelect={handleToggleStatus}>
                    {internship.status === 'open' ? 'Unpublish' : 'Publish'}
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setIsDeleteDialogOpen(true)} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                    Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </>
    );
}

export function InternshipsTable() {
  const firestore = useFirestore();
  const internshipsCollectionRef = useMemo(() => (firestore ? collection(firestore, 'internship_postings') : null), [firestore]);
  const { data: internships, isLoading } = useCollection<InternshipPosting>(internshipsCollectionRef);

  if (isLoading) {
    return <div className="flex justify-center items-center h-48"><Loader2 className="animate-spin" /></div>
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Internships</CardTitle>
        <CardDescription>Manage all internship postings on the platform.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Posted On</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {internships && internships.length > 0 ? (
                internships.map((internship) => (
                    <TableRow key={internship.id}>
                        <TableCell className="font-medium">{internship.title}</TableCell>
                        <TableCell><CompanyName companyId={internship.companyProfileId} /></TableCell>
                        <TableCell>
                            <Badge variant="outline" className={cn(
                                'capitalize',
                                internship.status === 'open' && 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-700',
                                internship.status === 'closed' && 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/50 dark:text-red-300 dark:border-red-700',
                                internship.status === 'filled' && 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-700'
                            )}>
                                {internship.status}
                            </Badge>
                        </TableCell>
                        <TableCell>{new Date(internship.postedDate).toLocaleDateString()}</TableCell>
                        <TableCell>
                        <InternshipActions internship={internship} />
                        </TableCell>
                    </TableRow>
                ))
            ) : (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                        No internships found.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
