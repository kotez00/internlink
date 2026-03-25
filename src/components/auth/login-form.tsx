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
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Logo } from '@/components/logo';
import { User } from '@/lib/types';


const formSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});


const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg role="img" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}><title>Google</title><path d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.05 1.05-2.36 1.67-4.66 1.67-3.59 0-6.21-2.92-6.21-6.51s2.62-6.51 6.21-6.51c2.03 0 3.39.83 4.4 1.78l2.6-2.58C16.97 3.01 15.08 2 12.48 2c-5.45 0-9.84 4.36-9.84 9.81s4.39 9.81 9.84 9.81c5.78 0 9.4-4.08 9.4-9.56 0-.61-.06-1.21-.17-1.81z"/></svg>
);

const MicrosoftIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg role="img" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}><title>Microsoft</title><path d="M11.4 21.9H2.1V12.6h9.3zM21.9 21.9h-9.3V12.6h9.3zM11.4 11.4H2.1V2.1h9.3zM21.9 11.4h-9.3V2.1h9.3z"/></svg>
);


export function LoginForm() {
  const { toast } = useToast();
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      const userDocRef = doc(firestore, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
        // The user is authenticated but has no profile document in Firestore.
        // This is an inconsistent state, so we'll sign them out and ask them to sign up again.
        await signOut(auth);
        toast({
            variant: 'destructive',
            title: 'Profile Not Found',
            description: 'Your user profile is missing. Please sign up again to create it.',
        });
        return; // Stop execution to prevent redirection
      }
      const userProfile = userDoc.data() as User;
      
      toast({
        variant: 'success',
        title: 'Login Successful',
        description: `Welcome back, ${userProfile.name.split(' ')[0]}!`,
      });

      if (userProfile.role === 'admin') {
        // Verify if they are actually in the admins collection
        const adminDocRef = doc(firestore, 'admins', user.uid);
        const adminDoc = await getDoc(adminDocRef);
        
        if (adminDoc.exists()) {
          router.push('/dashboard/admin');
        } else {
          // If they have the role but no admin doc, it's an incomplete admin setup.
          // Let them log in to the regular dashboard, but warn them.
          toast({
            variant: 'warning',
            title: 'Admin Setup Incomplete',
            description: 'You have the admin role, but your administrative permissions are not fully configured. Please contact the system owner.',
          });
          router.push('/dashboard');
        }
      } else {
        router.push('/dashboard');
      }
    } catch (error: any) {
       toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: error.message || 'An unknown error occurred.',
      });
    }
  }

  return (
    <Card className="w-full max-w-md">
        <CardHeader className="space-y-2 text-center">
            <Logo className="justify-center" imageClassName="h-16" />
            <CardTitle className="text-2xl font-headline">Welcome Back</CardTitle>
            <CardDescription>Enter your credentials to access your account.</CardDescription>
        </CardHeader>
        <CardContent>
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                        <Input placeholder="name@example.com" {...field} />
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
                        <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Signing In...' : 'Sign In'}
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
                    <Button variant="outline" type="button">
                        <GoogleIcon className="mr-2 h-4 w-4" /> Google
                    </Button>
                    <Button variant="outline" type="button">
                        <MicrosoftIcon className="mr-2 h-4 w-4" /> Microsoft
                    </Button>
                </div>
                
                <div className="text-center text-sm text-muted-foreground">
                    Don&apos;t have an account?{' '}
                    <Link href="/signup" className="font-medium text-primary hover:underline">
                        Sign up
                    </Link>
                </div>
            </form>
            </Form>
        </CardContent>
    </Card>
  );
}
