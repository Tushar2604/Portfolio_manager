import type { NextRequest } from "next/server";
import { getCurrentUser } from "@/server/auth";
import { withApiHandler, jsonOk } from "@/server/http";
import { metricsSchema } from "@/server/dto/project.schemas";
import { toProjectOwnerDTO } from "@/server/dto/project.serializers";
import { updateProjectMetrics } from "@/server/services/project.service";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = withApiHandler(async (req: NextRequest, ctx: Ctx) => {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  const body = await req.json();
  const { metrics } = metricsSchema.parse(body);
  const project = await updateProjectMetrics(user.id, id, metrics);
  return jsonOk(project ? toProjectOwnerDTO(project) : null);
});
