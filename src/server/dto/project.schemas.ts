import { z } from "zod";

export const projectStatusEnum = z.enum(["IDEA", "PROTOTYPE", "PRODUCTION", "MAINTAINED", "ARCHIVED"]);
export const projectRoleTypeEnum = z.enum(["SOLO", "TEAM", "OPEN_SOURCE", "COMPANY"]);
export const difficultyEnum = z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"]);
export const githubVisibilityEnum = z.enum(["PUBLIC", "PRIVATE"]);
export const metricKeyEnum = z.enum([
  "MAU",
  "DAU",
  "REQUESTS_PER_DAY",
  "RESPONSE_TIME_MS",
  "GITHUB_STARS",
  "FORKS",
  "DOWNLOADS",
  "CONTRIBUTORS",
  "LOC",
  "COMMITS",
  "PULL_REQUESTS",
  "ISSUES_CLOSED",
]);
export const achievementTypeEnum = z.enum(["AWARD", "HACKATHON", "OPEN_SOURCE", "RESEARCH", "PATENT", "PUBLICATION"]);
export const featuredFeatureTypeEnum = z.enum(["MOST_CHALLENGING", "MOST_INNOVATIVE", "FAVORITE"]);
export const shareChannelEnum = z.enum(["LINK_COPY", "LINKEDIN", "TWITTER", "EMAIL", "OTHER"]);

const longText = z.string().max(6000).optional().nullable();

export const projectCoreSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(120),
  tagline: z.string().max(140).optional().nullable(),
  summary: z.string().max(280).optional().nullable(),
  category: z.string().max(60).optional().nullable(),
  subcategory: z.string().max(60).optional().nullable(),
  status: projectStatusEnum.optional(),
  roleType: projectRoleTypeEnum.optional(),
  teamSize: z.coerce.number().int().min(1).max(1000).optional().nullable(),
  contributionLevel: z.string().max(80).optional().nullable(),
  difficulty: difficultyEnum.optional().nullable(),
  startDate: z.coerce.date().optional().nullable(),
  endDate: z.coerce.date().optional().nullable(),
  isOngoing: z.boolean().optional(),
  architectureStyle: z.string().max(100).optional().nullable(),
  descriptionJson: z.unknown().optional().nullable(),
  descriptionHtml: z.string().max(50000).optional().nullable(),
  problemStatement: longText,
  technicalChallenges: longText,
  architectureNotes: longText,
  databaseDesignNotes: longText,
  authenticationNotes: longText,
  cachingNotes: longText,
  scalingNotes: longText,
  interestingDecisions: longText,
  testingNotes: longText,
  deploymentNotes: longText,
  lessonsLearned: longText,
  futureImprovements: longText,
});

export const createProjectSchema = projectCoreSchema;
export const updateProjectSchema = projectCoreSchema.partial().refine((data) => {
  if (data.startDate && data.endDate) return data.endDate >= data.startDate;
  return true;
}, { message: "End date must be after start date", path: ["endDate"] });

export const technologyIdsSchema = z.object({ technologyIds: z.array(z.string().min(1)).max(30) });
export const skillIdsSchema = z.object({ skillIds: z.array(z.string().min(1)).max(30) });

export const metricsSchema = z.object({
  metrics: z
    .array(
      z.object({
        key: metricKeyEnum,
        value: z.string().min(1).max(40),
      }),
    )
    .max(12),
});

export const githubSchema = z
  .object({
    repoUrl: z.string().url().max(300),
    githubUsername: z.string().min(1).max(80),
    visibility: githubVisibilityEnum,
    primaryLanguage: z.string().max(40).optional().nullable(),
    starsCount: z.coerce.number().int().min(0).optional().nullable(),
    forksCount: z.coerce.number().int().min(0).optional().nullable(),
    commitCount: z.coerce.number().int().min(0).optional().nullable(),
    contributorsCount: z.coerce.number().int().min(0).optional().nullable(),
    lastCommitAt: z.coerce.date().optional().nullable(),
  })
  .nullable();

export const featuredFeaturesSchema = z.object({
  featuredFeatures: z
    .array(
      z.object({
        type: featuredFeatureTypeEnum,
        title: z.string().min(1).max(120),
        description: z.string().max(600).optional().nullable(),
      }),
    )
    .max(3)
    .refine((items) => new Set(items.map((i) => i.type)).size === items.length, "Each feature type can only be used once"),
});

export const achievementsSchema = z.object({
  achievements: z
    .array(
      z.object({
        type: achievementTypeEnum,
        title: z.string().min(1).max(120),
        issuer: z.string().max(120).optional().nullable(),
        achievedAt: z.coerce.date().optional().nullable(),
        url: z.string().url().max(300).optional().nullable(),
        description: z.string().max(400).optional().nullable(),
      }),
    )
    .max(20),
});

export const milestonesSchema = z.object({
  milestones: z
    .array(
      z.object({
        title: z.string().min(1).max(120),
        date: z.coerce.date(),
        description: z.string().max(400).optional().nullable(),
      }),
    )
    .max(30),
});

export const mediaOrderSchema = z.object({
  items: z.array(z.object({ id: z.string().min(1), order: z.number().int().min(0) })).min(1).max(50),
});

export const mediaEmbedSchema = z.object({
  type: z.enum(["DEMO_GIF", "SCREEN_RECORDING", "VIDEO_UPLOAD", "GALLERY", "ARCHITECTURE_DIAGRAM"]).optional(),
  url: z.string().url(),
  altText: z.string().max(160).optional(),
  caption: z.string().max(240).optional(),
});

export const mediaPatchSchema = z.object({
  altText: z.string().max(160).optional().nullable(),
  caption: z.string().max(240).optional().nullable(),
  type: z.enum(["COVER", "GALLERY", "ARCHITECTURE_DIAGRAM", "DEMO_GIF", "SCREEN_RECORDING", "VIDEO_UPLOAD"]).optional(),
});

export const recordViewSchema = z.object({
  sessionId: z.string().min(6).max(80),
  readTimeSeconds: z.coerce.number().int().min(0).max(3600).optional(),
});

export const shareSchema = z.object({ channel: shareChannelEnum });

export const searchQuerySchema = z.object({
  q: z.string().max(120).optional(),
  category: z.string().max(60).optional(),
  difficulty: difficultyEnum.optional(),
  technology: z.array(z.string()).optional(),
  skill: z.array(z.string()).optional(),
  language: z.string().optional(),
  database: z.string().optional(),
  cloud: z.string().optional(),
  framework: z.string().optional(),
  ai: z.coerce.boolean().optional(),
  openSource: z.coerce.boolean().optional(),
  sort: z.enum(["recent", "popular", "difficulty", "oldest"]).default("recent"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});
