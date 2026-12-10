import "dotenv/config";
import { defineConfig, env } from "prisma/config";

// Prisma CLI (migrate, db push, studio) uses this URL. If you run behind a connection pooler
// (Supabase, Neon, PgBouncer), set DIRECT_URL to the direct, non-pooled connection.
// The app itself connects with DATABASE_URL through the pg adapter in src/prisma.js.
const cliUrl = process.env.DIRECT_URL || env("DATABASE_URL");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node prisma/seed.js",
  },
  datasource: {
    url: cliUrl,
  },
});
