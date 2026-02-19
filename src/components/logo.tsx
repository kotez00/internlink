import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export function Logo({ className, imageClassName }: { className?: string, imageClassName?: string }) {
  return (
    <Link href="/" className={cn("flex items-center", className)}>
      <Image
        src="/assets/internlink_transparent.png"
        alt="InternLink Logo"
        width={120}
        height={120}
        className={cn("h-12 w-auto", imageClassName)}
        priority
      />
    </Link>
  );
}
