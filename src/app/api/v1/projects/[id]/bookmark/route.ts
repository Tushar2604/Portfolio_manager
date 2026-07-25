import type { NextRequest } from "next/server";
import { getCurrentUser } from "@/server/auth";
import { withApiHandler, jsonOk } from "@/server/http";
import { toggleBookmark } from "@/server/services/engagement.service";

type Ctx = { params: Promise<{ id: string }> };

export const POST = withApiHandler(async (_req: NextRequest, ctx: Ctx) => {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  const result = await toggleBookmark(user.id, id);
  return jsonOk(result);
});
