'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useFirestore, deleteDocumentNonBlocking } from "@/firebase";
import { doc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface DeleteInternshipDialogProps {
  internshipId: string;
  internshipTitle: string;
}

export function DeleteInternshipDialog({ internshipId, internshipTitle }: DeleteInternshipDialogProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();

  const handleDelete = async () => {
    if (!firestore) return;
    const docRef = doc(firestore, 'internship_postings', internshipId);
    
    try {
      // The non-blocking function returns a promise, so we can await it
      await deleteDocumentNonBlocking(docRef);
      toast({
        variant: "success",
        title: "Internship Deleted",
        description: `"${internshipTitle}" has been successfully deleted.`,
      });
      router.push('/dashboard/internships');
    } catch (error: any) {
        // The error is re-thrown from the non-blocking utility, so we catch it here.
        // The global listener will also catch it for dev overlay, but this gives immediate user feedback.
        toast({
            variant: "destructive",
            title: "Deletion Failed",
            description: error.message || "An unexpected error occurred.",
        });
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" className="w-full">
            <Trash2 className="mr-2 h-4 w-4" />
            Delete Internship
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the
            internship posting for "{internshipTitle}".
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
