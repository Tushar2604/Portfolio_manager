import { getCurrentUser } from "@/server/auth";
import { getOwnedProject } from "@/server/services/project.service";
import { toProjectOwnerDTO } from "@/server/dto/project.serializers";
import { getSkillOptions, getTechnologyOptions } from "@/server/services/taxonomy.service";
import { ProjectWizard } from "@/components/portfolio/wizard/project-wizard";

export const dynamic = "force-dynamic";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  const [project, skillOptions, technologyOptions] = await Promise.all([
    getOwnedProject(user.id, id),
    getSkillOptions(),
    getTechnologyOptions(),
  ]);

  return (
    <div className="mx-auto max-w-content px-4 py-6 pb-16 sm:px-6">
      <ProjectWizard project={toProjectOwnerDTO(project)} skillOptions={skillOptions} technologyOptions={technologyOptions} />
    </div>
  );
}
