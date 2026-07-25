import type {
  AchievementType,
  Difficulty,
  FeaturedFeatureType,
  MediaType,
  MetricKey,
  ProjectRoleType,
  ProjectStatus,
  ShareChannel,
  SkillCategory,
  TechnologyCategory,
} from "@prisma/client";

export const PROJECT_CATEGORIES = [
  "Web App",
  "Mobile App",
  "API / Backend Service",
  "Data / ML Pipeline",
  "AI Product",
  "Developer Tool",
  "CLI Tool",
  "Browser Extension",
  "Open Source Library",
  "DevOps / Infrastructure",
  "Game",
  "E-commerce",
  "Fintech",
  "Other",
] as const;

export const STATUS_META: Record<ProjectStatus, { label: string; description: string; color: string; bg: string }> = {
  IDEA: { label: "Idea", description: "Concept stage, not yet built", color: "var(--color-status-idea)", bg: "var(--color-status-idea-bg)" },
  PROTOTYPE: { label: "Prototype", description: "Working proof of concept", color: "var(--color-status-prototype)", bg: "var(--color-status-prototype-bg)" },
  PRODUCTION: { label: "Production", description: "Live and used by real users", color: "var(--color-status-production)", bg: "var(--color-status-production-bg)" },
  MAINTAINED: { label: "Maintained", description: "Live, stable, actively maintained", color: "var(--color-status-maintained)", bg: "var(--color-status-maintained-bg)" },
  ARCHIVED: { label: "Archived", description: "No longer active", color: "var(--color-status-archived)", bg: "var(--color-status-archived-bg)" },
};

export const STATUS_ORDER: ProjectStatus[] = ["IDEA", "PROTOTYPE", "PRODUCTION", "MAINTAINED", "ARCHIVED"];

export const DIFFICULTY_META: Record<Difficulty, { label: string; level: number; description: string }> = {
  BEGINNER: { label: "Beginner", level: 1, description: "Fundamentals, guided tutorials" },
  INTERMEDIATE: { label: "Intermediate", level: 2, description: "Independent build, moderate complexity" },
  ADVANCED: { label: "Advanced", level: 3, description: "Non-trivial architecture and trade-offs" },
  EXPERT: { label: "Expert", level: 4, description: "Deep systems complexity at scale" },
};

export const DIFFICULTY_ORDER: Difficulty[] = ["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"];

export const ROLE_TYPE_META: Record<ProjectRoleType, { label: string; description: string }> = {
  SOLO: { label: "Solo", description: "Built independently" },
  TEAM: { label: "Team", description: "Built with a team" },
  OPEN_SOURCE: { label: "Open Source", description: "Community-driven open source project" },
  COMPANY: { label: "Company", description: "Built as part of a company" },
};

export const MEDIA_TYPE_META: Record<MediaType, { label: string; description: string }> = {
  COVER: { label: "Cover Image", description: "Primary image shown in cards and hero" },
  GALLERY: { label: "Gallery", description: "Screenshots and supporting visuals" },
  ARCHITECTURE_DIAGRAM: { label: "Architecture Diagram", description: "System design or data flow diagram" },
  DEMO_GIF: { label: "Demo GIF", description: "Short looping product demo" },
  SCREEN_RECORDING: { label: "Screen Recording", description: "Recorded walkthrough video" },
  VIDEO_UPLOAD: { label: "Video Upload", description: "Uploaded demo video" },
};

export const METRIC_META: Record<MetricKey, { label: string; unit?: string; placeholder: string }> = {
  MAU: { label: "Monthly Active Users", placeholder: "e.g. 12,400" },
  DAU: { label: "Daily Active Users", placeholder: "e.g. 1,800" },
  REQUESTS_PER_DAY: { label: "Requests / Day", placeholder: "e.g. 250,000" },
  RESPONSE_TIME_MS: { label: "Avg. Response Time", unit: "ms", placeholder: "e.g. 120" },
  GITHUB_STARS: { label: "GitHub Stars", placeholder: "e.g. 340" },
  FORKS: { label: "Forks", placeholder: "e.g. 42" },
  DOWNLOADS: { label: "Downloads", placeholder: "e.g. 15,000" },
  CONTRIBUTORS: { label: "Contributors", placeholder: "e.g. 8" },
  LOC: { label: "Lines of Code", placeholder: "e.g. 24,000" },
  COMMITS: { label: "Commits", placeholder: "e.g. 612" },
  PULL_REQUESTS: { label: "Pull Requests", placeholder: "e.g. 95" },
  ISSUES_CLOSED: { label: "Issues Closed", placeholder: "e.g. 71" },
};

export const ACHIEVEMENT_TYPE_META: Record<AchievementType, { label: string }> = {
  AWARD: { label: "Award" },
  HACKATHON: { label: "Hackathon" },
  OPEN_SOURCE: { label: "Open Source" },
  RESEARCH: { label: "Research" },
  PATENT: { label: "Patent" },
  PUBLICATION: { label: "Publication" },
};

export const FEATURED_FEATURE_META: Record<FeaturedFeatureType, { label: string; description: string }> = {
  MOST_CHALLENGING: { label: "Most Challenging Feature", description: "The hardest problem to solve" },
  MOST_INNOVATIVE: { label: "Most Innovative Feature", description: "The most original or creative solution" },
  FAVORITE: { label: "Favorite Feature", description: "What you're most proud of" },
};

export const SKILL_CATEGORY_META: Record<SkillCategory, { label: string }> = {
  PROGRAMMING_LANGUAGE: { label: "Programming Languages" },
  FRAMEWORK: { label: "Frameworks" },
  BACKEND: { label: "Backend" },
  FRONTEND: { label: "Frontend" },
  CLOUD: { label: "Cloud" },
  DEVOPS: { label: "DevOps" },
  AI: { label: "AI" },
  ML: { label: "ML" },
  DATABASE: { label: "Database" },
  TESTING: { label: "Testing" },
  SECURITY: { label: "Security" },
  ARCHITECTURE: { label: "Architecture" },
};

export const TECHNOLOGY_CATEGORY_META: Record<TechnologyCategory, { label: string }> = {
  LANGUAGE: { label: "Languages" },
  FRAMEWORK: { label: "Frameworks" },
  CLOUD: { label: "Cloud" },
  DATABASE: { label: "Databases" },
  TOOL: { label: "Tools" },
};

export const SHARE_CHANNEL_META: Record<ShareChannel, { label: string }> = {
  LINK_COPY: { label: "Link copied" },
  LINKEDIN: { label: "LinkedIn" },
  TWITTER: { label: "X / Twitter" },
  EMAIL: { label: "Email" },
  OTHER: { label: "Other" },
};

export const WIZARD_STEPS = [
  { key: "general", label: "General", description: "Title, category, status, role" },
  { key: "media", label: "Media", description: "Cover, gallery, video" },
  { key: "technical", label: "Technical", description: "Story, architecture, stack" },
  { key: "metrics", label: "Metrics", description: "Impact and traction" },
  { key: "skills", label: "Skills", description: "Skills, achievements, features" },
  { key: "review", label: "Review", description: "Publish or save as draft" },
] as const;

export type WizardStepKey = (typeof WIZARD_STEPS)[number]["key"];

export const DEFAULT_PAGE_SIZE = 12;

export const ALLOWED_EMBED_HOSTS = ["youtube.com", "www.youtube.com", "youtu.be", "vimeo.com", "player.vimeo.com"];
