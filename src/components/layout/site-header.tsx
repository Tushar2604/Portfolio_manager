import Link from "next/link";
import { LayoutGrid, Search } from "lucide-react";
import { getCurrentUser, getPersona } from "@/server/auth";
import { Avatar } from "@/components/ui/avatar";
import { PersonaSwitcher } from "@/components/layout/persona-switcher";

export async function SiteHeader() {
  const [user, persona] = await Promise.all([getCurrentUser(), getPersona()]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-content items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3 sm:gap-6">
          <Link href={persona === "recruiter" ? "/search" : "/portfolio"} className="flex shrink-0 items-center gap-2">
            <span className="flex size-6 items-center justify-center rounded-md bg-accent text-[12px] font-bold text-text-on-accent">G</span>
            <span className="hidden text-[14px] font-semibold tracking-tight text-text min-[380px]:inline">GetItFixed</span>
          </Link>
          <nav className="flex items-center gap-0.5 sm:gap-1">
            {persona === "candidate" && (
              <Link
                href="/portfolio"
                className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[13px] font-medium text-text-secondary transition-fast hover:bg-surface-hover hover:text-text sm:px-2.5"
              >
                <LayoutGrid className="size-3.5" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
            )}
            <Link
              href="/search"
              className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[13px] font-medium text-text-secondary transition-fast hover:bg-surface-hover hover:text-text sm:px-2.5"
            >
              <Search className="size-3.5" />
              <span className="hidden sm:inline">Search</span>
            </Link>
            {persona === "candidate" && (
              <Link
                href={`/p/${user.username}`}
                className="flex items-center rounded-md px-2 py-1.5 text-[13px] font-medium text-text-secondary transition-fast hover:bg-surface-hover hover:text-text sm:px-2.5"
              >
                <span className="hidden sm:inline">Public portfolio</span>
                <span className="sm:hidden">Public</span>
              </Link>
            )}
          </nav>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <PersonaSwitcher persona={persona} />
          <Avatar name={user.name} src={user.avatarUrl} size="sm" />
        </div>
      </div>
    </header>
  );
}
