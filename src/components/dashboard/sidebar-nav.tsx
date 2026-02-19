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
  PlusCircle,
  Users,
  MessageSquare,
} from 'lucide-react';
import { User } from '@/lib/types';
import { UserNav } from '../layout/user-nav';
import { Logo } from '../logo';
import { cn } from '@/lib/utils';
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Button } from '../ui/button';

interface SidebarNavProps {
  user: User;
}

const studentNav = [
  { name: 'Dashboard', href: '/dashboard', icon: Home },
  { name: 'Internships', href: '/dashboard/internships', icon: Briefcase },
  { name: 'Applications', href: '/dashboard/applications', icon: FileText },
  { name: 'Profile', href: '/dashboard/profile', icon: UserIcon },
];

const companyNav = [
  { name: 'Dashboard', href: '/dashboard', icon: Home },
  { name: 'Internships', href: '/dashboard/internships', icon: Briefcase },
  { name: 'Applicants', href: '/dashboard/applicants', icon: Users },
  { name: 'Messages', href: '/dashboard/messages', icon: MessageSquare },
  { name: 'Company Profile', href: '/dashboard/profile', icon: Building },
];

const adminNav = [
  { name: 'Dashboard', href: '/dashboard', icon: Home },
  { name: 'Admin Panel', href: '/dashboard/admin', icon: Shield },
];

export function SidebarNav({ user }: SidebarNavProps) {
  const pathname = usePathname();
  let navItems = studentNav;
  if (user.role === 'company') {
    navItems = companyNav;
  } else if (user.role === 'admin') {
    navItems = adminNav;
  }
  
  const navLinks = (
    <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
      {navItems.map((item) => (
        <Link
          key={item.name}
          href={item.href}
          className={cn(
            'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
            pathname === item.href && 'bg-muted text-primary'
          )}
        >
          <item.icon className="h-4 w-4" />
          {item.name}
        </Link>
      ))}
    </nav>
  );

  return (
    <>
      <div className="hidden border-r bg-muted/40 md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Logo />
          </div>
          <div className="flex-1 overflow-auto py-2">
            {navLinks}
          </div>
          <div className="mt-auto p-4">
            <UserNav user={user} />
          </div>
        </div>
      </div>
      <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6 md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="shrink-0"
              >
                <PanelLeft className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col p-0">
              <SheetHeader className="sr-only">
                <SheetTitle>Navigation Menu</SheetTitle>
                <SheetDescription>Use the links to navigate the dashboard.</SheetDescription>
              </SheetHeader>
              <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
                 <Logo />
              </div>
               <div className="flex-1 overflow-auto py-2">
                {navLinks}
               </div>
               <div className="mt-auto p-4">
                <UserNav user={user} />
              </div>
            </SheetContent>
          </Sheet>
          <div className='flex-1'>
            <h1 className="font-semibold text-lg">{navItems.find((item) => item.href === pathname)?.name}</h1>
          </div>
        </header>
    </>
  );
}
