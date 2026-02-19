'use client';

import { usePathname } from 'next/navigation';
import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  SidebarContent,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/logo';
import { UserNav } from '../layout/user-nav';
import { User } from '@/lib/types';
import Link from 'next/link';
import {
  Briefcase,
  Building,
  FileText,
  Home,
  Shield,
  User as UserIcon,
} from 'lucide-react';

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
  { name: 'Profile', href: '/dashboard/profile', icon: Building },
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

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center justify-between group-data-[state=collapsed]/sidebar-wrapper:justify-center">
          <Logo />
          <SidebarTrigger className="group-data-[state=collapsed]/sidebar-wrapper:hidden" />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.name}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                tooltip={item.name}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.name}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <UserNav user={user} />
      </SidebarFooter>
    </Sidebar>
  );
}
