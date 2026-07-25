import Link from "next/link";
import { redirect } from "next/navigation";
import { BarChart3, LayoutGrid, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getPersona } from "@/server/auth";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const persona = await getPersona();
  if (persona !== "candidate") {
    redirect("/search");
  }

  return (
    <div className="mx-auto flex w-full max-w-content flex-1 flex-col gap-4 px-4 py-6 sm:px-6 md:flex-row md:gap-8">
      <aside className="hidden w-48 shrink-0 flex-col gap-6 md:flex">
        <Button asChild variant="primary" size="md" className="w-full justify-center">
          <Link href="/portfolio/projects/new">
            <Plus className="size-3.5" />
            New Project
          </Link>
        </Button>
        <nav className="flex flex-col gap-0.5">
          <SidebarLink href="/portfolio" icon={LayoutGrid} label="Dashboard" />
          <SidebarLink href="/portfolio/analytics" icon={BarChart3} label="Analytics" />
        </nav>
      </aside>
      <nav className="mb-2 flex items-center gap-1 md:hidden">
        <SidebarLink href="/portfolio" icon={LayoutGrid} label="Dashboard" />
        <SidebarLink href="/portfolio/analytics" icon={BarChart3} label="Analytics" />
      </nav>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}

function SidebarLink({ href, icon: Icon, label }: { href: string; icon: typeof LayoutGrid; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium text-text-secondary transition-fast hover:bg-surface-hover hover:text-text"
    >
      <Icon className="size-4" />
      {label}
    </Link>
  );
}
