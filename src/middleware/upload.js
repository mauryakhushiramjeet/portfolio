import fs from "node:fs";
import crypto from "node:crypto";
import multer from "multer";
import ApiError from "../utils/ApiError.js";
import { PROFILE_DIR } from "../utils/image.js";

fs.mkdirSync(PROFILE_DIR, { recursive: true });

const EXT = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

const upload = multer({
  storage: multer.diskStorage({
    destination: PROFILE_DIR,
    // random name; original filename is never trusted
    filename: (_req, file, cb) => cb(null, `${crypto.randomUUID()}${EXT[file.mimetype]}`),
  }),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) =>
    EXT[file.mimetype] ? cb(null, true) : cb(new ApiError(400, "Only JPG, PNG or WEBP images are allowed")),
});

export default upload.single("image");
