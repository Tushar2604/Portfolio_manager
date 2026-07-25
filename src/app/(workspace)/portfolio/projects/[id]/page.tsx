import { getCurrentUser } from "@/server/auth";
import { getOwnedProject } from "@/server/services/project.service";
import { toProjectOwnerDTO } from "@/server/dto/project.serializers";
import { ProjectDetailsView } from "@/components/portfolio/details/project-details-view";

export const dynamic = "force-dynamic";

export default async function OwnerProjectPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  const project = await getOwnedProject(user.id, id);

  return <ProjectDetailsView project={toProjectOwnerDTO(project)} mode="owner" />;
}
