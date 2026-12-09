import { removeFile } from "../utils/image.js";

// multipart sends every value as a string; convert back to the types the validator expects.
// JSON requests pass through untouched.
export const normalizeProfileForm = (req, _res, next) => {
  if (!String(req.headers["content-type"] || "").startsWith("multipart/form-data")) return next();
  const b = { ...req.body };

  if (typeof b.about === "string") {
    try {
      const parsed = JSON.parse(b.about);
      b.about = Array.isArray(parsed) ? parsed : [b.about];
    } catch {
      b.about = [b.about]; // a single plain paragraph
    }
  }
  if (b.experienceYears !== undefined && b.experienceYears !== "") b.experienceYears = Number(b.experienceYears);
  if (typeof b.available === "string") b.available = b.available === "true";
  req.body = b;
  next();
};

// If validation/saving fails after multer stored a file, delete it so no orphans are left.
export const cleanupUploadOnError = async (err, req, _res, next) => {
  if (req.file) await removeFile(req.file.filename);
  next(err);
};
