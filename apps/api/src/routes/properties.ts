import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";

export const propertiesRouter = Router();
const propertyInput = z.object({
  name: z.string().trim().min(2).max(100),
  address: z.string().trim().min(3).max(180),
  city: z.string().trim().min(2).max(100),
  bedrooms: z.coerce.number().int().min(0).max(50),
  maxGuests: z.coerce.number().int().min(1).max(100),
  nightlyRate: z.coerce.number().positive().max(100000)
});

propertiesRouter.get("/", async (_req, res) => {
  try {
    const items = await prisma.property.findMany({
      where: { ownerId: res.locals.userId },
      include: { _count: { select: { reservations: true } } },
      orderBy: { createdAt: "desc" }
    });
    res.json(items);
  } catch { res.status(500).json({ error: "Unable to load properties" }); }
});

propertiesRouter.post("/", async (req, res) => {
  const parsed = propertyInput.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Please check the property details", details: parsed.error.flatten() });
  try {
    const item = await prisma.property.create({ data: { ...parsed.data, ownerId: res.locals.userId } });
    res.status(201).json(item);
  } catch { res.status(500).json({ error: "Unable to create property" }); }
});

propertiesRouter.delete("/:id", async (req, res) => {
  try {
    const item = await prisma.property.findFirst({ where: { id: req.params.id, ownerId: res.locals.userId } });
    if (!item) return res.status(404).json({ error: "Property not found" });
    if (await prisma.reservation.count({ where: { propertyId: item.id } })) return res.status(409).json({ error: "This property has reservations and cannot be deleted yet" });
    await prisma.property.delete({ where: { id: item.id } });
    res.status(204).end();
  } catch { res.status(500).json({ error: "Unable to delete property" }); }
});
