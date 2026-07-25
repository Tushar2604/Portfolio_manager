import type { MediaProvider, MediaType } from "@prisma/client";
import { ALLOWED_EMBED_HOSTS } from "@/lib/constants";
import { NotFoundError, ValidationError } from "@/server/errors";
import { getOwnedProject } from "@/server/services/project.service";
import {
  createMedia,
  deleteMedia as deleteMediaRow,
  findMediaById,
  listProjectMedia,
  updateMedia,
} from "@/server/repositories/media.repository";
import { setCoverMedia } from "@/server/repositories/project.repository";
import { deleteStoredFile, storeImage, storeRawFile } from "@/server/media/storage";
import { prisma } from "@/server/db";

const IMAGE_TYPES = new Set(["COVER", "GALLERY", "ARCHITECTURE_DIAGRAM"]);
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_VIDEO_BYTES = 80 * 1024 * 1024;

export async function uploadProjectImage(userId: string, projectId: string, file: File, type: MediaType) {
  await getOwnedProject(userId, projectId);
  if (!IMAGE_TYPES.has(type)) throw new ValidationError("Unsupported media type for image upload");
  if (file.size > MAX_IMAGE_BYTES) throw new ValidationError("Image must be under 8MB");
  if (!file.type.startsWith("image/")) throw new ValidationError("File must be an image");

  const buffer = Buffer.from(await file.arrayBuffer());
  const stored = await storeImage(buffer, projectId, type.toLowerCase());
  const media = await createMedia({
    projectId,
    type,
    provider: "UPLOAD",
    url: stored.url,
    thumbnailUrl: stored.thumbnailUrl,
    width: stored.width,
    height: stored.height,
    order: await nextOrder(projectId),
  });

  if (type === "COVER") {
    await setCoverMedia(projectId, media.id);
  }

  return media;
}

export async function uploadProjectVideo(userId: string, projectId: string, file: File, type: MediaType) {
  await getOwnedProject(userId, projectId);
  if (type !== "VIDEO_UPLOAD" && type !== "SCREEN_RECORDING" && type !== "DEMO_GIF") {
    throw new ValidationError("Unsupported media type for video upload");
  }
  if (file.size > MAX_VIDEO_BYTES) throw new ValidationError("Video must be under 80MB");
  const isGif = type === "DEMO_GIF";
  if (!isGif && !file.type.startsWith("video/")) throw new ValidationError("File must be a video");
  if (isGif && file.type !== "image/gif") throw new ValidationError("Demo GIF must be a .gif file");

  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = isGif ? "gif" : file.type.split("/")[1] || "mp4";
  const stored = await storeRawFile(buffer, projectId, type.toLowerCase(), ext);
  return createMedia({
    projectId,
    type,
    provider: "UPLOAD",
    url: stored.url,
    order: await nextOrder(projectId),
  });
}

function parseEmbedUrl(rawUrl: string): { provider: MediaProvider; externalId: string } | null {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }
  if (!ALLOWED_EMBED_HOSTS.includes(url.hostname)) return null;

  if (url.hostname.includes("youtube.com")) {
    const id = url.searchParams.get("v") ?? url.pathname.split("/embed/")[1];
    if (id) return { provider: "YOUTUBE", externalId: id.split("&")[0] };
  }
  if (url.hostname === "youtu.be") {
    const id = url.pathname.replace("/", "");
    if (id) return { provider: "YOUTUBE", externalId: id };
  }
  if (url.hostname.includes("vimeo.com")) {
    const match = url.pathname.match(/(\d+)/);
    if (match) return { provider: "VIMEO", externalId: match[1] };
  }
  return null;
}

export async function addProjectEmbed(
  userId: string,
  projectId: string,
  input: { type: MediaType; url: string; altText?: string; caption?: string },
) {
  await getOwnedProject(userId, projectId);
  const parsed = parseEmbedUrl(input.url);
  if (!parsed) {
    throw new ValidationError("Only YouTube or Vimeo links are supported for video embeds — live site URLs aren't allowed.");
  }
  return createMedia({
    projectId,
    type: input.type,
    provider: parsed.provider,
    url: input.url,
    externalId: parsed.externalId,
    altText: input.altText,
    caption: input.caption,
    order: await nextOrder(projectId),
  });
}

export async function reorderProjectMedia(userId: string, projectId: string, items: { id: string; order: number }[]) {
  await getOwnedProject(userId, projectId);
  await prisma.$transaction(items.map((item) => prisma.media.update({ where: { id: item.id }, data: { order: item.order } })));
  return listProjectMedia(projectId);
}

export async function patchProjectMedia(
  userId: string,
  projectId: string,
  mediaId: string,
  data: { altText?: string | null; caption?: string | null; type?: MediaType },
) {
  await getOwnedProject(userId, projectId);
  const media = await findMediaById(mediaId);
  if (!media || media.projectId !== projectId) throw new NotFoundError("Media not found");
  return updateMedia(mediaId, data);
}

export async function setProjectCover(userId: string, projectId: string, mediaId: string) {
  await getOwnedProject(userId, projectId);
  const media = await findMediaById(mediaId);
  if (!media || media.projectId !== projectId) throw new NotFoundError("Media not found");
  await setCoverMedia(projectId, mediaId);
  return media;
}

export async function deleteProjectMedia(userId: string, projectId: string, mediaId: string) {
  const project = await getOwnedProject(userId, projectId);
  const media = await findMediaById(mediaId);
  if (!media || media.projectId !== projectId) throw new NotFoundError("Media not found");

  if (media.provider === "UPLOAD") {
    await deleteStoredFile(media.url);
    if (media.thumbnailUrl) await deleteStoredFile(media.thumbnailUrl);
  }
  await deleteMediaRow(mediaId);
  if (project.coverMediaId === mediaId) {
    await setCoverMedia(projectId, null);
  }
}

async function nextOrder(projectId: string): Promise<number> {
  const count = await prisma.media.count({ where: { projectId } });
  return count;
}
