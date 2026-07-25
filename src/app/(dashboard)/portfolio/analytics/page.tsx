import Link from "next/link";
import { Bookmark, Briefcase, Clock, Eye, Share2, Users2 } from "lucide-react";
import { getCurrentUser } from "@/server/auth";
import { getOwnerAnalytics } from "@/server/services/analytics.service";
import { StatTile } from "@/components/ui/stat-tile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ViewsChart } from "@/components/portfolio/analytics/views-chart";
import { formatCompactNumber, readingTimeLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const user = await getCurrentUser();
  const { projects, totals, dailySeries } = await getOwnerAnalytics(user.id, 30);

  const publishedProjects = projects.filter((p) => p.published);

  return (
    <div className="flex flex-col gap-8 pb-16">
      <div>
        <h1 className="text-[20px] font-semibold tracking-tight text-text">Analytics</h1>
        <p className="mt-1 text-[13px] text-text-secondary">Last 30 days, across all published projects.</p>
      </div>

      {publishedProjects.length === 0 ? (
        <EmptyState title="No analytics yet" description="Publish a project to start collecting views, bookmarks, and recruiter interest." />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <StatTile label="Views" value={formatCompactNumber(totals.views)} icon={Eye} />
            <StatTile label="Unique Visitors" value={formatCompactNumber(totals.uniqueVisitors)} icon={Users2} />
            <StatTile label="Bookmarks" value={formatCompactNumber(totals.bookmarks)} icon={Bookmark} />
            <StatTile label="Shares" value={formatCompactNumber(totals.shares)} icon={Share2} />
            <StatTile label="Recruiter Visits" value={formatCompactNumber(totals.recruiterVisits)} icon={Briefcase} />
            <StatTile label="Avg. Read Time" value={readingTimeLabel(totals.avgReadTimeSeconds)} icon={Clock} />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Views over time</CardTitle>
            </CardHeader>
            <CardContent>
              <ViewsChart data={dailySeries} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Per-project breakdown</CardTitle>
            </CardHeader>
            <CardContent className="px-0! py-0!">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-border text-[11.5px] uppercase tracking-wide text-text-tertiary">
                      <th className="px-5 py-2.5 font-medium">Project</th>
                      <th className="px-5 py-2.5 font-medium">Views (30d)</th>
                      <th className="px-5 py-2.5 font-medium">Total views</th>
                      <th className="px-5 py-2.5 font-medium">Bookmarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((project) => (
                      <tr key={project.id} className="border-b border-border last:border-0">
                        <td className="px-5 py-2.5">
                          <Link href={`/portfolio/projects/${project.id}`} className="font-medium text-text hover:text-accent">
                            {project.title}
                          </Link>
                          {!project.published && <span className="ml-2 text-[11px] text-text-tertiary">Draft</span>}
                        </td>
                        <td className="px-5 py-2.5 tabular-nums text-text-secondary">{project.recentViews}</td>
                        <td className="px-5 py-2.5 tabular-nums text-text-secondary">{project.viewCount}</td>
                        <td className="px-5 py-2.5 tabular-nums text-text-secondary">{project.bookmarkCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
