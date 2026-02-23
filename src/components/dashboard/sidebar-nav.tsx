
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Briefcase,
  FileText,
  User as UserIcon,
  Building,
  Shield,
  PanelLeft,
  Users,
  Bell,
  LogOut,
  BarChart,
} from 'lucide-react';
import { User } from '@/lib/types';
import { Logo } from '../logo';
import { cn } from '@/lib/utils';
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Button } from '../ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';
import { useAuth } from '@/firebase';
import { signOut as firebaseSignOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

const studentNavItems = [
  { name: 'Dashboard', href: '/dashboard', icon: Home },
  { name: 'Opportunities', href: '/dashboard/internships', icon: Briefcase },
  { name: 'Applications', href: '/dashboard/applications', icon: FileText },
  { name: 'Notifications', href: '/dashboard/notifications', icon: Bell },
  { name: 'Profile', href: '/dashboard/profile', icon: UserIcon },
];

const companyNavItems = [
  { name: 'Dashboard', href: '/dashboard', icon: Home },
  { name: 'My Postings', href: '/dashboard/internships', icon: Briefcase },
  { name: 'Applicants', href: '/dashboard/applicants', icon: Users },
  { name: 'Reports', href: '/dashboard/reports', icon: BarChart },
  { name: 'Notifications', href: '/dashboard/notifications', icon: Bell },
  { name: 'Company Profile', href: '/dashboard/profile', icon: Building },
];

const adminNavItems = [
  { name: 'Dashboard', href: '/dashboard', icon: Home },
  { name: 'Admin Panel', href: '/dashboard/admin', icon: Shield },
  { name: 'Profile', href: '/dashboard/profile', icon: UserIcon },
];

export function SidebarNav({ user }: { user: User }) {
  const pathname = usePathname();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleSignOut = async () => {
    try {
      await firebaseSignOut(auth);
      toast({ title: 'Signed Out', description: 'You have been successfully signed out.' });
      router.push('/login');
    } catch (error) {
      toast({ variant: 'destructive', title: 'Sign Out Failed', description: 'Could not sign out. Please try again.' });
    }
  };

  const getInitials = (name: string) => name?.split(' ').map(n => n[0]).join('').toUpperCase() || '';

  let navItems = studentNavItems;
  if (user.role === 'company') {
    navItems = companyNavItems;
  } else if (user.role === 'admin') {
    navItems = adminNavItems;
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
        <Logo />
      </div>
      <div className="flex-1 overflow-auto">
        <div className="p-4 space-y-3 border-b">
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9">
              <AvatarImage src={user.avatarUrl} alt={user.name} />
              <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium leading-none">{user.name}</p>
              <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
            </div>
          </div>
        </div>
        <nav className="grid items-start px-2 py-4 text-sm font-medium lg:px-4 gap-1">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                pathname.startsWith(item.href) && item.href !== '/dashboard' && 'bg-muted text-primary',
                pathname === item.href && item.href === '/dashboard' && 'bg-muted text-primary'
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.name}
            </Link>
          ))}
        </nav>
      </div>
      <div className="mt-auto p-4 border-t">
        <Button variant="ghost" size="sm" className="w-full justify-start" onClick={handleSignOut}>
          <LogOut className="mr-2 h-4 w-4" />
          Log Out
        </Button>
      </div>
    </div>
  );

  return (
    <>
      <div className="hidden border-r bg-muted/40 md:block">
        {sidebarContent}
      </div>
      <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6 md:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="shrink-0">
              <PanelLeft className="h-5 w-5" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="flex flex-col p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>Main Menu</SheetTitle>
              <SheetDescription>
                Contains navigation links for dashboard, profile, and other sections.
              </SheetDescription>
            </SheetHeader>
            {sidebarContent}
          </SheetContent>
        </Sheet>
        <div className='flex-1'>
          <h1 className="font-semibold text-lg">{navItems.find((item) => pathname.startsWith(item.href))?.name}</h1>
        </div>
      </header>
    </>
  );
}
