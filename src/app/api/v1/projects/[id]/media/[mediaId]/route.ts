import type { NextRequest } from "next/server";
import { getCurrentUser } from "@/server/auth";
import { withApiHandler, jsonOk, jsonNoContent } from "@/server/http";
import { mediaPatchSchema } from "@/server/dto/project.schemas";
import { deleteProjectMedia, patchProjectMedia } from "@/server/services/media.service";

type Ctx = { params: Promise<{ id: string; mediaId: string }> };

export const PATCH = withApiHandler(async (req: NextRequest, ctx: Ctx) => {
  const { id, mediaId } = await ctx.params;
  const user = await getCurrentUser();
  const body = await req.json();
  const input = mediaPatchSchema.parse(body);
  const media = await patchProjectMedia(user.id, id, mediaId, input);
  return jsonOk(media);
});

export const DELETE = withApiHandler(async (_req: NextRequest, ctx: Ctx) => {
  const { id, mediaId } = await ctx.params;
  const user = await getCurrentUser();
  await deleteProjectMedia(user.id, id, mediaId);
  return jsonNoContent();
});
