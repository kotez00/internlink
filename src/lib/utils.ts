import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Validates if a URL is safe for use in an <a href={...}> attribute.
 * Only allows http:// and https:// protocols to prevent XSS via javascript: URIs.
 */
export function isValidSafeUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  const trimmedUrl = url.trim();
  return trimmedUrl.startsWith('http://') || trimmedUrl.startsWith('https://');
}
