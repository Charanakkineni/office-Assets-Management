// app/lib/upload.ts
import fs from "fs";
import path from "path";

export const ensureUploadDir = () => {
  const dir = path.join(process.cwd(), "public/uploads");
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
};

export const saveFiles = async (files: File[]): Promise<string[]> => {
  if (files.length === 0) return [];

  ensureUploadDir();
  const urls: string[] = [];

  for (const file of files) {
    if (!file || file.size === 0) continue;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const filename = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}-${file.name}`;
    const filepath = path.join(process.cwd(), "public/uploads", filename);

    fs.writeFileSync(filepath, buffer);
    urls.push(`/uploads/${filename}`);
  }

  return urls;
};

export const removeImageUrlsFromDisk = (urls?: string[]) => {
  if (!urls || urls.length === 0) return;

  for (const url of urls) {
    const fullPath = path.join(process.cwd(), "public", url);
    if (fs.existsSync(fullPath)) {
      try {
        fs.unlinkSync(fullPath);
      } catch (err) {
        console.error("Failed to delete file:", fullPath, err);
      }
    }
  }
};