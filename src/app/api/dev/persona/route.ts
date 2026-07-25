import { cookies } from "next/headers";
import { z } from "zod";
import type { NextRequest } from "next/server";
import { withApiHandler, jsonOk } from "@/server/http";
import { PERSONA_COOKIE } from "@/server/auth";

const bodySchema = z.object({ persona: z.enum(["candidate", "recruiter"]) });

export const POST = withApiHandler(async (req: NextRequest) => {
  const { persona } = bodySchema.parse(await req.json());
  const store = await cookies();
  store.set(PERSONA_COOKIE, persona, { path: "/", sameSite: "lax" });
  return jsonOk({ persona });
});
