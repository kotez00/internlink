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
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Logo } from '@/components/logo';
import { User } from '@/lib/types';

const formSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});

export function AdminLoginForm() {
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
    if (!auth || !firestore) {
      toast({ variant: 'destructive', title: 'Firebase not initialized.' });
      return;
    }
    try {
      const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      // Check for admin privileges in the 'admins' collection
      const adminRef = doc(firestore, 'admins', user.uid);
      const adminDoc = await getDoc(adminRef);

      if (!adminDoc.exists()) {
        // Handle auto-promotion for accounts with "admin" in the email
        if (user.email?.includes('admin@')) {
          try {
            const adminRef = doc(firestore, 'admins', user.uid);
            await setDoc(adminRef, {
              userId: user.uid,
              email: user.email,
              assignedAt: new Date().toISOString(),
            });
            
            // Also ensure a user profile exists
            const userDocRef = doc(firestore, 'users', user.uid);
            const userDoc = await getDoc(userDocRef);
            if (!userDoc.exists() || (userDoc.exists() && userDoc.data()?.role !== 'admin')) {
               await setDoc(userDocRef, {
                 id: user.uid,
                 name: userDoc.exists() ? userDoc.data()?.name : (user.displayName || 'Administrator'),
                 email: user.email,
                 role: 'admin',
                 createdAt: userDoc.exists() ? userDoc.data()?.createdAt : new Date().toISOString(),
                 updatedAt: new Date().toISOString(),
               }, { merge: true });
            }

            toast({
              variant: 'success',
              title: 'Admin Account Synchronized',
              description: 'Your administrative permissions have been fully initialized.',
            });

            router.push('/dashboard/admin');
            return;
          } catch (err: any) {
            console.error('Auto-promotion failed:', err);
            // Fall through to the standard Access Denied toast
          }
        }

        // If not a true admin, sign them out to maintain security.
        await signOut(auth);
        toast({
            variant: 'destructive',
            title: 'Access Denied',
            description: 'You do not have the necessary permissions to access the admin panel.',
        });
        return;
      }
      
      // Fetch user profile for welcome message
      const userDocRef = doc(firestore, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);
      const userName = userDoc.exists() ? (userDoc.data() as User).name.split(' ')[0] : 'Admin';

      toast({
        variant: 'success',
        title: 'Login Successful',
        description: `Welcome back, ${userName}!`,
      });

      router.push('/dashboard/admin');

    } catch (error: any) {
       toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: error.message || 'An unknown error occurred.',
      });
    }
  }

  return (
    <div className="w-full max-w-sm rounded-xl bg-black/60 p-8 text-white shadow-2xl backdrop-blur-sm">
        <div className="space-y-4 text-center">
            <Logo className="justify-center" imageClassName="h-20" />
            <h1 className="text-2xl font-bold font-headline tracking-tight">Admin Login</h1>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-8 space-y-6">
              <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                  <FormItem>
                  <FormLabel className="text-gray-300">Email</FormLabel>
                  <FormControl>
                      <Input 
                        placeholder="admin@internlink.com" 
                        {...field} 
                        className="bg-white/10 border-gray-500 text-white placeholder:text-gray-400 focus:ring-green-400"
                      />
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
                  <FormLabel className="text-gray-300">Password</FormLabel>
                  <FormControl>
                      <Input 
                        type="password" 
                        placeholder="••••••••" 
                        {...field}
                        className="bg-white/10 border-gray-500 text-white placeholder:text-gray-400 focus:ring-green-400"
                       />
                  </FormControl>
                  <FormMessage />
                  </FormItem>
              )}
              />
              <Button 
                type="submit" 
                className="w-full bg-green-500 hover:bg-green-600 text-black font-bold text-base" 
                size="lg"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? 'Signing In...' : 'Sign In'}
              </Button>
              
              <div className="text-center text-sm text-gray-400">
                  Not an admin?{' '}
                  <Link href="/login" className="font-medium text-green-400 hover:underline">
                      User Login
                  </Link>
              </div>
          </form>
        </Form>
    </div>
  );
}
