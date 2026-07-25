import Link from "next/link";
import type {
  Achievement,
  Difficulty,
  FeaturedFeature,
  Media,
  ProjectGithub,
  ProjectMetric,
  ProjectMilestone,
  ProjectRoleType,
  ProjectStatus,
  Skill,
  Technology,
} from "@prisma/client";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { HeroSection } from "@/components/portfolio/details/hero-section";
import { RecruiterSummaryPanel } from "@/components/portfolio/details/recruiter-summary-panel";
import { NotesSection, NotesGrid } from "@/components/portfolio/details/notes-section";
import { MediaGallery } from "@/components/portfolio/details/media-gallery";
import { DemoVideoSection } from "@/components/portfolio/details/demo-video";
import { Timeline } from "@/components/portfolio/details/timeline";
import { MetricsGrid } from "@/components/portfolio/details/metrics-grid";
import { GithubPanel } from "@/components/portfolio/details/github-panel";
import { SkillsPanel, FeaturedFeaturesPanel, AchievementsPanel } from "@/components/portfolio/details/skills-panel";
import { BookmarkButton } from "@/components/portfolio/details/bookmark-button";
import { ShareButton } from "@/components/portfolio/details/share-button";
import { ViewTracker } from "@/components/portfolio/details/view-tracker";
import type { buildRecruiterSummary } from "@/server/dto/project.serializers";

export type DetailsProject = {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  status: ProjectStatus;
  difficulty: Difficulty | null;
  roleType: ProjectRoleType;
  teamSize: number | null;
  startDate: Date | string | null;
  endDate: Date | string | null;
  isOngoing: boolean;
  architectureStyle: string | null;
  descriptionHtml: string | null;
  problemStatement: string | null;
  technicalChallenges: string | null;
  architectureNotes: string | null;
  databaseDesignNotes: string | null;
  authenticationNotes: string | null;
  cachingNotes: string | null;
  scalingNotes: string | null;
  interestingDecisions: string | null;
  testingNotes: string | null;
  deploymentNotes: string | null;
  lessonsLearned: string | null;
  futureImprovements: string | null;
  coverMedia: Media | null;
  media: Media[];
  metrics: ProjectMetric[];
  github: (Omit<ProjectGithub, "repoUrl"> & { repoUrl: string | null }) | null;
  featuredFeatures: FeaturedFeature[];
  achievements: Achievement[];
  milestones: ProjectMilestone[];
  technologies: Technology[];
  skills: Skill[];
  owner: { id: string; name: string; username: string; avatarUrl: string | null; headline: string | null; bio?: string | null };
  published: boolean;
};

type ViewerMode = "owner" | "public" | "recruiter";

export function ProjectDetailsView({
  project,
  mode,
  bookmarked,
  recruiterSummary,
}: {
  project: DetailsProject;
  mode: ViewerMode;
  bookmarked?: boolean;
  recruiterSummary?: ReturnType<typeof buildRecruiterSummary>;
}) {
  const architectureDiagram = project.media.find((m) => m.type === "ARCHITECTURE_DIAGRAM") ?? null;
  const galleryItems = project.media.filter((m) => m.type === "GALLERY");

  return (
    <div className="mx-auto max-w-content px-4 pb-20 pt-6 sm:px-6">
      {mode !== "owner" && <ViewTracker projectId={project.id} />}

      {!project.published && mode === "owner" && (
        <div className="mb-5 rounded-md border border-dashed border-border bg-bg-subtle px-4 py-2.5 text-[12.5px] text-text-secondary">
          This project is unpublished — only you can see this page.
        </div>
      )}

      <HeroSection
        title={project.title}
        tagline={project.tagline}
        coverMedia={project.coverMedia}
        status={project.status}
        difficulty={project.difficulty}
        roleType={project.roleType}
        teamSize={project.teamSize}
        startDate={project.startDate}
        endDate={project.endDate}
        isOngoing={project.isOngoing}
        technologies={project.technologies}
        actions={
          mode === "owner" ? (
            <Button asChild variant="primary" size="md">
              <Link href={`/portfolio/projects/${project.id}/edit`}>
                <Pencil className="size-3.5" />
                Edit
              </Link>
            </Button>
          ) : (
            <>
              {mode === "recruiter" && <BookmarkButton projectId={project.id} initialBookmarked={Boolean(bookmarked)} />}
              <ShareButton projectId={project.id} />
            </>
          )
        }
      />

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex flex-col gap-5">
          {mode === "recruiter" && recruiterSummary && <RecruiterSummaryPanel summary={recruiterSummary} />}

          {project.descriptionHtml && (
            <Card>
              <CardHeader>
                <CardTitle>Project Story</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose-content" dangerouslySetInnerHTML={{ __html: project.descriptionHtml }} />
              </CardContent>
            </Card>
          )}

          <NotesSection title="Problem Statement" text={project.problemStatement} />
          <NotesSection title="Technical Challenges" text={project.technicalChallenges} />

          {(project.architectureStyle || project.architectureNotes || architectureDiagram) && (
            <Card>
              <CardHeader>
                <CardTitle>Architecture</CardTitle>
                {project.architectureStyle && (
                  <span className="rounded-sm border border-border bg-bg-subtle px-2 py-0.5 text-[12px] font-medium text-text-secondary">
                    {project.architectureStyle}
                  </span>
                )}
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {architectureDiagram && (
                  <div className="relative aspect-video w-full overflow-hidden rounded-md border border-border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={architectureDiagram.url} alt="Architecture diagram" className="size-full object-contain" />
                  </div>
                )}
                {project.architectureNotes && <p className="text-[13.5px] leading-relaxed text-text-secondary">{project.architectureNotes}</p>}
              </CardContent>
            </Card>
          )}

          <NotesGrid
            items={[
              { title: "Database Design", text: project.databaseDesignNotes },
              { title: "Authentication", text: project.authenticationNotes },
              { title: "Caching", text: project.cachingNotes },
              { title: "Scaling", text: project.scalingNotes },
            ]}
          />

          <MediaGallery items={galleryItems} />
          <DemoVideoSection items={project.media} />
          <Timeline milestones={project.milestones} />

          <NotesSection title="Interesting Decisions" text={project.interestingDecisions} />
          <NotesGrid
            items={[
              { title: "Testing", text: project.testingNotes },
              { title: "Deployment", text: project.deploymentNotes },
            ]}
          />
          <NotesSection title="Lessons Learned" text={project.lessonsLearned} />
          <NotesSection title="Future Improvements" text={project.futureImprovements} />

          <FeaturedFeaturesPanel features={project.featuredFeatures} />
          <AchievementsPanel achievements={project.achievements} />
          <SkillsPanel skills={project.skills} />
        </div>

        <div className="flex flex-col gap-5">
          <MetricsGrid metrics={project.metrics} />
          <GithubPanel github={project.github} />

          {mode !== "owner" && (
            <Card>
              <CardContent className="pt-4">
                <Link href={`/p/${project.owner.username}`} className="flex items-center gap-3">
                  <Avatar name={project.owner.name} src={project.owner.avatarUrl} size="lg" />
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-semibold text-text">{project.owner.name}</p>
                    {project.owner.headline && <p className="truncate text-[12px] text-text-secondary">{project.owner.headline}</p>}
                  </div>
                </Link>
                <Button asChild variant="secondary" size="sm" className="mt-3 w-full justify-center">
                  <Link href={`/p/${project.owner.username}`}>View full portfolio</Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
