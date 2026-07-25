import { randomBytes } from "crypto";
import { StorageClient } from "@supabase/storage-js";
import sharp from "sharp";

const BUCKET = process.env.SUPABASE_STORAGE_BUCKET ?? "portfolio-media";

/**
 * We only need Storage, not the full supabase-js client — that pulls in
 * realtime-js, which eagerly resolves a WebSocket constructor at
 * construction time and throws on Node < 22. storage-js has no such
 * dependency, so we talk to the Storage REST API directly.
 */
function getClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set to store media.");
  }
  return new StorageClient(`${url}/storage/v1`, {
    apikey: key,
    Authorization: `Bearer ${key}`,
  });
}

export type StoredImage = {
  url: string;
  thumbnailUrl: string;
  width: number;
  height: number;
};

export type StoredFile = { url: string };

function publicUrlFor(objectPath: string): string {
  const { data } = getClient().from(BUCKET).getPublicUrl(objectPath);
  return data.publicUrl;
}

async function uploadObject(objectPath: string, data: Buffer, contentType: string): Promise<void> {
  const { error } = await getClient().from(BUCKET).upload(objectPath, data, { contentType, upsert: true });
  if (error) throw new Error(`Failed to upload ${objectPath}: ${error.message}`);
}

/**
 * Supabase Storage-backed provider. Resizes to a max display width and
 * generates a thumbnail, both re-encoded as webp, then uploads both objects
 * under `<projectId>/...` in the shared bucket.
 */
export async function storeImage(buffer: Buffer, projectId: string, baseName: string): Promise<StoredImage> {
  const hash = randomBytes(4).toString("hex");
  const fullPath = `${projectId}/${baseName}-${hash}.webp`;
  const thumbPath = `${projectId}/${baseName}-${hash}-thumb.webp`;

  const source = sharp(buffer).rotate();

  const { data: fullData, info } = await source
    .clone()
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });
  await uploadObject(fullPath, fullData, "image/webp");

  const thumbData = await source.clone().resize({ width: 480, withoutEnlargement: true }).webp({ quality: 75 }).toBuffer();
  await uploadObject(thumbPath, thumbData, "image/webp");

  return {
    url: publicUrlFor(fullPath),
    thumbnailUrl: publicUrlFor(thumbPath),
    width: info.width,
    height: info.height,
  };
}

const EXT_CONTENT_TYPE: Record<string, string> = {
  gif: "image/gif",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
};

export async function storeRawFile(buffer: Buffer, projectId: string, baseName: string, ext: string): Promise<StoredFile> {
  const hash = randomBytes(4).toString("hex");
  const objectPath = `${projectId}/${baseName}-${hash}.${ext}`;
  await uploadObject(objectPath, buffer, EXT_CONTENT_TYPE[ext] ?? "application/octet-stream");
  return { url: publicUrlFor(objectPath) };
}

function objectPathFromUrl(url: string): string | null {
  const marker = `/object/public/${BUCKET}/`;
  const index = url.indexOf(marker);
  if (index === -1) return null;
  return decodeURIComponent(url.slice(index + marker.length));
}

export async function deleteStoredFile(url: string): Promise<void> {
  const objectPath = objectPathFromUrl(url);
  if (!objectPath) return;
  await getClient().from(BUCKET).remove([objectPath]);
}

export async function deleteProjectMediaDir(projectId: string): Promise<void> {
  const client = getClient();
  const { data: entries, error } = await client.from(BUCKET).list(projectId);
  if (error || !entries?.length) return;
  await client.from(BUCKET).remove(entries.map((entry) => `${projectId}/${entry.name}`));
}
