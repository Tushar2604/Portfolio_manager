import type { NextRequest } from "next/server";
import { getCurrentUser } from "@/server/auth";
import { withApiHandler, jsonOk } from "@/server/http";
import { skillIdsSchema } from "@/server/dto/project.schemas";
import { toProjectOwnerDTO } from "@/server/dto/project.serializers";
import { updateProjectSkills } from "@/server/services/project.service";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = withApiHandler(async (req: NextRequest, ctx: Ctx) => {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  const body = await req.json();
  const { skillIds } = skillIdsSchema.parse(body);
  const project = await updateProjectSkills(user.id, id, skillIds);
  return jsonOk(project ? toProjectOwnerDTO(project) : null);
});
