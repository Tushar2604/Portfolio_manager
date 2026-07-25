import type { NextRequest } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/server/auth";
import { withApiHandler, jsonOk } from "@/server/http";
import { setProjectCover } from "@/server/services/media.service";

type Ctx = { params: Promise<{ id: string }> };

const bodySchema = z.object({ mediaId: z.string().min(1) });

export const POST = withApiHandler(async (req: NextRequest, ctx: Ctx) => {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  const { mediaId } = bodySchema.parse(await req.json());
  const media = await setProjectCover(user.id, id, mediaId);
  return jsonOk(media);
});
