import { SKILL_CATEGORY_META, TECHNOLOGY_CATEGORY_META } from "@/lib/constants";
import { listSkills, listTechnologies } from "@/server/repositories/taxonomy.repository";

export async function getSkillOptions() {
  const skills = await listSkills();
  return skills.map((s) => ({ id: s.id, slug: s.slug, label: s.name, group: SKILL_CATEGORY_META[s.category].label, category: s.category }));
}

export async function getTechnologyOptions() {
  const technologies = await listTechnologies();
  return technologies.map((t) => ({ id: t.id, slug: t.slug, label: t.name, group: TECHNOLOGY_CATEGORY_META[t.category].label, category: t.category }));
}
