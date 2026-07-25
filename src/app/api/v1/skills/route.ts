import { withApiHandler, jsonOk } from "@/server/http";
import { getSkillOptions } from "@/server/services/taxonomy.service";

export const GET = withApiHandler(async () => {
  const skills = await getSkillOptions();
  return jsonOk(skills);
});
