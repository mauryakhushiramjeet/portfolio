import { Router } from "express";
import rateLimit from "express-rate-limit";
import wrap from "../utils/asyncHandler.js";
import validate from "../middleware/validate.js";
import auth from "../middleware/auth.js";
import upload from "../middleware/upload.js";
import { normalizeProfileForm, cleanupUploadOnError } from "../middleware/profileForm.js";
import * as s from "../validators/schemas.js";
import * as pub from "../controllers/public.js";
import * as admin from "../controllers/admin.js";

const router = Router();
const limiter = (max) => rateLimit({ windowMs: 15 * 60 * 1000, max, standardHeaders: true, legacyHeaders: false });

// Public
router.get("/profile", wrap(pub.profile));
router.get("/skills", wrap(pub.skills));
router.get("/services", wrap(pub.services));
router.get("/projects", wrap(pub.projects));
router.get("/experience", wrap(pub.experience));
router.post("/contact", limiter(10), validate(s.contact), wrap(pub.contact));

// Admin
router.post("/admin/login", limiter(10), validate(s.login), wrap(admin.login));
router.use("/admin", auth);
const saveProfile = [upload, normalizeProfileForm, validate(s.profile), wrap(admin.updateProfile), cleanupUploadOnError];
router.route("/admin/profile").post(...saveProfile).put(...saveProfile);
router.route("/admin/profile/image").post(upload, wrap(admin.uploadProfileImage)).put(upload, wrap(admin.uploadProfileImage));
router.delete("/admin/profile/image", wrap(admin.deleteProfileImage));
router.get("/admin/messages", wrap(admin.messages));

for (const [path, model, schema] of [
  ["skills", "skill", s.skill],
  ["services", "service", s.service],
  ["projects", "project", s.project],
  ["experience", "experience", s.experience],
]) {
  const c = admin.crud(model);
  router.get(`/admin/${path}`, wrap(c.list));
  router.post(`/admin/${path}`, validate(schema), wrap(c.create));
  router.put(`/admin/${path}/:id`, validate(schema), wrap(c.update));
  router.delete(`/admin/${path}/:id`, wrap(c.remove));
}

export default router;
