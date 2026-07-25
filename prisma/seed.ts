import type { AchievementType, MetricKey, SkillCategory, TechnologyCategory } from "@prisma/client";
import { buildStory } from "../src/server/content/rich-text";
import { renderDiagramPlaceholder, renderGradientPlaceholder } from "../src/server/media/placeholder";
import { storeImage } from "../src/server/media/storage";
import { slugify } from "../src/lib/utils";
import { prisma } from "../src/server/db";

// ---------------------------------------------------------------------------
// Taxonomies
// ---------------------------------------------------------------------------

const SKILLS: Array<{ name: string; category: SkillCategory }> = [
  ...["TypeScript", "JavaScript", "Python", "Go", "Rust", "Java", "C++", "SQL"].map((name) => ({ name, category: "PROGRAMMING_LANGUAGE" as const })),
  ...["React", "Next.js", "Vue", "Django", "FastAPI", "Spring Boot", "Express"].map((name) => ({ name, category: "FRAMEWORK" as const })),
  ...["REST API Design", "GraphQL", "Microservices", "Event-Driven Architecture", "Message Queues"].map((name) => ({ name, category: "BACKEND" as const })),
  ...["Responsive Design", "Accessibility", "State Management", "Design Systems"].map((name) => ({ name, category: "FRONTEND" as const })),
  ...["AWS", "GCP", "Azure", "Vercel", "Cloudflare"].map((name) => ({ name, category: "CLOUD" as const })),
  ...["Docker", "Kubernetes", "CI/CD", "Terraform", "GitHub Actions"].map((name) => ({ name, category: "DEVOPS" as const })),
  ...["LLM Integration", "Prompt Engineering", "RAG Pipelines", "Agentic Workflows"].map((name) => ({ name, category: "AI" as const })),
  ...["PyTorch", "TensorFlow", "Computer Vision", "Model Deployment"].map((name) => ({ name, category: "ML" as const })),
  ...["PostgreSQL", "Redis", "MongoDB", "Elasticsearch"].map((name) => ({ name, category: "DATABASE" as const })),
  ...["Unit Testing", "Integration Testing", "E2E Testing (Playwright)"].map((name) => ({ name, category: "TESTING" as const })),
  ...["Auth & Authorization", "OWASP Best Practices", "Secrets Management"].map((name) => ({ name, category: "SECURITY" as const })),
  ...["System Design", "Domain-Driven Design", "Scalability Planning"].map((name) => ({ name, category: "ARCHITECTURE" as const })),
];

const TECHNOLOGIES: Array<{ name: string; category: TechnologyCategory }> = [
  ...["TypeScript", "JavaScript", "Python", "Go", "Rust", "Java", "Swift", "Kotlin"].map((name) => ({ name, category: "LANGUAGE" as const })),
  ...["Next.js", "React", "Vue", "Nuxt", "Django", "FastAPI", "Spring Boot", "Express", "NestJS", "React Native", "Flutter"].map((name) => ({ name, category: "FRAMEWORK" as const })),
  ...["AWS", "Google Cloud Platform", "Microsoft Azure", "Vercel", "Cloudflare", "DigitalOcean"].map((name) => ({ name, category: "CLOUD" as const })),
  ...["PostgreSQL", "MySQL", "MongoDB", "Redis", "Elasticsearch", "DynamoDB", "SQLite"].map((name) => ({ name, category: "DATABASE" as const })),
  ...["Docker", "Kubernetes", "Terraform", "GitHub Actions", "Prisma", "Stripe API", "Sentry", "Datadog", "RabbitMQ", "Kafka", "Node.js"].map((name) => ({ name, category: "TOOL" as const })),
];

async function seedTaxonomies() {
  for (const skill of SKILLS) {
    await prisma.skill.upsert({
      where: { slug: slugify(skill.name) },
      update: {},
      create: { name: skill.name, slug: slugify(skill.name), category: skill.category },
    });
  }
  for (const tech of TECHNOLOGIES) {
    await prisma.technology.upsert({
      where: { slug: slugify(tech.name) },
      update: {},
      create: { name: tech.name, slug: slugify(tech.name), category: tech.category },
    });
  }
}

// ---------------------------------------------------------------------------
// Project definitions
// ---------------------------------------------------------------------------

