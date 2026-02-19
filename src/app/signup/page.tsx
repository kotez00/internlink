'use client';

import Link from 'next/link';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Logo } from '@/components/logo';
import { ArrowRight, Building, GraduationCap, Loader2 } from 'lucide-react';
import { useUser } from '@/firebase';
import { redirect } from 'next/navigation';
import { useEffect } from 'react';

const RoleCard = ({ href, icon, title, description }: { href: string, icon: React.ReactNode, title: string, description: string }) => (
    <Link href={href} className="block group">
        <Card className="hover:border-primary transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div className="flex items-center gap-4">
                    <div className="rounded-full bg-secondary p-3">
                        {icon}
                    </div>
                    <div>
                        <CardTitle className="text-lg font-bold">{title}</CardTitle>
                        <CardDescription>{description}</CardDescription>
                    </div>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
            </CardHeader>
        </Card>
    </Link>
);


export default function SignupRolePage() {
  const { user, isUserLoading } = useUser();

  useEffect(() => {
    if (!isUserLoading && user) {
      redirect('/dashboard');
    }
  }, [user, isUserLoading]);

  if (isUserLoading || user) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
      <div className="w-full max-w-lg space-y-8">
        <div className="text-center space-y-4">
            <Logo className="justify-center" imageClassName="h-16" />
            <h1 className="text-3xl font-bold font-headline tracking-tight">Join the future of work</h1>
            <p className="text-muted-foreground">
                Connect with opportunities or find top talent for your team.
            </p>
        </div>

        <div className="space-y-4">
            <RoleCard 
                href="/signup/student"
                icon={<GraduationCap className="h-6 w-6 text-primary" />}
                title="I am a Student"
                description="Looking for internships, attachments & jobs"
            />
             <RoleCard 
                href="/signup/company"
                icon={<Building className="h-6 w-6 text-primary" />}
                title="I am a Company"
                description="Hiring top talent & interns"
            />
        </div>
        
        <p className="text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="font-medium text-primary hover:underline">
                Log In
            </Link>
        </p>
      </div>
    </div>
  );
}
