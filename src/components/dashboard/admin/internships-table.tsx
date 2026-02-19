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
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { MoreHorizontal, Loader2 } from "lucide-react"
import { useCollection, useDoc, useFirestore } from "@/firebase"
import { collection, doc } from "firebase/firestore"
import { InternshipPosting, CompanyProfile } from "@/lib/types"
import { useMemo } from "react";

function CompanyName({ companyId }: { companyId: string }) {
    const firestore = useFirestore();
    const companyProfileRef = useMemo(() => (firestore ? doc(firestore, 'users', companyId, 'companyProfile', companyId) : null), [firestore, companyId]);
    const { data: company, isLoading } = useDoc<CompanyProfile>(companyProfileRef);

    if (isLoading) return <Loader2 className="animate-spin h-4 w-4" />;
    return <>{company?.companyName || 'Unknown'}</>;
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
              <TableHead>Location</TableHead>
              <TableHead>Posted On</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {internships?.map((internship) => (
              <TableRow key={internship.id}>
                <TableCell className="font-medium">{internship.title}</TableCell>
                <TableCell><CompanyName companyId={internship.companyProfileId} /></TableCell>
                <TableCell>{internship.location}</TableCell>
                <TableCell>{new Date(internship.postedDate).toLocaleDateString()}</TableCell>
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
                      <DropdownMenuItem>View</DropdownMenuItem>
                      <DropdownMenuItem>Unpublish</DropdownMenuItem>
                      <DropdownMenuItem>Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