type ProjectSeed = {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  category: string;
  subcategory: string;
  status: "IDEA" | "PROTOTYPE" | "PRODUCTION" | "MAINTAINED" | "ARCHIVED";
  roleType: "SOLO" | "TEAM" | "OPEN_SOURCE" | "COMPANY";
  teamSize?: number;
  contributionLevel?: string;
  difficulty: "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT";
  startDate: string;
  endDate?: string;
  isOngoing: boolean;
  architectureStyle: string;
  published: boolean;
  hue: number;
  story: { heading: string; paragraphs: string[] }[];
  problemStatement: string;
  technicalChallenges: string;
  architectureNotes: string;
  databaseDesignNotes: string;
  authenticationNotes: string;
  cachingNotes: string;
  scalingNotes: string;
  interestingDecisions: string;
  testingNotes: string;
  deploymentNotes: string;
  lessonsLearned: string;
  futureImprovements: string;
  technologies: string[];
  skills: string[];
  metrics: Partial<Record<MetricKey, string>>;
  github?: {
    repoUrl: string;
    githubUsername: string;
    visibility: "PUBLIC" | "PRIVATE";
    primaryLanguage: string;
    starsCount?: number;
    forksCount?: number;
    commitCount?: number;
    contributorsCount?: number;
    lastCommitAt: string;
  };
  featuredFeatures: { type: "MOST_CHALLENGING" | "MOST_INNOVATIVE" | "FAVORITE"; title: string; description: string }[];
  achievements: { type: AchievementType; title: string; issuer?: string; achievedAt?: string; description?: string }[];
  milestones: { title: string; date: string; description?: string }[];
  withDiagram: boolean;
  galleryCount: number;
};

