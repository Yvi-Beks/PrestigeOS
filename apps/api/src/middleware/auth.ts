import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export function requireAuth(_req: Request, res: Response, next: NextFunction) {
  const header = _req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : "";
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) return res.status(500).json({ error: "Authentication is not configured" });
  try {
    const payload = jwt.verify(token, secret) as jwt.JwtPayload;
    if (typeof payload.sub !== "string") throw new Error("Invalid token");
    res.locals.userId = payload.sub;
    next();
  } catch {
    return res.status(401).json({ error: "Session expired. Please sign in again." });
  }
}
