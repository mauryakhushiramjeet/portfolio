import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../prisma.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { publicUrl, removeFile, isRealImage } from "../utils/image.js";

const DUMMY_HASH = bcrypt.hashSync("dummy-password", 10);

export const login = async (req, res) => {
  const { email, password } = req.body;
  const admin = await prisma.admin.findUnique({ where: { email: email.toLowerCase() } });
  const ok = await bcrypt.compare(password, admin ? admin.passwordHash : DUMMY_HASH);
  if (!admin || !ok) throw new ApiError(401, "Invalid credentials");
  const token = jwt.sign({ sub: admin.id, email: admin.email }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
  new ApiResponse(200, { token }).send(res);
};

export const updateProfile = async (req, res) => {
  const data = { ...req.body };
  let rel;
  let oldImage = "";

  if (req.file) {
    if (!(await isRealImage(req.file.path))) throw new ApiError(400, "File is not a valid image");
    rel = `/uploads/profile/${req.file.filename}`;
    data.image = rel;
    oldImage = (await prisma.profile.findUnique({ where: { id: 1 }, select: { image: true } }))?.image ?? "";
  } else {
    delete data.image; // never let a text field overwrite the stored image path
  }

  const p = await prisma.profile.upsert({ where: { id: 1 }, create: { id: 1, ...data }, update: data });
  if (req.file) await removeFile(oldImage); // old image removed only after the new one is saved

  const { id, updatedAt, ...out } = p;
  new ApiResponse(200, { ...out, image: publicUrl(req, out.image) }).send(res);
};

export const uploadProfileImage = async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Image file is required (form-data field "image")');
  const rel = `/uploads/profile/${req.file.filename}`;
  try {
    if (!(await isRealImage(req.file.path))) throw new ApiError(400, "File is not a valid image");
    const old = await prisma.profile.findUnique({ where: { id: 1 }, select: { image: true } });
    if (!old) throw new ApiError(404, "Profile not found");
    await prisma.profile.update({ where: { id: 1 }, data: { image: rel } });
    await removeFile(old.image); // old image removed only after new one is saved
  } catch (e) {
    await removeFile(rel); // roll back the new file on any failure
    throw e;
  }
  new ApiResponse(200, { image: publicUrl(req, rel) }).send(res);
};

export const deleteProfileImage = async (_req, res) => {
  const old = await prisma.profile.findUnique({ where: { id: 1 }, select: { image: true } });
  if (!old) throw new ApiError(404, "Profile not found");
  await prisma.profile.update({ where: { id: 1 }, data: { image: "" } });
  await removeFile(old.image);
  new ApiResponse(200, { image: "" }).send(res);
};

export const messages = async (_req, res) => {
  new ApiResponse(200, await prisma.message.findMany({ orderBy: { createdAt: "desc" } })).send(res);
};

// Generic CRUD factory for list-type resources
export const crud = (model) => {
  const parseId = (req) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) throw new ApiError(400, "Invalid id");
    return id;
  };
  return {
    list: async (_req, res) =>
      new ApiResponse(200, await prisma[model].findMany({ orderBy: [{ order: "asc" }, { id: "asc" }] })).send(res),
    create: async (req, res) => new ApiResponse(201, await prisma[model].create({ data: req.body })).send(res),
    update: async (req, res) =>
      new ApiResponse(200, await prisma[model].update({ where: { id: parseId(req) }, data: req.body })).send(res),
    remove: async (req, res) => {
      await prisma[model].delete({ where: { id: parseId(req) } });
      new ApiResponse(200, { deleted: true }).send(res);
    },
  };
};
