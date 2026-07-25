import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { createDraftProject } from "@/server/services/project.service";

export const dynamic = "force-dynamic";

export default async function NewProjectPage() {
  const user = await getCurrentUser();
  const project = await createDraftProject(user.id, { title: "Untitled Project" });
  redirect(`/portfolio/projects/${project.id}/edit`);
}
