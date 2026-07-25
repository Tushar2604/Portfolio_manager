import type { NextRequest } from "next/server";
import { getCurrentUser } from "@/server/auth";
import { withApiHandler, jsonOk } from "@/server/http";
import { milestonesSchema } from "@/server/dto/project.schemas";
import { toProjectOwnerDTO } from "@/server/dto/project.serializers";
import { updateProjectMilestones } from "@/server/services/project.service";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = withApiHandler(async (req: NextRequest, ctx: Ctx) => {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  const body = await req.json();
  const { milestones } = milestonesSchema.parse(body);
  const project = await updateProjectMilestones(user.id, id, milestones);
  return jsonOk(project ? toProjectOwnerDTO(project) : null);
});
