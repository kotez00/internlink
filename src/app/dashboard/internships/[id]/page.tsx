import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { internships, companyProfiles } from '@/lib/data';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Briefcase, Clock, DollarSign, Building, Globe } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { SmartMatchCard } from '@/components/dashboard/smart-match-card';

export default async function InternshipDetailPage({ params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const internship = internships.find((i) => i.id === params.id);
  if (!internship) {
    notFound();
  }

  const company = companyProfiles.find((c) => c.userId === internship.companyId);

  return (
    <div className="grid md:grid-cols-3 gap-8">
      <div className="md:col-span-2 space-y-6">
        <div className="space-y-2">
            <h1 className="font-headline text-4xl font-bold">{internship.title}</h1>
            <p className="text-xl text-muted-foreground">{company?.companyName}</p>
        </div>
        
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> {internship.location}</span>
            <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /> {internship.duration}</span>
            <span className="flex items-center gap-2"><Briefcase className="h-4 w-4 text-primary" /> {internship.isPaid ? 'Paid Internship' : 'Unpaid Internship'}</span>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Internship Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">{internship.description}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Requirements</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-5">
              {internship.requirements.map((req, index) => (
                <li key={index}>{req}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        {company && (
          <Card>
            <CardHeader className="items-center">
              {company.logoUrl && (
                <Image
                  src={company.logoUrl}
                  alt={`${company.companyName} logo`}
                  width={80}
                  height={80}
                  className="rounded-full border p-1"
                />
              )}
              <CardTitle className="font-headline text-center">{company.companyName}</CardTitle>
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Building className="h-4 w-4" /> {company.industry}</span>
                  <a href={company.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary"><Globe className="h-4 w-4" /> Website</a>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-center text-muted-foreground">{company.description}</p>
            </CardContent>
          </Card>
        )}

        {session.user.role === 'student' && <SmartMatchCard internshipId={internship.id} />}

        <Button size="lg" className="w-full">
            {session.user.role === 'student' ? 'Apply Now' : 'Edit Internship'}
        </Button>
      </div>
    </div>
  );
}
