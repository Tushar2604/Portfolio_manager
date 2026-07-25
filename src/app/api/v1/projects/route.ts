import type { NextRequest } from "next/server";
import type { ProjectStatus } from "@prisma/client";
import { getCurrentUser } from "@/server/auth";
import { withApiHandler, jsonOk, jsonCreated } from "@/server/http";
import { createProjectSchema } from "@/server/dto/project.schemas";
import { toProjectCardDTO } from "@/server/dto/project.serializers";
import { createDraftProject, listOwnerProjects } from "@/server/services/project.service";

export const GET = withApiHandler(async (req: NextRequest) => {
  const user = await getCurrentUser();
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") as ProjectStatus | null;
  const publishedParam = searchParams.get("published");

  const projects = await listOwnerProjects(user.id, {
    status: status ?? undefined,
    published: publishedParam === null ? undefined : publishedParam === "true",
  });

  return jsonOk(projects.map(toProjectCardDTO));
});

export const POST = withApiHandler(async (req: NextRequest) => {
  const user = await getCurrentUser();
  const body = await req.json();
  const input = createProjectSchema.parse(body);
  const project = await createDraftProject(user.id, input);
  return jsonCreated(project);
});
