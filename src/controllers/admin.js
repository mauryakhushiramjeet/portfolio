import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../prisma.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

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
  const p = await prisma.profile.upsert({ where: { id: 1 }, create: { id: 1, ...req.body }, update: req.body });
  const { id, updatedAt, ...data } = p;
  new ApiResponse(200, data).send(res);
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
