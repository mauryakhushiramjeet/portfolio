import fs from "node:fs/promises";
import path from "node:path";

export const UPLOAD_ROOT = path.resolve("uploads");
export const PROFILE_DIR = path.join(UPLOAD_ROOT, "profile");

// "/uploads/profile/abc.jpg" -> "http://host/uploads/profile/abc.jpg"
export const publicUrl = (req, rel) => {
  if (!rel) return "";
  const base = process.env.PUBLIC_URL || `${req.protocol}://${req.get("host")}`;
  return `${base.replace(/\/$/, "")}${rel}`;
};

// Remove a stored file by its relative path; never throws, never leaves PROFILE_DIR.
export const removeFile = async (rel) => {
  if (!rel) return;
  const file = path.join(PROFILE_DIR, path.basename(rel));
  await fs.unlink(file).catch(() => {});
};

// Check real file signature (client-sent mimetype can be faked)
export const isRealImage = async (file) => {
  const fh = await fs.open(file, "r");
  try {
    const b = Buffer.alloc(12);
    await fh.read(b, 0, 12, 0);
    const jpeg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    const png = b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    const webp = b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP";
    return jpeg || png || webp;
  } finally {
    await fh.close();
  }
};
