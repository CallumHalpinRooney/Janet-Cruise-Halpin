import Link from "next/link";
import { branding } from "@/config/branding";
import SignOutButton from "@/components/SignOutButton";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="no-print bg-brand text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="text-lg font-semibold tracking-tight">
              {branding.name}
            </span>
            <span className="hidden text-sm text-white/70 sm:inline">
              Compliance
            </span>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            {process.env.DEMO_MODE === "1" && (
              <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-ink">
                Demo data
              </span>
            )}
            <Link href="/" className="hover:text-accent">
              Dashboard
            </Link>
            <Link href="/clients/new" className="hover:text-accent">
              New client
            </Link>
            <SignOutButton />
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
      <footer className="no-print border-t border-black/5 py-6 text-center text-xs text-muted">
        {branding.productName} — internal tool. Risk assessment only, not a
        statement of compliance.
      </footer>
    </>
  );
}
