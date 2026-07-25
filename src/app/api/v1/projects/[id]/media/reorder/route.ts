import type { NextRequest } from "next/server";
import { getCurrentUser } from "@/server/auth";
import { withApiHandler, jsonOk } from "@/server/http";
import { mediaOrderSchema } from "@/server/dto/project.schemas";
import { reorderProjectMedia } from "@/server/services/media.service";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = withApiHandler(async (req: NextRequest, ctx: Ctx) => {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  const body = await req.json();
  const { items } = mediaOrderSchema.parse(body);
  const media = await reorderProjectMedia(user.id, id, items);
  return jsonOk(media);
});
