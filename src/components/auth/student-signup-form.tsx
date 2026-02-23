
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth, useFirestore } from '@/firebase';
import { 
    createUserWithEmailAndPassword, 
    updateProfile,
    GoogleAuthProvider,
    signInWithPopup
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Logo } from '@/components/logo';

const formSchema = z.object({
    firstName: z.string().min(1, "First name is required."),
    lastName: z.string().min(1, "Last name is required."),
    email: z.string().email({ message: "Please enter a valid email." }),
    password: z.string().min(8, { message: "Password must be at least 8 characters." }),
});

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg role="img" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}><title>Google</title><path d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.05 1.05-2.36 1.67-4.66 1.67-3.59 0-6.21-2.92-6.21-6.51s2.62-6.51 6.21-6.51c2.03 0 3.39.83 4.4 1.78l2.6-2.58C16.97 3.01 15.08 2 12.48 2c-5.45 0-9.84 4.36-9.84 9.81s4.39 9.81 9.84 9.81c5.78 0 9.4-4.08 9.4-9.56 0-.61-.06-1.21-.17-1.81z"/></svg>
);

const MicrosoftIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg role="img" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}><title>Microsoft</title><path d="M11.4 21.9H2.1V12.6h9.3zM21.9 21.9h-9.3V12.6h9.3zM11.4 11.4H2.1V2.1h9.3zM21.9 11.4h-9.3V2.1h9.3z"/></svg>
);


export function StudentSignupForm() {
  const { toast } = useToast();
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
    },
  });

  const handleSocialSignIn = async (providerName: 'google' | 'microsoft') => {
    if (!auth || !firestore) return;
    
    if (providerName === 'microsoft') {
        toast({ title: 'Coming Soon', description: 'Microsoft sign-in is not yet implemented.' });
        return;
    }

    const provider = new GoogleAuthProvider();

    try {
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        
        const userDocRef = doc(firestore, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
            toast({
                variant: 'success',
                title: 'Login Successful',
                description: `Welcome back, ${user.displayName?.split(' ')[0]}!`,
            });
            router.push('/dashboard');
        } else {
            const role = 'student';
            const displayName = user.displayName || 'New User';
            const [firstName, ...lastNameParts] = displayName.split(' ');
            const lastName = lastNameParts.join(' ');

            await setDoc(userDocRef, {
                id: user.uid,
                email: user.email,
                name: displayName,
                role: role,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            });

            const studentProfileRef = doc(firestore, 'users', user.uid, 'studentProfile', user.uid);
            await setDoc(studentProfileRef, {
                userId: user.uid,
                firstName: firstName || '',
                lastName: lastName || '',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                education: [],
                skills: [],
                experience: [],
            });

            toast({
                variant: 'success',
                title: 'Account Created',
                description: 'Welcome to InternLink! Please complete your profile.',
            });
            router.push('/dashboard/profile');
        }
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: `Sign In with ${providerName} Failed`,
            description: error.message || 'An unknown error occurred.',
        });
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!auth || !firestore) return;
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      const role = 'student';
      const displayName = `${values.firstName} ${values.lastName}`;
      await updateProfile(user, { displayName });

      const userDocRef = doc(firestore, 'users', user.uid);
      const userDocPayload = {
        id: user.uid,
        email: user.email,
        name: displayName,
        role: role,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await setDoc(userDocRef, userDocPayload);

      const studentProfileRef = doc(firestore, 'users', user.uid, 'studentProfile', user.uid);
      await setDoc(studentProfileRef, {
        userId: user.uid,
        firstName: values.firstName,
        lastName: values.lastName,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        education: [],
        skills: [],
        experience: [],
      });

      toast({
        variant: 'success',
        title: 'Account Created',
        description: 'Welcome to InternLink! Please complete your profile.',
      });
      router.push('/dashboard/profile');

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Sign Up Failed',
        description: error.message || 'An unknown error occurred.',
      });
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-2 text-center">
        <Logo className="justify-center" imageClassName="h-16" />
        <CardTitle className="text-2xl font-headline">Create a Student Account</CardTitle>
        <CardDescription>Start your journey to find the perfect internship or attachment.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
             <div className="grid grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>First name</FormLabel>
                    <FormControl>
                        <Input placeholder="Asha" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Last name</FormLabel>
                    <FormControl>
                        <Input placeholder="Mwangi" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="name@university.ac.ke" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field}/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Creating Account...' : 'Create Account'}
            </Button>

            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">
                        OR CONTINUE WITH
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <Button variant="outline" type="button" onClick={() => handleSocialSignIn('google')}>
                    <GoogleIcon className="mr-2 h-4 w-4" /> Google
                </Button>
                <Button variant="outline" type="button" onClick={() => handleSocialSignIn('microsoft')}>
                    <MicrosoftIcon className="mr-2 h-4 w-4" /> Microsoft
                </Button>
            </div>

            <div className="text-center text-sm text-muted-foreground">
                Already have an account?{' '}
                <Link href="/login" className="font-medium text-primary hover:underline">
                    Log In
                </Link>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
