import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { internships, companyProfiles } from '@/lib/data';
import { InternshipCard } from '@/components/dashboard/internship-card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle } from 'lucide-react';

export default async function InternshipsPage({
  searchParams,
}: {
  searchParams?: {
    query?: string;
  };
}) {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const query = searchParams?.query || '';

  const getCompany = (companyId: string) => {
    return companyProfiles.find((c) => c.userId === companyId);
  };
  
  if (session.user.role === 'student') {
    const filteredInternships = internships.filter(
      (internship) =>
        internship.title.toLowerCase().includes(query.toLowerCase()) ||
        internship.description.toLowerCase().includes(query.toLowerCase())
    );

    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h1 className="font-headline text-3xl font-bold tracking-tight">
            Available Internships
            </h1>
            <form className="w-full md:w-1/2">
                <Input type="search" placeholder="Search internships..." defaultValue={query} name="query" className="w-full" />
            </form>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredInternships.map((internship) => (
            <InternshipCard
              key={internship.id}
              internship={internship}
              company={getCompany(internship.companyId)}
            />
          ))}
           {filteredInternships.length === 0 && (
            <div className="text-center text-muted-foreground col-span-full mt-8">
              No internships found matching your search.
            </div>
          )}
        </div>
      </div>
    );
  }

  if (session.user.role === 'company') {
    const companyInternships = internships.filter(
      (internship) => internship.companyId === session.user.id
    );

    return (
      <div className="space-y-6">
         <div className="flex items-center justify-between">
            <h1 className="font-headline text-3xl font-bold tracking-tight">Your Internships</h1>
            <Button asChild>
                <Link href="/dashboard/internships/new">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Post Internship
                </Link>
            </Button>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {companyInternships.map((internship) => (
            <InternshipCard
              key={internship.id}
              internship={internship}
              company={getCompany(internship.companyId)}
              showManageButton={true}
            />
          ))}
          {companyInternships.length === 0 && (
            <div className="text-center text-muted-foreground col-span-full mt-8">
              You haven&apos;t posted any internships yet.
            </div>
          )}
        </div>
      </div>
    );
  }

  // Admin or other roles see all internships by default
  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold tracking-tight">All Internships</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {internships.map((internship) => (
          <InternshipCard
            key={internship.id}
            internship={internship}
            company={getCompany(internship.companyId)}
          />
        ))}
      </div>
    </div>
  );
}