const PROJECTS: ProjectSeed[] = [
  {
    slug: "pulse-realtime-analytics",
    title: "Pulse — Realtime Analytics Platform",
    tagline: "Realtime product analytics that doesn't fall over at 50k events/sec.",
    summary:
      "A realtime analytics platform ingesting high-volume clickstream events and powering live dashboards for 200+ customer teams.",
    category: "Web App",
    subcategory: "Analytics / SaaS",
    status: "PRODUCTION",
    roleType: "TEAM",
    teamSize: 4,
    contributionLevel: "Tech Lead",
    difficulty: "EXPERT",
    startDate: "2024-01-15",
    isOngoing: true,
    architectureStyle: "Event-driven microservices",
    published: true,
    hue: 214,
    story: [
      {
        heading: "Overview",
        paragraphs: [
          "Pulse is a realtime analytics platform built for product teams who need to see what users are doing right now, not tomorrow morning in a batch report.",
          "It ingests browser and mobile SDK events, deduplicates and enriches them in-flight, and serves both live dashboards and historical rollups from the same event log.",
        ],
      },
      {
        heading: "My role",
        paragraphs: [
          "I led a team of four building the ingestion and streaming layer, owned the data model for the rollup store, and was on-call for the platform through its first two customer-facing launches.",
        ],
      },
    ],
    problemStatement:
      "Product teams at our customers were making ship/rollback decisions based on analytics dashboards that lagged reality by 15-30 minutes, because the existing pipeline was a nightly batch ETL job. That lag was directly costing them incident-response time during rollouts.\n\nWe set out to get end-to-end latency (event fired → visible on dashboard) under 2 seconds at the 95th percentile, without losing the ability to recompute historical rollups when definitions changed.",
    technicalChallenges:
      "The hardest part wasn't the happy path — it was making the pipeline correct under partial failure. Client SDKs retry on network blips, which means the same event can arrive twice, sometimes minutes apart, sometimes out of order relative to other events in the same session.\n\nWe also had to support redefining a metric (e.g. changing how a funnel step is defined) and recomputing months of historical rollups without taking dashboards offline for existing definitions.",
    architectureNotes:
      "Events land on a Kafka topic partitioned by project ID. A Kafka Streams application does windowed deduplication and session enrichment, then fans out to two sinks: a hot path that pushes deltas to connected dashboard clients over WebSockets, and a cold path that writes to a Postgres-backed rollup store optimized for range queries.\n\nEach service is independently deployable and owns its own data; the API layer in Next.js talks to the rollup store and the live delta stream, never directly to Kafka.",
    databaseDesignNotes:
      "Rollups are stored as pre-aggregated buckets (minute/hour/day) keyed by (projectId, metricId, bucketStart), so a dashboard query is a range scan over a small number of rows regardless of how many raw events fed into it. Raw events are retained separately in cheaper storage for 90 days to support re-aggregation when a metric definition changes.",
    authenticationNotes:
      "Dashboard access uses short-lived JWTs issued by the main app and verified at the edge; the SDK ingestion endpoint uses a per-project write key that's rate-limited and rotatable independently of user auth.",
    cachingNotes:
      "Redis caches the last computed value for every (projectId, metricId) pair so a newly-connected dashboard client gets an instant paint before the WebSocket stream catches it up incrementally, instead of waiting on a cold rollup query.",
    scalingNotes:
      "Kafka partition count was the main scaling lever — we went from 12 to 48 partitions as ingest volume grew, which required a migration plan since consumers are keyed by partition assignment. The rollup store is sharded by project ID range once a shard crosses a row-count threshold.",
    interestingDecisions:
      "We deliberately chose Postgres over a dedicated time-series database for the rollup store. It cost us some raw ingest throughput headroom, but bought us transactional consistency for backfills and let the whole team stay productive in a database they already knew deeply — a trade-off I'd make again for a team our size.",
    testingNotes:
      "The dedup/windowing logic is covered by a property-based test suite that replays shuffled and duplicated event sequences and asserts the resulting rollups are identical to the canonical ordering. Every service also has contract tests against the Kafka topic schema so a schema change fails CI before it fails in staging.",
    deploymentNotes:
      "Runs on EKS with each service as its own deployment; rollout is progressive (10% → 50% → 100%) gated on p95 latency and consumer lag alarms, with automatic rollback if either regresses.",
    lessonsLearned:
      "Idempotency has to be designed in from the first commit, not retrofitted — we spent a full sprint reworking the dedup layer six months in because it was originally built assuming at-most-once delivery.",
    futureImprovements:
      "Planning to move session enrichment closer to the edge (Cloudflare Workers) to cut ingest latency further, and to expose a self-serve backfill API so customers can recompute historical rollups without opening a support ticket.",
    technologies: ["TypeScript", "Next.js", "React", "PostgreSQL", "Redis", "Kafka", "Docker", "Kubernetes", "AWS"],
    skills: [
      "TypeScript",
      "React",
      "Next.js",
      "Microservices",
      "Event-Driven Architecture",
      "PostgreSQL",
      "Redis",
      "AWS",
      "Kubernetes",
      "System Design",
      "Scalability Planning",
    ],
    metrics: {
      MAU: "42,000",
      DAU: "9,800",
      REQUESTS_PER_DAY: "4,200,000",
      RESPONSE_TIME_MS: "85",
      CONTRIBUTORS: "4",
      LOC: "68,000",
      COMMITS: "2,100",
      PULL_REQUESTS: "480",
      ISSUES_CLOSED: "390",
    },
    github: {
      repoUrl: "https://github.com/acme-internal/pulse",
      githubUsername: "ava-builds",
      visibility: "PRIVATE",
      primaryLanguage: "TypeScript",
      commitCount: 2100,
      contributorsCount: 4,
      lastCommitAt: "2026-07-18",
    },
    featuredFeatures: [
      {
        type: "MOST_CHALLENGING",
        title: "Exactly-once event deduplication at ingest",
        description: "Windowed dedup across out-of-order, retried SDK events without losing throughput.",
      },
      {
        type: "MOST_INNOVATIVE",
        title: "Incrementally recomputed rollups",
        description: "Kafka Streams materialized views that recompute only the affected buckets on backfill.",
      },
      {
        type: "FAVORITE",
        title: "Sub-100ms live dashboard updates",
        description: "WebSocket delta stream layered on top of a cached last-known-value for instant paint.",
      },
    ],
    achievements: [
      { type: "AWARD", title: "Best Internal Platform", issuer: "Company Hack Week", achievedAt: "2024-11-08" },
    ],
    milestones: [
      { title: "Architecture spike & Kafka topic design", date: "2024-01-20" },
      { title: "First customer onboarded", date: "2024-04-12" },
      { title: "Crossed 1B events/day", date: "2024-09-30" },
      { title: "48-partition scale-out migration", date: "2025-05-14" },
    ],
    withDiagram: true,
    galleryCount: 3,
  },
  {
    slug: "devflow-cli",
    title: "DevFlow CLI",
    tagline: "One CLI to scaffold, lint, and ship any Node project.",
    summary:
      "An open-source CLI unifying project scaffolding, linting, and release workflows behind a single plugin-based interface.",
    category: "CLI Tool",
    subcategory: "Developer Productivity",
    status: "MAINTAINED",
    roleType: "OPEN_SOURCE",
    teamSize: 1,
    contributionLevel: "Maintainer",
    difficulty: "ADVANCED",
    startDate: "2023-03-01",
    isOngoing: true,
    architectureStyle: "Modular plugin architecture",
    published: true,
    hue: 158,
    story: [
      {
        heading: "Overview",
        paragraphs: [
          "DevFlow started as a personal script to stop re-writing the same project scaffolding by hand, and grew into an open-source CLI with 46 contributors and 3,200 stars.",
          "Every capability — scaffolding, linting, releasing — is a plugin that resolves against a shared dependency graph, so teams can adopt only what they need.",
        ],
      },
    ],
    problemStatement:
      "Every new service at my last two jobs started with someone copy-pasting a config from a previous repo and hoping they didn't miss a step. I wanted a single command that could scaffold, lint, and release consistently, and that other teams could extend without forking it.",
    technicalChallenges:
      "The plugin system needed to let third-party plugins declare dependencies on each other (e.g. a 'release' plugin needing the 'changelog' plugin to have already run) without the core CLI knowing about either ahead of time.",
    architectureNotes:
      "Plugins register a manifest describing inputs/outputs; the core builds a dependency graph and topologically sorts execution order at runtime, falling back to a clear error message when it detects a cycle instead of hanging.",
    databaseDesignNotes: "N/A — DevFlow is a stateless CLI with no persistent backing store.",
    authenticationNotes: "Release plugins authenticate against npm and GitHub using tokens read from the user's existing credential helpers; no credentials are ever persisted by DevFlow itself.",
    cachingNotes: "Plugin resolution results are cached per-project in a lockfile so repeated runs skip re-resolving the dependency graph.",
    scalingNotes: "N/A in the traditional sense — the scaling challenge here was contributor scaling: keeping plugin APIs stable enough that 46 external contributors could ship plugins without breaking each other.",
    interestingDecisions:
      "I decided against a central plugin registry early on — plugins are just npm packages following a naming convention. It made discovery slightly harder but kept publishing frictionless, which I think is a big part of why third-party plugins showed up organically.",
    testingNotes: "Every core command has a snapshot test running against a matrix of fixture projects (empty repo, existing monorepo, project with conflicting configs) to catch regressions in resolution order.",
    deploymentNotes: "Published to npm via a GitHub Actions release pipeline triggered by conventional-commit-driven version bumps; canary releases go out under a `next` tag before promotion to `latest`.",
    lessonsLearned: "Backward compatibility for a plugin API is a much harder promise to keep than for an application — I now version the plugin manifest schema independently from the CLI itself.",
    futureImprovements: "Working on a plugin sandboxing mode so untrusted community plugins can run with restricted filesystem access.",
    technologies: ["TypeScript", "GitHub Actions", "Docker", "Node.js"],
    skills: ["TypeScript", "Unit Testing", "System Design", "CI/CD"],
    metrics: {
      GITHUB_STARS: "3,200",
      FORKS: "210",
      DOWNLOADS: "480,000",
      CONTRIBUTORS: "46",
      COMMITS: "1,450",
      PULL_REQUESTS: "310",
      ISSUES_CLOSED: "275",
      LOC: "15,000",
    },
    github: {
      repoUrl: "https://github.com/ava-builds/devflow-cli",
      githubUsername: "ava-builds",
      visibility: "PUBLIC",
      primaryLanguage: "TypeScript",
      starsCount: 3200,
      forksCount: 210,
      commitCount: 1450,
      contributorsCount: 46,
      lastCommitAt: "2026-07-10",
    },
    featuredFeatures: [
      {
        type: "MOST_INNOVATIVE",
        title: "Plugin resolution graph with zero-config defaults",
        description: "Topological plugin ordering that works with no configuration for 90% of projects.",
      },
      {
        type: "FAVORITE",
        title: "One-command framework version migrations",
        description: "Codemods bundled as plugins that can be dry-run before touching a single file.",
      },
    ],
    achievements: [{ type: "OPEN_SOURCE", title: "Featured in Node Weekly", issuer: "Node Weekly Issue #482", achievedAt: "2024-06-02" }],
    milestones: [
      { title: "v1.0 release", date: "2023-07-15" },
      { title: "Crossed 1,000 stars", date: "2024-02-20" },
      { title: "Crossed 3,000 stars", date: "2025-11-03" },
    ],
    withDiagram: false,
    galleryCount: 2,
  },
  {
    slug: "shelfsense-inventory-vision",
    title: "ShelfSense — Inventory Vision",
    tagline: "Point a phone camera at a shelf, get instant stock counts.",
    summary:
      "A computer-vision prototype that counts retail shelf inventory from a single photo using a fine-tuned detection model.",
    category: "AI Product",
    subcategory: "Computer Vision",
    status: "PROTOTYPE",
    roleType: "SOLO",
    difficulty: "ADVANCED",
    startDate: "2025-02-01",
    endDate: "2025-06-10",
    isOngoing: false,
    architectureStyle: "Serverless inference pipeline",
    published: true,
    hue: 28,
    story: [
      {
        heading: "Overview",
        paragraphs: [
          "ShelfSense is a prototype that turns a single phone photo of a store shelf into a per-SKU stock count, aimed at small retailers who can't afford RFID or dedicated shelf-scanning hardware.",
          "It combines a fine-tuned object detector with a lightweight matching step against a store's product catalog photos.",
        ],
      },
    ],
    problemStatement:
      "Small retailers do stock counts by hand, which is slow and error-prone. Off-the-shelf computer vision APIs were accurate on clean product photos but fell apart on real shelf photos — inconsistent lighting, partial occlusion, glare.",
    technicalChallenges:
      "Getting reliable detection on real-world shelf photos required building a custom training set from actual store conditions rather than relying on the stock product photography most public datasets use.",
    architectureNotes:
      "A mobile client uploads a photo to a serverless inference endpoint; the endpoint runs a two-stage pipeline (detect bounding boxes, then classify each crop against the catalog embedding index) and returns counts within a few seconds.",
    databaseDesignNotes:
      "Catalog embeddings are stored in Postgres with pgvector for nearest-neighbor lookups against detected crops; count history is stored per shelf-scan event for trend reporting.",
    authenticationNotes: "Store staff authenticate with a simple magic-link flow scoped to their store location; no customer-facing accounts exist in the prototype.",
    cachingNotes: "Catalog embeddings are cached in memory on the inference container on cold start to avoid a database round-trip per detected crop.",
    scalingNotes: "Not yet load-tested beyond pilot scale (single store, a few hundred scans/day) — this is explicitly future work before a wider rollout.",
    interestingDecisions:
      "I chose to do on-device pre-processing (crop + compress) before upload instead of sending full-resolution photos, which cut inference cost by roughly 4x with no measurable accuracy loss in testing.",
    testingNotes: "Model accuracy is tracked against a held-out set of real pilot-store photos, re-evaluated after every retraining run to catch silent regressions before deploying a new model version.",
    deploymentNotes: "Inference runs on a serverless GPU endpoint that scales to zero between scans, since usage is bursty and concentrated around store opening hours.",
    lessonsLearned: "Data quality from the actual deployment environment mattered more than model architecture choices — most of the accuracy gains came from better training photos, not a bigger model.",
    futureImprovements: "Want to add incremental catalog learning so a store can add a new product and have it recognized without a full retraining cycle.",
    technologies: ["Python", "FastAPI", "AWS", "PostgreSQL"],
    skills: ["Python", "Computer Vision", "PyTorch", "Model Deployment", "AWS"],
    metrics: {
      RESPONSE_TIME_MS: "340",
      LOC: "9,000",
      COMMITS: "260",
    },
    github: {
      repoUrl: "https://github.com/ava-builds/shelfsense",
      githubUsername: "ava-builds",
      visibility: "PUBLIC",
      primaryLanguage: "Python",
      commitCount: 260,
      contributorsCount: 1,
      lastCommitAt: "2025-06-08",
    },
    featuredFeatures: [
      {
        type: "MOST_CHALLENGING",
        title: "Robust detection under inconsistent shelf lighting",
        description: "Custom augmentation pipeline simulating glare, shadow, and partial occlusion during training.",
      },
      {
        type: "FAVORITE",
        title: "On-device pre-processing",
        description: "Client-side crop and compress step that cut inference cost roughly 4x.",
      },
    ],
    achievements: [{ type: "HACKATHON", title: "1st Place — RetailTech Hackathon", achievedAt: "2025-03-22" }],
    milestones: [
      { title: "Prototype v0.1 — first working detection", date: "2025-02-25" },
      { title: "Model v2 — 94% accuracy on pilot set", date: "2025-05-01" },
      { title: "Pilot with local retailer", date: "2025-06-05" },
    ],
    withDiagram: true,
    galleryCount: 2,
  },
  {
    slug: "campus-marketplace",
    title: "Campus Marketplace",
    tagline: "A trusted buy-and-sell marketplace built for one campus at a time.",
    summary:
      "A mobile marketplace app letting students safely buy and sell within their own campus, with verified accounts and in-app chat.",
    category: "Mobile App",
    subcategory: "Marketplace",
    status: "PRODUCTION",
    roleType: "TEAM",
    teamSize: 3,
    contributionLevel: "Backend Lead",
    difficulty: "INTERMEDIATE",
    startDate: "2023-09-01",
    isOngoing: true,
    architectureStyle: "Modular monolith",
    published: true,
    hue: 320,
    story: [
      {
        heading: "Overview",
        paragraphs: [
          "Campus Marketplace is a mobile app that keeps buy-and-sell activity within a single verified campus community, launched first at one university and now live at five.",
          "I led the backend: the API, the verification flow, and the in-app chat that lets buyers and sellers coordinate a meet-up without exchanging personal contact details.",
        ],
      },
    ],
    problemStatement:
      "Existing marketplace apps mix students in with the general public, which made a lot of students uncomfortable meeting strangers to complete a sale. We wanted a marketplace scoped entirely to people verified as belonging to the same campus.",
    technicalChallenges:
      "Verifying campus affiliation without requiring a heavyweight SSO integration per university, while still making onboarding fast enough that students wouldn't drop off.",
    architectureNotes:
      "A modular monolith with clear internal module boundaries (listings, chat, verification, payments-adjacent trust flow) that could be split into services later if a module's load justified it — none has yet.",
    databaseDesignNotes:
      "Listings and messages are partitioned logically by campus ID from day one, even though everything runs on one database, so a future per-campus sharding split is a data-layer change, not an application rewrite.",
    authenticationNotes:
      "Verification is a two-step flow: a .edu email confirmation plus a lightweight manual review queue for edge cases (transfer students, staff), backed by session-based auth with refresh tokens on the mobile client.",
    cachingNotes: "Listing feed queries are cached per-campus for 30 seconds behind a Redis layer, which absorbed the vast majority of read load without introducing noticeably stale listings.",
    scalingNotes: "At current scale (5 campuses, ~8,600 MAU) a single primary database with read replicas is comfortably sufficient; the module boundaries exist so that changes if any single campus's activity outgrows this.",
    interestingDecisions:
      "We intentionally did not build a payments system — trades are confirmed in-app but money changes hands in person. That kept us out of a huge amount of regulatory and fraud-handling surface area for a v1.",
    testingNotes: "Critical flows (verification, listing creation, chat delivery) have end-to-end tests running against a seeded staging environment on every PR; the rest of the app relies on unit tests around business logic.",
    deploymentNotes: "Backend deploys to AWS via a blue/green pipeline; the mobile app ships through standard app store review cycles with staged rollouts.",
    lessonsLearned: "Scoping hard (no payments, one campus type of community at a time) let a 3-person team ship and iterate fast — we said no to a lot of reasonable-sounding features in the first year.",
    futureImprovements: "Considering a lightweight reputation export so a student's trust score could carry over if their campus community adds a formal payments option later.",
    technologies: ["TypeScript", "React Native", "Node.js", "PostgreSQL", "AWS"],
    skills: ["TypeScript", "React", "REST API Design", "Auth & Authorization", "PostgreSQL", "Responsive Design"],
    metrics: {
      MAU: "8,600",
      DAU: "2,100",
      DOWNLOADS: "21,000",
      CONTRIBUTORS: "3",
    },
    github: {
      repoUrl: "https://github.com/campus-mp/campus-marketplace",
      githubUsername: "ava-builds",
      visibility: "PRIVATE",
      primaryLanguage: "TypeScript",
      commitCount: 1680,
      contributorsCount: 3,
      lastCommitAt: "2026-07-20",
    },
    featuredFeatures: [
      {
        type: "MOST_INNOVATIVE",
        title: "Trust score from verified .edu + peer ratings",
        description: "A lightweight reputation signal combining verification tier and post-trade ratings.",
      },
      {
        type: "FAVORITE",
        title: "In-app meet-up confirmation flow",
        description: "Escrow-style double-confirmation before a listing is marked sold, without handling any money.",
      },
    ],
    achievements: [{ type: "AWARD", title: "Winner", issuer: "University Founders Demo Day", achievedAt: "2023-11-18" }],
    milestones: [
      { title: "Launch at founding campus", date: "2023-09-15" },
      { title: "Expansion to 5 campuses", date: "2024-08-01" },
      { title: "Crossed 10,000 downloads", date: "2025-02-14" },
    ],
    withDiagram: false,
    galleryCount: 3,
  },
  {
    slug: "terraform-cost-guard",
    title: "Terraform Cost Guard",
    tagline: "Catch cost-regressing Terraform plans before they merge.",
    summary: "A GitHub Action that estimates the cost delta of a Terraform plan and blocks the PR if it exceeds a budget.",
    category: "DevOps / Infrastructure",
    subcategory: "CI Tooling",
    status: "IDEA",
    roleType: "SOLO",
    difficulty: "INTERMEDIATE",
    startDate: "2026-06-01",
    isOngoing: true,
    architectureStyle: "GitHub Action + static analysis",
    published: false,
    hue: 46,
    story: [
      {
        heading: "Overview",
        paragraphs: [
          "Still in the idea/spike stage: a GitHub Action that parses a Terraform plan, estimates the monthly cost delta, and comments on the PR — failing the check if the delta exceeds a configurable budget.",
        ],
      },
    ],
    problemStatement:
      "Cost-regressing infrastructure changes (an accidentally oversized instance class, a forgotten autoscaling cap) usually aren't caught until the next billing cycle.",
    technicalChallenges: "Mapping arbitrary Terraform resource changes to accurate cost deltas across providers without shipping a full pricing-API client per provider.",
    architectureNotes: "",
    databaseDesignNotes: "",
    authenticationNotes: "",
    cachingNotes: "",
    scalingNotes: "",
    interestingDecisions: "",
    testingNotes: "",
    deploymentNotes: "",
    lessonsLearned: "",
    futureImprovements: "",
    technologies: ["Go", "Terraform", "GitHub Actions", "AWS"],
    skills: ["Go", "Terraform", "AWS"],
    metrics: {},
    featuredFeatures: [],
    achievements: [],
    milestones: [{ title: "Spike: plan-diff parser proof of concept", date: "2026-06-10" }],
    withDiagram: false,
    galleryCount: 0,
  },
];

