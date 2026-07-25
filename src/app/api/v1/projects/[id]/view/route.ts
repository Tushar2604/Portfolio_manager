import type { NextRequest } from "next/server";
import { getCurrentUser } from "@/server/auth";
import { withApiHandler, jsonOk } from "@/server/http";
import { recordViewSchema } from "@/server/dto/project.schemas";
import { trackProjectView } from "@/server/services/analytics.service";

type Ctx = { params: Promise<{ id: string }> };

export const POST = withApiHandler(async (req: NextRequest, ctx: Ctx) => {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  const input = recordViewSchema.parse(await req.json());
  await trackProjectView(id, user, input);
  return jsonOk({ recorded: true });
});
