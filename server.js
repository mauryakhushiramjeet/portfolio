import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import routes from "./src/routes/index.js";
import prisma from "./src/prisma.js";
import { notFound, errorHandler } from "./src/middleware/error.js";

if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is required");

const app = express();
app.use(helmet());
app.use(cors({ origin: (process.env.CORS_ORIGIN || "*").split(",") }));
app.use(express.json({ limit: "100kb" }));

app.get("/health", (_req, res) => res.json({ data: { ok: true } }));
app.use("/api", routes);
app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 4000;
const server = app.listen(port, () => console.log(`API listening on :${port}`));

const shutdown = async () => {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