// ---------------------------------------------------------------------------
// Seed runner
// ---------------------------------------------------------------------------

async function seedProject(ownerId: string, def: ProjectSeed) {
  const { json, html } = buildStory(def.story);

  const project = await prisma.project.create({
    data: {
      ownerId,
      slug: def.slug,
      title: def.title,
      tagline: def.tagline,
      summary: def.summary,
      category: def.category,
      subcategory: def.subcategory,
      status: def.status,
      roleType: def.roleType,
      teamSize: def.teamSize,
      contributionLevel: def.contributionLevel,
      difficulty: def.difficulty,
      startDate: new Date(def.startDate),
      endDate: def.endDate ? new Date(def.endDate) : null,
      isOngoing: def.isOngoing,
      architectureStyle: def.architectureStyle,
      descriptionJson: json,
      descriptionHtml: html,
      problemStatement: def.problemStatement,
      technicalChallenges: def.technicalChallenges,
      architectureNotes: def.architectureNotes,
      databaseDesignNotes: def.databaseDesignNotes,
      authenticationNotes: def.authenticationNotes,
      cachingNotes: def.cachingNotes,
      scalingNotes: def.scalingNotes,
      interestingDecisions: def.interestingDecisions,
      testingNotes: def.testingNotes,
      deploymentNotes: def.deploymentNotes,
      lessonsLearned: def.lessonsLearned,
      futureImprovements: def.futureImprovements,
      published: def.published,
      publishedAt: def.published ? new Date(def.startDate) : null,
    },
  });

  // Media: cover + gallery + optional architecture diagram
  const coverBuffer = await renderGradientPlaceholder(1600, 900, def.hue);
  const coverStored = await storeImage(coverBuffer, project.id, "cover");
  const coverMedia = await prisma.media.create({
    data: {
      projectId: project.id,
      type: "COVER",
      provider: "UPLOAD",
      url: coverStored.url,
      thumbnailUrl: coverStored.thumbnailUrl,
      width: coverStored.width,
      height: coverStored.height,
      altText: `${def.title} cover image`,
      order: 0,
    },
  });
  await prisma.project.update({ where: { id: project.id }, data: { coverMediaId: coverMedia.id } });

  for (let i = 0; i < def.galleryCount; i++) {
    const buf = await renderGradientPlaceholder(1400, 875, (def.hue + 40 + i * 25) % 360);
    const stored = await storeImage(buf, project.id, `gallery-${i + 1}`);
    await prisma.media.create({
      data: {
        projectId: project.id,
        type: "GALLERY",
        provider: "UPLOAD",
        url: stored.url,
        thumbnailUrl: stored.thumbnailUrl,
        width: stored.width,
        height: stored.height,
        altText: `${def.title} screenshot ${i + 1}`,
        order: i + 1,
      },
    });
  }

  if (def.withDiagram) {
    const buf = await renderDiagramPlaceholder(1400, 900, def.hue);
    const stored = await storeImage(buf, project.id, "architecture");
    await prisma.media.create({
      data: {
        projectId: project.id,
        type: "ARCHITECTURE_DIAGRAM",
        provider: "UPLOAD",
        url: stored.url,
        thumbnailUrl: stored.thumbnailUrl,
        width: stored.width,
        height: stored.height,
        altText: `${def.title} architecture diagram`,
        order: 99,
      },
    });
  }

  // Technologies & skills
  for (const techName of def.technologies) {
    const tech = await prisma.technology.findUnique({ where: { slug: slugify(techName) } });
    if (tech) {
      await prisma.projectTechnology.create({ data: { projectId: project.id, technologyId: tech.id } });
    }
  }
  for (const skillName of def.skills) {
    const skill = await prisma.skill.findUnique({ where: { slug: slugify(skillName) } });
    if (skill) {
      await prisma.projectSkill.create({ data: { projectId: project.id, skillId: skill.id } });
    }
  }

  // Metrics
  const metricEntries = Object.entries(def.metrics) as [MetricKey, string][];
  for (let i = 0; i < metricEntries.length; i++) {
    const [key, value] = metricEntries[i];
    await prisma.projectMetric.create({ data: { projectId: project.id, key, value, order: i } });
  }

  // GitHub
  if (def.github) {
    await prisma.projectGithub.create({
      data: {
        projectId: project.id,
        repoUrl: def.github.repoUrl,
        githubUsername: def.github.githubUsername,
        visibility: def.github.visibility,
        primaryLanguage: def.github.primaryLanguage,
        starsCount: def.github.starsCount,
        forksCount: def.github.forksCount,
        commitCount: def.github.commitCount,
        contributorsCount: def.github.contributorsCount,
        lastCommitAt: new Date(def.github.lastCommitAt),
      },
    });
  }

  // Featured features
  for (let i = 0; i < def.featuredFeatures.length; i++) {
    const f = def.featuredFeatures[i];
    await prisma.featuredFeature.create({
      data: { projectId: project.id, type: f.type, title: f.title, description: f.description, order: i },
    });
  }

  // Achievements
  for (let i = 0; i < def.achievements.length; i++) {
    const a = def.achievements[i];
    await prisma.achievement.create({
      data: {
        projectId: project.id,
        type: a.type,
        title: a.title,
        issuer: a.issuer,
        achievedAt: a.achievedAt ? new Date(a.achievedAt) : null,
        description: a.description,
        order: i,
      },
    });
  }

  // Milestones
  for (let i = 0; i < def.milestones.length; i++) {
    const m = def.milestones[i];
    await prisma.projectMilestone.create({
      data: { projectId: project.id, title: m.title, date: new Date(m.date), description: m.description, order: i },
    });
  }

  return project;
}

