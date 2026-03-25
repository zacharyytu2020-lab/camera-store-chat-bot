import Link from "next/link"
import { Button } from "@/components/ui/button"
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs"

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-24 bg-gradient-to-b from-background to-muted">
      <div className="absolute top-4 right-4">
        <SignedIn>
          <UserButton afterSignOutUrl="/" />
        </SignedIn>
      </div>
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex flex-col gap-8">
        <h1 className="text-4xl font-bold tracking-tight text-center sm:text-6xl">
          Chat Bot UI
        </h1>
        <p className="text-xl text-muted-foreground text-center max-w-2xl">
          A high-quality chat interface built with Next.js, Tailwind CSS, and Shadcn UI.
          Featuring a complete authentication layout and a responsive chat dashboard.
        </p>

        <div className="flex gap-4 mt-8">
          <SignedOut>
            <Link href="/auth">
              <Button size="lg">Sign In</Button>
            </Link>
          </SignedOut>
          <SignedIn>
            <Link href="/chat">
              <Button size="lg" variant="default">Go to Chat Interface</Button>
            </Link>
          </SignedIn>
        </div>
      </div>

      <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <h2 className="text-2xl font-bold mb-2">Auth UI</h2>
          <p className="text-muted-foreground mb-4">Complete login and sign up forms with social auth buttons and toggle states.</p>
        </div>
        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <h2 className="text-2xl font-bold mb-2">Chat UI</h2>
          <p className="text-muted-foreground mb-4">Responsive sidebar, message history, auto-growing input, and mobile drawer support.</p>
        </div>
      </div>
    </div>
  )
}
