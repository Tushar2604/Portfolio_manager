import type { Prisma } from "@prisma/client";
import { prisma } from "@/server/db";

export function listProjectMedia(projectId: string) {
  return prisma.media.findMany({ where: { projectId }, orderBy: { order: "asc" } });
}

export function findMediaById(id: string) {
  return prisma.media.findUnique({ where: { id } });
}

export function createMedia(data: Prisma.MediaUncheckedCreateInput) {
  return prisma.media.create({ data });
}

export function updateMedia(id: string, data: Prisma.MediaUncheckedUpdateInput) {
  return prisma.media.update({ where: { id }, data });
}

export function deleteMedia(id: string) {
  return prisma.media.delete({ where: { id } });
}

export function countMediaForProject(projectId: string) {
  return prisma.media.count({ where: { projectId } });
}
