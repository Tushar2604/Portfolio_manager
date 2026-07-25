import { redirect } from "next/navigation";
import { getPersona } from "@/server/auth";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const persona = await getPersona();
  if (persona !== "candidate") {
    redirect("/search");
  }
  return <>{children}</>;
}
