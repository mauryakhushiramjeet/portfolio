import prisma from "../prisma.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { publicUrl } from "../utils/image.js";

const byOrder = [{ order: "asc" }, { id: "asc" }];
const strip = (rows) => rows.map(({ order, ...r }) => r);

export const profile = async (req, res) => {
  const p = await prisma.profile.findUnique({ where: { id: 1 } });
  if (!p) throw new ApiError(404, "Profile not found");
  const { id, updatedAt, ...data } = p;
  new ApiResponse(200, { ...data, image: publicUrl(req, data.image) }).send(res);
};

export const skills = async (_req, res) => {
  const rows = await prisma.skill.findMany({ orderBy: byOrder });
  new ApiResponse(200, rows.map(({ group, items }) => ({ group, items }))).send(res);
};

export const services = async (_req, res) => {
  const rows = await prisma.service.findMany({ orderBy: byOrder });
  new ApiResponse(200, rows.map(({ title, text, icon }) => ({ title, text, icon }))).send(res);
};

export const projects = async (_req, res) => {
  const rows = await prisma.project.findMany({ orderBy: byOrder });
  new ApiResponse(200, rows.map(({ title, text, tags, link, repo }) => ({ title, text, tags, link, repo }))).send(res);
};

export const experience = async (_req, res) => {
  const rows = await prisma.experience.findMany({ orderBy: byOrder });
  new ApiResponse(200, rows.map(({ role, org, period, text }) => ({ role, org, period, text }))).send(res);
};

export const contact = async (req, res) => {
  const m = await prisma.message.create({ data: req.body });
  new ApiResponse(201, { id: m.id }).send(res);
};
