import { redirect } from "next/navigation";
import { getPersona } from "@/server/auth";

export default async function Home() {
  const persona = await getPersona();
  redirect(persona === "recruiter" ? "/search" : "/portfolio");
}
