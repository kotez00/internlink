import { Briefcase } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export function Logo({ className, showText = true }: { className?: string, showText?: boolean }) {
  return (
    <Link href="/" className={cn("flex items-center gap-3 font-headline text-lg font-bold", className)}>
      <div className="rounded-md bg-primary p-1.5 text-primary-foreground">
        <Briefcase className="h-5 w-5" />
      </div>
      {showText && <span className="group-data-[state=collapsed]/sidebar-wrapper:hidden">InternLink</span>}
    </Link>
  );
}
