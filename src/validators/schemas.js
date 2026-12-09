import { z } from "zod";

const str = z.string().trim().min(1);
const url = z.string().trim().max(500);

export const login = z.object({ email: z.string().trim().email(), password: z.string().min(1) });
export const contact = z.object({
  name: str.max(100),
  email: z.string().trim().email().max(200),
  message: str.max(5000),
});
export const profile = z.object({
  name: str,
  role: str,
  tagline: z.string().trim(),
  about: z.array(z.string().trim().min(1)),
  experienceYears: z.number().min(0),
  email: z.string().trim().email(),
  phone: z.string().trim().max(30).default(""),
  github: url,
  linkedin: url,
  available: z.boolean(),
});
export const skill = z.object({ group: str, items: z.array(str), order: z.number().int().optional() });
export const service = z.object({
  title: str,
  text: str,
  icon: z.enum(["layers", "card", "radio", "cpu"]),
  order: z.number().int().optional(),
});
export const project = z.object({
  title: str,
  text: str,
  tags: z.array(str),
  link: url.default(""),
  repo: url.default(""),
  order: z.number().int().optional(),
});
export const experience = z.object({
  role: str,
  org: str,
  period: str,
  text: z.string().trim(),
  order: z.number().int().optional(),
});
