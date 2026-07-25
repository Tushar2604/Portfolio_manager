import type { NextRequest } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/server/auth";
import { withApiHandler, jsonOk } from "@/server/http";
import { toProjectOwnerDTO } from "@/server/dto/project.serializers";
import { publishProject, unpublishProject } from "@/server/services/project.service";

type Ctx = { params: Promise<{ id: string }> };

const bodySchema = z.object({ published: z.boolean() });

export const PATCH = withApiHandler(async (req: NextRequest, ctx: Ctx) => {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  const { published } = bodySchema.parse(await req.json());
  const project = published ? await publishProject(user.id, id) : await unpublishProject(user.id, id);
  return jsonOk(toProjectOwnerDTO(project));
});
