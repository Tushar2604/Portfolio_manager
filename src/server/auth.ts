import { cookies } from "next/headers";
import type { User } from "@prisma/client";
import { prisma } from "@/server/db";
import { ForbiddenError } from "@/server/errors";

export const PERSONA_COOKIE = "gif_persona";

export type Persona = "candidate" | "recruiter";

const PERSONA_USERNAME: Record<Persona, string> = {
  candidate: "ava-builds",
  recruiter: "recruiter-demo",
};

/**
 * Auth is stubbed for this build: there is no session/login flow yet. The
 * current user is resolved from a dev-only "viewing as" cookie so the
 * Candidate and Recruiter experiences are both demoable. Swapping in real
 * auth later means replacing the body of this function only.
 */
export async function getPersona(): Promise<Persona> {
  const store = await cookies();
  const value = store.get(PERSONA_COOKIE)?.value;
  return value === "recruiter" ? "recruiter" : "candidate";
}

export async function getCurrentUser(): Promise<User> {
  const persona = await getPersona();
  const username = PERSONA_USERNAME[persona];
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) {
    throw new Error(`Seed user "${username}" not found. Run \`npm run db:seed\` first.`);
  }
  return user;
}

export function requireOwner(ownerId: string, userId: string): void {
  if (ownerId !== userId) {
    throw new ForbiddenError("You don't own this project");
  }
}
