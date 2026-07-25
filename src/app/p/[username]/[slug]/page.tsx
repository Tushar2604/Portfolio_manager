import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentUser, getPersona } from "@/server/auth";
import { getPublicProjectBySlug } from "@/server/services/project.service";
import { toProjectPublicDTO, toProjectOwnerDTO, buildRecruiterSummary } from "@/server/dto/project.serializers";
import { findBookmark } from "@/server/repositories/engagement.repository";
import { ProjectDetailsView } from "@/components/portfolio/details/project-details-view";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ username: string; slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  try {
    const project = await getPublicProjectBySlug(slug);
    return {
      title: `${project.title} — ${project.owner.name}`,
      description: project.tagline ?? project.summary ?? undefined,
    };
  } catch {
    return { title: "Project not found" };
  }
}

export default async function PublicProjectPage({ params }: { params: Promise<{ username: string; slug: string }> }) {
  const { username, slug } = await params;

  let project;
  try {
    project = await getPublicProjectBySlug(slug);
  } catch {
    notFound();
  }
  if (project.owner.username !== username) notFound();

  const [viewer, persona] = await Promise.all([getCurrentUser(), getPersona()]);
  const isOwner = viewer.id === project.ownerId;
  const mode = isOwner ? "owner" : persona === "recruiter" ? "recruiter" : "public";

  const detailsProject = mode === "owner" ? toProjectOwnerDTO(project) : toProjectPublicDTO(project);
  const recruiterSummary = mode === "recruiter" ? buildRecruiterSummary(project) : undefined;
  const bookmark = mode === "recruiter" ? await findBookmark(project.id, viewer.id) : null;

  return <ProjectDetailsView project={detailsProject} mode={mode} bookmarked={Boolean(bookmark)} recruiterSummary={recruiterSummary} />;
}