async function seedAnalytics(projectId: string, recruiterId: string, published: boolean) {
  if (!published) return;
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  const eventCount = 40 + Math.floor(Math.random() * 60);

  for (let i = 0; i < eventCount; i++) {
    const daysAgo = Math.floor(Math.random() * 30);
    const isRecruiterView = Math.random() < 0.35;
    await prisma.projectView.create({
      data: {
        projectId,
        viewerUserId: isRecruiterView ? recruiterId : null,
        viewerRole: isRecruiterView ? "RECRUITER" : null,
        isRecruiterView,
        sessionId: `seed-session-${projectId}-${i}`,
        readTimeSeconds: 15 + Math.floor(Math.random() * 240),
        createdAt: new Date(now - daysAgo * dayMs - Math.floor(Math.random() * dayMs)),
      },
    });
  }

  await prisma.project.update({ where: { id: projectId }, data: { viewCount: eventCount } });
}

async function main() {
  console.log("Seeding taxonomies...");
  await seedTaxonomies();

  console.log("Creating users...");
  const candidate = await prisma.user.upsert({
    where: { username: "ava-builds" },
    update: {},
    create: {
      username: "ava-builds",
      name: "Ava Patel",
      email: "ava.patel@example.com",
      headline: "Full-stack engineer building realtime data systems",
      bio: "I build products end to end — from data pipelines to the pixels. Currently focused on realtime systems and developer tooling.",
      location: "Austin, TX",
      role: "CANDIDATE",
      avatarUrl: null,
    },
  });

  const recruiter = await prisma.user.upsert({
    where: { username: "recruiter-demo" },
    update: {},
    create: {
      username: "recruiter-demo",
      name: "Jordan Reyes",
      email: "jordan.reyes@example.com",
      headline: "Technical Recruiter",
      role: "RECRUITER",
    },
  });

  console.log("Creating projects...");
  for (const def of PROJECTS) {
    const existing = await prisma.project.findUnique({ where: { slug: def.slug } });
    if (existing) {
      console.log(`  skip (exists): ${def.slug}`);
      continue;
    }
    const project = await seedProject(candidate.id, def);
    await seedAnalytics(project.id, recruiter.id, def.published);
    if (def.published && Math.random() < 0.7) {
      await prisma.bookmark.create({ data: { projectId: project.id, userId: recruiter.id } }).catch(() => {});
      await prisma.project.update({ where: { id: project.id }, data: { bookmarkCount: { increment: 1 } } });
    }
    console.log(`  created: ${def.slug}`);
  }

  console.log("Done.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
