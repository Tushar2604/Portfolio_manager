import { withApiHandler, jsonOk } from "@/server/http";
import { getTechnologyOptions } from "@/server/services/taxonomy.service";

export const GET = withApiHandler(async () => {
  const technologies = await getTechnologyOptions();
  return jsonOk(technologies);
});
