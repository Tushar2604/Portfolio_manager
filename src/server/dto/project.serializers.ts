import { DIFFICULTY_META } from "@/lib/constants";
import type { ProjectCard, ProjectFull } from "@/server/repositories/project.repository";

function flattenSkills(project: ProjectFull | ProjectCard) {
  return project.skills.map((ps) => ps.skill);
}

function flattenTechnologies(project: ProjectFull | ProjectCard) {
  return project.technologies.map((pt) => pt.technology);
}

export function toProjectCardDTO(project: ProjectCard) {
  return {
    id: project.id,
    slug: project.slug,
    title: project.title,
    tagline: project.tagline,
    summary: project.summary,
    category: project.category,
    status: project.status,
    difficulty: project.difficulty,
    roleType: project.roleType,
    published: project.published,
    publishedAt: project.publishedAt,
    updatedAt: project.updatedAt,
    startDate: project.startDate,
    endDate: project.endDate,
    isOngoing: project.isOngoing,
    viewCount: project.viewCount,
    bookmarkCount: project.bookmarkCount,
    coverMedia: project.coverMedia,
    owner: project.owner,
    technologies: flattenTechnologies(project),
    skills: flattenSkills(project),
  };
}

export function toProjectOwnerDTO(project: ProjectFull) {
  return {
    ...project,
    technologies: flattenTechnologies(project),
    skills: flattenSkills(project),
    completeness: computeProjectCompleteness(project),
  };
}

export function toProjectPublicDTO(project: ProjectFull) {
  const { owner, github, ...rest } = project;
  return {
    ...rest,
    owner: { id: owner.id, name: owner.name, username: owner.username, avatarUrl: owner.avatarUrl, headline: owner.headline, bio: owner.bio },
    github: github ? { ...github, repoUrl: github.visibility === "PRIVATE" ? null : github.repoUrl } : null,
    technologies: flattenTechnologies(project),
    skills: flattenSkills(project),
  };
}

export function toProjectRecruiterDTO(project: ProjectFull) {
  const publicDto = toProjectPublicDTO(project);
  return {
    ...publicDto,
    recruiterSummary: buildRecruiterSummary(project),
  };
}

// ---------------------------------------------------------------------------
// Recruiter scoring heuristics
// ---------------------------------------------------------------------------

export function computeComplexityScore(project: ProjectFull): number {
  let score = 0;
  if (project.difficulty) score += DIFFICULTY_META[project.difficulty].level * 15; // up to 60

  const techCount = project.technologies.length;
  score += Math.min(10, techCount) * 2; // up to 20

  const documentedDepth = [project.architectureNotes, project.databaseDesignNotes, project.scalingNotes, project.cachingNotes].filter(
    (v) => v && v.trim().length > 0,
  ).length;
  score += documentedDepth * 5; // up to 20

  if (project.metrics.length > 0) score += 5;
  if (project.testingNotes && project.testingNotes.trim().length > 0) score += 5;

  return Math.max(0, Math.min(100, Math.round(score)));
}

export function estimateExperienceLevel(project: ProjectFull, complexityScore: number): string {
  if (project.difficulty === "EXPERT" || complexityScore >= 80) return "Senior / Staff level";
  if (project.difficulty === "ADVANCED" || complexityScore >= 55) return "Mid–Senior level";
  if (project.difficulty === "INTERMEDIATE" || complexityScore >= 30) return "Mid level";
  return "Junior / Learning level";
}

export function buildCodeQualityIndicators(project: ProjectFull) {
  return [
    { label: "Architecture documented", present: Boolean(project.architectureNotes?.trim()) },
    { label: "Database design documented", present: Boolean(project.databaseDesignNotes?.trim()) },
    { label: "Testing strategy documented", present: Boolean(project.testingNotes?.trim()) },
    { label: "Deployment process documented", present: Boolean(project.deploymentNotes?.trim()) },
    { label: "Scaling considerations documented", present: Boolean(project.scalingNotes?.trim()) },
    { label: "Traction metrics tracked", present: project.metrics.length > 0 },
    { label: "Public, inspectable repository", present: project.github?.visibility === "PUBLIC" },
  ];
}

export function buildRecruiterSummary(project: ProjectFull) {
  const complexityScore = computeComplexityScore(project);
  return {
    complexityScore,
    estimatedExperience: estimateExperienceLevel(project, complexityScore),
    contributionLevel: project.contributionLevel ?? (project.roleType === "SOLO" ? "Solo builder" : null),
    teamSize: project.teamSize,
    difficulty: project.difficulty,
    codeQualityIndicators: buildCodeQualityIndicators(project),
  };
}

// ---------------------------------------------------------------------------
// Profile / project completeness (drives dashboard "Portfolio Strength")
// ---------------------------------------------------------------------------

export function computeProjectCompleteness(project: ProjectFull): number {
  const checks = [
    Boolean(project.title?.trim()),
    Boolean(project.tagline?.trim()),
    Boolean(project.summary?.trim()),
    Boolean(project.category),
    Boolean(project.difficulty),
    Boolean(project.coverMediaId),
    project.media.filter((m) => m.type === "GALLERY").length > 0,
    Boolean(project.problemStatement?.trim()),
    Boolean(project.technicalChallenges?.trim()),
    project.technologies.length > 0,
    project.skills.length > 0,
    project.metrics.length > 0,
    Boolean(project.descriptionHtml?.trim()),
    Boolean(project.lessonsLearned?.trim()),
  ];
  const complete = checks.filter(Boolean).length;
  return Math.round((complete / checks.length) * 100);
}
