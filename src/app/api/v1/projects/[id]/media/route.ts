import type { NextRequest } from "next/server";
import type { MediaType } from "@prisma/client";
import { getCurrentUser } from "@/server/auth";
import { withApiHandler, jsonCreated, jsonOk } from "@/server/http";
import { ValidationError } from "@/server/errors";
import { mediaEmbedSchema } from "@/server/dto/project.schemas";
import { addProjectEmbed, uploadProjectImage, uploadProjectVideo } from "@/server/services/media.service";
import { listProjectMedia } from "@/server/repositories/media.repository";
import { getOwnedProject } from "@/server/services/project.service";

type Ctx = { params: Promise<{ id: string }> };

const IMAGE_TYPES = new Set<MediaType>(["COVER", "GALLERY", "ARCHITECTURE_DIAGRAM"]);
const VIDEO_TYPES = new Set<MediaType>(["VIDEO_UPLOAD", "SCREEN_RECORDING", "DEMO_GIF"]);

export const GET = withApiHandler(async (_req: NextRequest, ctx: Ctx) => {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  await getOwnedProject(user.id, id);
  const media = await listProjectMedia(id);
  return jsonOk(media);
});

export const POST = withApiHandler(async (req: NextRequest, ctx: Ctx) => {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  const contentType = req.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData();
    const file = form.get("file");
    const type = form.get("type") as MediaType | null;
    if (!(file instanceof File)) throw new ValidationError("Missing file");
    if (!type) throw new ValidationError("Missing media type");

    let media;
    if (IMAGE_TYPES.has(type)) {
      media = await uploadProjectImage(user.id, id, file, type);
    } else if (VIDEO_TYPES.has(type)) {
      media = await uploadProjectVideo(user.id, id, file, type);
    } else {
      throw new ValidationError("Unsupported media type");
    }

    return jsonCreated(media);
  }

  const body = await req.json();
  const input = mediaEmbedSchema.parse(body);
  const media = await addProjectEmbed(user.id, id, { type: input.type ?? "SCREEN_RECORDING", url: input.url, altText: input.altText, caption: input.caption });
  return jsonCreated(media);
});
