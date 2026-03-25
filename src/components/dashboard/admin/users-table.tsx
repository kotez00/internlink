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
import { MoreHorizontal, Loader2, User as UserIcon, Building, Shield, XCircle, CheckCircle } from "lucide-react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { useCollection, useDoc, useFirestore, updateDocumentNonBlocking } from "@/firebase"
import { collection, doc, deleteDoc, updateDoc, writeBatch } from "firebase/firestore"
import { User, CompanyProfile } from "@/lib/types"
import { useMemo, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

function UserTableRow({ user }: { user: User }) {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

    const companyProfileRef = useMemo(() => (
        user.role === 'company' && firestore ? doc(firestore, 'users', user.id, 'companyProfile', user.id) : null
    ), [firestore, user]);
    
    const { data: companyProfile, isLoading: isProfileLoading } = useDoc<CompanyProfile>(companyProfileRef);

    const handleChangeRole = async (newRole: 'student' | 'company' | 'admin') => {
        if (!firestore || user.role === newRole) return;
        const userDocRef = doc(firestore, 'users', user.id);
        const adminDocRef = doc(firestore, 'admins', user.id);

        try {
            const batch = writeBatch(firestore);
            
            // 1. Update the user's role in their profile
            batch.update(userDocRef, { role: newRole });

            // 2. Sync with the 'admins' collection
            if (newRole === 'admin') {
                // Grant admin access
                batch.set(adminDocRef, { 
                    userId: user.id, 
                    email: user.email,
                    assignedAt: new Date().toISOString() 
                });
            } else if (user.role === 'admin') {
                // Revoke admin access
                batch.delete(adminDocRef);
            }

            await batch.commit();

            toast({
                variant: 'success',
                title: 'Role Updated',
                description: `${user.name}'s role has been changed to ${newRole}.`,
            });
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Update Failed',
                description: error.message || 'Could not update the user role.',
            });
        }
    };

    const handleDelete = async () => {
        if (!firestore) return;
        const docRef = doc(firestore, 'users', user.id);
        try {
            await deleteDoc(docRef);
            toast({
                variant: 'success',
                title: 'User Data Deleted',
                description: `All Firestore data for ${user.name} has been deleted.`,
            });
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Deletion Failed',
                description: error.message || 'An error occurred while deleting the user data.',
            });
        }
        setIsDeleteDialogOpen(false);
    };

    const handleToggleVerification = async () => {
        if (!companyProfileRef || companyProfile === undefined || companyProfile === null) return;
        const newStatus = !companyProfile.isVerified;
        try {
            await updateDocumentNonBlocking(companyProfileRef, { isVerified: newStatus });
            toast({
                variant: 'success',
                title: `Company ${newStatus ? 'Verified' : 'Unverified'}`,
                description: `${companyProfile.companyName} has been ${newStatus ? 'marked as verified' : 'unverified'}.`
            });
        } catch (error: any) {
             toast({
                variant: 'destructive',
                title: 'Update Failed',
                description: error.message || 'Could not update verification status.'
            });
        }
    };
    
    return (
        <TableRow>
            <TableCell className="font-medium">{user.name}</TableCell>
            <TableCell>{user.email}</TableCell>
            <TableCell>
                <Badge variant={
                    user.role === 'admin' ? 'destructive' :
                    user.role === 'company' ? 'default' :
                    'secondary'
                } className={cn('capitalize', user.role === 'company' && 'bg-blue-600 hover:bg-blue-700')}>
                    {user.role}
                </Badge>
            </TableCell>
            <TableCell>
                {user.role === 'company' ? (
                    isProfileLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <Badge variant={companyProfile?.isVerified ? 'default' : 'secondary'} className={cn(
                            companyProfile?.isVerified ? 'bg-success text-success-foreground hover:bg-success/90'
                            : 'bg-warning text-warning-foreground hover:bg-warning/90'
                        )}>
                            {companyProfile?.isVerified ? 'Verified' : 'Not Verified'}
                        </Badge>
                    )
                ) : (
                    <span className="text-xs text-muted-foreground">N/A</span>
                )}
            </TableCell>
            <TableCell>
                <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This will permanently delete all Firestore data for {user.name} ({user.email}). This action cannot be undone.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Delete User Data</AlertDialogAction>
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
                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger>Change Role</DropdownMenuSubTrigger>
                            <DropdownMenuPortal>
                                <DropdownMenuSubContent>
                                    <DropdownMenuLabel>Assign new role</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onSelect={() => handleChangeRole('student')} disabled={user.role === 'student'}>
                                        <UserIcon className="mr-2 h-4 w-4" /> Student
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onSelect={() => handleChangeRole('company')} disabled={user.role === 'company'}>
                                        <Building className="mr-2 h-4 w-4" /> Company
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onSelect={() => handleChangeRole('admin')} disabled={user.role === 'admin'}>
                                        <Shield className="mr-2 h-4 w-4" /> Admin
                                    </DropdownMenuItem>
                                </DropdownMenuSubContent>
                            </DropdownMenuPortal>
                        </DropdownMenuSub>
                        
                        {user.role === 'company' && (
                            <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onSelect={handleToggleVerification} disabled={isProfileLoading}>
                              {isProfileLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : companyProfile?.isVerified ? <XCircle className="mr-2 h-4 w-4" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                              {isProfileLoading ? 'Loading...' : companyProfile?.isVerified ? 'Unverify Company' : 'Verify Company'}
                            </DropdownMenuItem>
                          </>
                        )}
                        
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={() => setIsDeleteDialogOpen(true)} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                        Delete User Data
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </TableCell>
        </TableRow>
    )
}


export function UsersTable() {
  const firestore = useFirestore();
  const usersCollectionRef = useMemo(() => (firestore ? collection(firestore, 'users') : null), [firestore]);
  const { data: users, isLoading } = useCollection<User>(usersCollectionRef);

  if (isLoading) {
    return <div className="flex justify-center items-center h-48"><Loader2 className="animate-spin" /></div>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Users</CardTitle>
        <CardDescription>Manage all registered users on the platform.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Verification</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users && users.length > 0 ? (
                users.map((user) => (
                    <UserTableRow key={user.id} user={user} />
                ))
            ) : (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                        No users found.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
