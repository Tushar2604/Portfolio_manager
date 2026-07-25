import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MapPin, Award } from "lucide-react";
import { getPublicPortfolio } from "@/server/services/portfolio.service";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ProjectCard } from "@/components/portfolio/project-card";
import { ACHIEVEMENT_TYPE_META } from "@/lib/constants";
import { formatCompactNumber, formatFullDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  try {
    const portfolio = await getPublicPortfolio(username);
    return {
      title: `${portfolio.user.name} — Portfolio`,
      description: portfolio.user.headline ?? undefined,
    };
  } catch {
    return { title: "Portfolio not found" };
  }
}

export default async function PublicPortfolioPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;

  let portfolio;
  try {
    portfolio = await getPublicPortfolio(username);
  } catch {
    notFound();
  }

  const { user, stats, projects, topSkills, achievements } = portfolio;

  return (
    <div className="mx-auto max-w-content px-4 py-10 pb-20 sm:px-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <Avatar name={user.name} src={user.avatarUrl} size="xl" />
          <div>
            <h1 className="text-[22px] font-semibold tracking-tight text-text">{user.name}</h1>
            {user.headline && <p className="mt-0.5 text-[14px] text-text-secondary">{user.headline}</p>}
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[12.5px] text-text-tertiary">
              {user.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="size-3.5" />
                  {user.location}
                </span>
              )}
              <span>{stats.publishedProjects} published projects</span>
              <span>{formatCompactNumber(stats.totalViews)} total views</span>
            </div>
          </div>
        </div>
      </div>

      {user.bio && <p className="mt-6 max-w-2xl text-[13.5px] leading-relaxed text-text-secondary">{user.bio}</p>}

      {topSkills.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-1.5">
          {topSkills.slice(0, 16).map((skill) => (
            <Badge key={skill.id} tone="neutral">
              {skill.name}
            </Badge>
          ))}
        </div>
      )}

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div>
          <h2 className="mb-4 text-[15px] font-semibold text-text">Projects</h2>
          {projects.length === 0 ? (
            <EmptyState title="No published projects yet" description="Check back soon." />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} showOwner={false} />
              ))}
            </div>
          )}
        </div>

        {achievements.length > 0 && (
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="size-3.5 text-text-tertiary" />
                  Achievements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col divide-y divide-border">
                  {achievements.map((a) => (
                    <div key={a.id} className="py-2.5 first:pt-0 last:pb-0">
                      <p className="text-[13px] font-medium text-text">{a.title}</p>
                      <p className="text-[12px] text-text-tertiary">
                        {a.project.title}
                        {a.achievedAt ? ` · ${formatFullDate(a.achievedAt)}` : ""}
                      </p>
                      <Badge tone="accent" className="mt-1.5">
                        {ACHIEVEMENT_TYPE_META[a.type].label}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
