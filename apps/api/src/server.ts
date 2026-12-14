import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { prisma } from "./lib/prisma.js";
import { authRouter } from "./routes/auth.js";
import { requireAuth } from "./middleware/auth.js";
import { propertiesRouter } from "./routes/properties.js";
import { reservationsRouter } from "./routes/reservations.js";

const app = express();
const port = Number(process.env.PORT ?? process.env.API_PORT ?? 4000);
const configuredOrigins = process.env.WEB_ORIGIN ?? "http://localhost:5173";
const corsOrigin = configuredOrigins === "*" ? "*" : configuredOrigins.split(",").map((origin) => origin.trim());

app.use(helmet());
app.use(cors({ origin: corsOrigin }));
app.use(express.json({ limit: "1mb" }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 }), authRouter);
app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", service: "prestigeos-api", database: "connected" });
  } catch {
    res.status(503).json({ status: "degraded", service: "prestigeos-api", database: "unavailable" });
  }
});
app.use("/api", requireAuth);
app.use("/api/properties", propertiesRouter);
app.use("/api/reservations", reservationsRouter);
app.use((_req, res) => res.status(404).json({ error: "Route not found" }));
const server = app.listen(port, () => console.log(`PrestigeOS API listening on port ${port}`));
async function shutdown() {
  server.close(async () => { await prisma.$disconnect(); process.exit(0); });
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
