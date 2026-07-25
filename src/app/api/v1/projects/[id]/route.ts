import type { NextRequest } from "next/server";
import { getCurrentUser } from "@/server/auth";
import { withApiHandler, jsonOk, jsonNoContent } from "@/server/http";
import { updateProjectSchema } from "@/server/dto/project.schemas";
import { toProjectOwnerDTO } from "@/server/dto/project.serializers";
import { getOwnedProject, removeProject, updateProjectGeneral } from "@/server/services/project.service";

type Ctx = { params: Promise<{ id: string }> };

export const GET = withApiHandler(async (_req: NextRequest, ctx: Ctx) => {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  const project = await getOwnedProject(user.id, id);
  return jsonOk(toProjectOwnerDTO(project));
});

export const PATCH = withApiHandler(async (req: NextRequest, ctx: Ctx) => {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  const body = await req.json();
  const input = updateProjectSchema.parse(body);
  const project = await updateProjectGeneral(user.id, id, input);
  return jsonOk(toProjectOwnerDTO(project));
});

export const DELETE = withApiHandler(async (_req: NextRequest, ctx: Ctx) => {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  await removeProject(user.id, id);
  return jsonNoContent();
});
