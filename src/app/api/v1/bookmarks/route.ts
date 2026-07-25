import { getCurrentUser } from "@/server/auth";
import { withApiHandler, jsonOk } from "@/server/http";
import { getUserBookmarks } from "@/server/services/engagement.service";

export const GET = withApiHandler(async () => {
  const user = await getCurrentUser();
  const bookmarks = await getUserBookmarks(user.id);
  return jsonOk(bookmarks);
});
