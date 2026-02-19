'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import Image from 'next/image'
import Link from 'next/link'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en">
      <head>
        <title>Error - InternLink</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <style dangerouslySetInnerHTML={{ __html: `
          :root {
            --background: 210 40% 96.5%; --foreground: 224 71.4% 4.1%; --card: 210 40% 100%; --card-foreground: 224 71.4% 4.1%; --popover: 210 40% 100%; --popover-foreground: 224 71.4% 4.1%; --primary: 207 90% 68%; --primary-foreground: 210 20% 98%; --secondary: 210 40% 92%; --secondary-foreground: 224 71.4% 4.1%; --muted: 210 40% 92%; --muted-foreground: 225.9 5.3% 44.7%; --accent: 35 100% 58%; --accent-foreground: 26 83.3% 14.1%; --destructive: 0 84.2% 60.2%; --destructive-foreground: 210 20% 98%; --border: 215 27.9% 83.9%; --input: 215 27.9% 83.9%; --ring: 207 90% 54%; --radius: 0.5rem;
          }
          body { background-color: hsl(var(--background)); }
        `}} />
      </head>
      <body>
        <div className="flex min-h-screen items-center justify-center bg-background p-4 font-body">
          <Card className="w-full max-w-lg text-center">
            <CardHeader>
              <div className="mx-auto">
                <Image
                  src="https://picsum.photos/seed/error/128/128"
                  alt="Error illustration"
                  width={128}
                  height={128}
                  className="rounded-lg"
                  data-ai-hint="error illustration"
                />
              </div>
              <CardTitle className="mt-4 font-headline text-2xl">
                Something Went Wrong
              </CardTitle>
              <CardDescription>
                We're sorry, but an unexpected error occurred.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {process.env.NODE_ENV === 'development' && (
                <div className="mt-4 rounded-md bg-muted p-4 text-left text-sm">
                  <p className="font-semibold">Error Details:</p>
                  <pre className="mt-2 whitespace-pre-wrap font-mono text-xs">
                    {error.message}
                  </pre>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Button onClick={() => reset()}>
                Try Again
              </Button>
              <Button variant="outline" asChild>
                <Link href="/">
                  Go to Homepage
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </body>
    </html>
  )
}
