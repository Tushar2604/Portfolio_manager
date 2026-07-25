import { randomBytes } from "crypto";
import { mkdir, rm, unlink, writeFile } from "fs/promises";
import path from "path";
import sharp from "sharp";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const UPLOADS_SUBDIR = "uploads";

export type StoredImage = {
  url: string;
  thumbnailUrl: string;
  width: number;
  height: number;
};

export type StoredFile = { url: string };

function publicUrlFor(...segments: string[]): string {
  return "/" + [UPLOADS_SUBDIR, ...segments].join("/");
}

async function ensureProjectDir(projectId: string): Promise<string> {
  const dir = path.join(PUBLIC_DIR, UPLOADS_SUBDIR, projectId);
  await mkdir(dir, { recursive: true });
  return dir;
}

/**
 * Local-disk storage provider. Resizes to a max display width and generates
 * a thumbnail, both re-encoded as webp. Swapping to an object-store backend
 * later only means reimplementing this module's two functions.
 */
export async function storeImage(buffer: Buffer, projectId: string, baseName: string): Promise<StoredImage> {
  const dir = await ensureProjectDir(projectId);
  const hash = randomBytes(4).toString("hex");
  const fullName = `${baseName}-${hash}.webp`;
  const thumbName = `${baseName}-${hash}-thumb.webp`;

  const source = sharp(buffer).rotate();

  const { data: fullData, info } = await source
    .clone()
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });
  await writeFile(path.join(dir, fullName), fullData);

  const thumbData = await source.clone().resize({ width: 480, withoutEnlargement: true }).webp({ quality: 75 }).toBuffer();
  await writeFile(path.join(dir, thumbName), thumbData);

  return {
    url: publicUrlFor(projectId, fullName),
    thumbnailUrl: publicUrlFor(projectId, thumbName),
    width: info.width,
    height: info.height,
  };
}

export async function storeRawFile(buffer: Buffer, projectId: string, baseName: string, ext: string): Promise<StoredFile> {
  const dir = await ensureProjectDir(projectId);
  const hash = randomBytes(4).toString("hex");
  const fileName = `${baseName}-${hash}.${ext}`;
  await writeFile(path.join(dir, fileName), buffer);
  return { url: publicUrlFor(projectId, fileName) };
}

export async function deleteProjectMediaDir(projectId: string): Promise<void> {
  const dir = path.join(PUBLIC_DIR, UPLOADS_SUBDIR, projectId);
  await rm(dir, { recursive: true, force: true });
}

export async function deleteStoredFile(url: string): Promise<void> {
  if (!url.startsWith(`/${UPLOADS_SUBDIR}/`)) return;
  const relative = url.slice(1);
  const fullPath = path.join(PUBLIC_DIR, relative);
  try {
    await unlink(fullPath);
  } catch {
    // already gone — nothing to clean up
  }
}
