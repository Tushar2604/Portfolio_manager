import Link from "next/link";
import { Bookmark, Briefcase, Eye, FolderKanban, Plus, Sparkles } from "lucide-react";
import { getCurrentUser } from "@/server/auth";
import { getDashboardOverview } from "@/server/services/dashboard.service";
import { StatTile } from "@/components/ui/stat-tile";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { EmptyState } from "@/components/ui/empty-state";
import { OwnerProjectCard } from "@/components/portfolio/owner-project-card";
import { ProjectListTabs } from "@/components/portfolio/project-list-tabs";
import { formatCompactNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

function strengthLabel(score: number): string {
  if (score >= 80) return "Exceptional";
  if (score >= 60) return "Strong";
  if (score >= 35) return "Building momentum";
  return "Just getting started";
}

export default async function PortfolioDashboardPage() {
  const user = await getCurrentUser();
  const { stats, profileCompletion, portfolioStrength, projects } = await getDashboardOverview(user);
  const publishedProjects = projects.filter((p) => p.published);
  const draftProjects = projects.filter((p) => !p.published);

  return (
    <div className="flex flex-col gap-8 pb-16">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-text">Welcome back, {user.name.split(" ")[0]}</h1>
          <p className="mt-1 text-[13px] text-text-secondary">Here&apos;s how your portfolio is performing.</p>
        </div>
        <Button asChild variant="primary" size="md" className="sm:hidden">
          <Link href="/portfolio/projects/new">
            <Plus className="size-3.5" />
            New Project
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatTile label="My Projects" value={stats.totalProjects} icon={FolderKanban} />
        <StatTile label="Published" value={stats.published} icon={Sparkles} />
        <StatTile label="Drafts" value={stats.drafts} icon={FolderKanban} />
        <StatTile label="Total Views" value={formatCompactNumber(stats.totalViews)} icon={Eye} />
        <StatTile label="Recruiter Views (30d)" value={stats.recruiterViews30d} icon={Briefcase} />
        <StatTile label="Bookmarks" value={stats.bookmarks} icon={Bookmark} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Profile Completion</CardTitle>
              <CardDescription>A complete profile ranks higher in search.</CardDescription>
            </div>
            <span className="text-[20px] font-semibold tabular-nums text-text">{profileCompletion}%</span>
          </CardHeader>
          <CardContent>
            <ProgressBar value={profileCompletion} />
            <p className="mt-3 text-[12.5px] text-text-secondary">
              {profileCompletion < 100
                ? "Add a headline, bio, location, and publish at least 3 projects to reach 100%."
                : "Your profile is fully filled out."}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Portfolio Strength Score</CardTitle>
              <CardDescription>{strengthLabel(portfolioStrength)}</CardDescription>
            </div>
            <span className="text-[20px] font-semibold tabular-nums text-text">{portfolioStrength}</span>
          </CardHeader>
          <CardContent>
            <ProgressBar value={portfolioStrength} />
            <p className="mt-3 text-[12.5px] text-text-secondary">
              Based on project completeness, technology diversity, and engagement across your published work.
            </p>
          </CardContent>
        </Card>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[15px] font-semibold text-text">My Projects</h2>
          <Button asChild variant="secondary" size="sm" className="hidden sm:inline-flex">
            <Link href="/portfolio/projects/new">
              <Plus className="size-3.5" />
              New Project
            </Link>
          </Button>
        </div>

        {projects.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No projects yet"
            description="Create your first project to start building a portfolio recruiters can actually evaluate."
            action={
              <Button asChild variant="primary" size="md">
                <Link href="/portfolio/projects/new">
                  <Plus className="size-3.5" />
                  Create your first project
                </Link>
              </Button>
            }
          />
        ) : (
          <ProjectListTabs
            counts={{ all: projects.length, published: publishedProjects.length, drafts: draftProjects.length }}
            all={<div className="flex flex-col gap-3">{projects.map((p) => <OwnerProjectCard key={p.id} project={p} />)}</div>}
            published={<div className="flex flex-col gap-3">{publishedProjects.map((p) => <OwnerProjectCard key={p.id} project={p} />)}</div>}
            drafts={<div className="flex flex-col gap-3">{draftProjects.map((p) => <OwnerProjectCard key={p.id} project={p} />)}</div>}
          />
        )}
      </div>
    </div>
  );
}
