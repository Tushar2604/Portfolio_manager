import type { NextRequest } from "next/server";
import { withApiHandler, jsonOk } from "@/server/http";
import { shareSchema } from "@/server/dto/project.schemas";
import { recordProjectShare } from "@/server/services/engagement.service";

type Ctx = { params: Promise<{ id: string }> };

export const POST = withApiHandler(async (req: NextRequest, ctx: Ctx) => {
  const { id } = await ctx.params;
  const { channel } = shareSchema.parse(await req.json());
  await recordProjectShare(id, channel);
  return jsonOk({ recorded: true });
});
