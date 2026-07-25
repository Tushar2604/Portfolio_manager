import type { NextRequest } from "next/server";
import { withApiHandler, jsonOk } from "@/server/http";
import { getPublicPortfolio } from "@/server/services/portfolio.service";

type Ctx = { params: Promise<{ username: string }> };

export const GET = withApiHandler(async (_req: NextRequest, ctx: Ctx) => {
  const { username } = await ctx.params;
  const portfolio = await getPublicPortfolio(username);
  return jsonOk(portfolio);
});
