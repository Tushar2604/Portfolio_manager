import type { NextRequest } from "next/server";
import { getCurrentUser } from "@/server/auth";
import { withApiHandler, jsonOk } from "@/server/http";
import { getProjectAnalyticsForOwner } from "@/server/services/analytics.service";

type Ctx = { params: Promise<{ id: string }> };

export const GET = withApiHandler(async (req: NextRequest, ctx: Ctx) => {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  const { searchParams } = new URL(req.url);
  const sinceDays = Number(searchParams.get("days")) || 30;
  const analytics = await getProjectAnalyticsForOwner(user.id, id, sinceDays);
  return jsonOk(analytics);
});
