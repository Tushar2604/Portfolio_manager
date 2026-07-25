import type { NextRequest } from "next/server";
import { getCurrentUser } from "@/server/auth";
import { withApiHandler, jsonOk } from "@/server/http";
import { achievementsSchema } from "@/server/dto/project.schemas";
import { toProjectOwnerDTO } from "@/server/dto/project.serializers";
import { updateProjectAchievements } from "@/server/services/project.service";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = withApiHandler(async (req: NextRequest, ctx: Ctx) => {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  const body = await req.json();
  const { achievements } = achievementsSchema.parse(body);
  const project = await updateProjectAchievements(user.id, id, achievements);
  return jsonOk(project ? toProjectOwnerDTO(project) : null);
});
