import { getCurrentUser } from "@/server/auth";
import { withApiHandler, jsonOk } from "@/server/http";
import { getDashboardOverview } from "@/server/services/dashboard.service";

export const GET = withApiHandler(async () => {
  const user = await getCurrentUser();
  const overview = await getDashboardOverview(user);
  return jsonOk({ user, ...overview });
});
