import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";

export const reservationsRouter = Router();
const input = z.object({
  propertyId: z.string().min(1),
  guestName: z.string().trim().min(2).max(100),
  guestEmail: z.string().trim().email().max(254),
  checkIn: z.coerce.date(),
  checkOut: z.coerce.date(),
  guests: z.coerce.number().int().min(1).max(100),
  status: z.enum(["PENDING", "CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "CANCELLED"]).default("CONFIRMED")
});

reservationsRouter.get("/", async (_req, res) => {
  try {
    const items = await prisma.reservation.findMany({
      where: { property: { ownerId: res.locals.userId } },
      include: { property: { select: { id: true, name: true, city: true } } },
      orderBy: { checkIn: "asc" }
    });
    res.json(items);
  } catch { res.status(500).json({ error: "Unable to load reservations" }); }
});

reservationsRouter.post("/", async (req, res) => {
  const parsed = input.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Please check the reservation details", details: parsed.error.flatten() });
  const data = parsed.data;
  if (data.checkOut <= data.checkIn) return res.status(400).json({ error: "Check-out must be after check-in" });
  try {
    const property = await prisma.property.findFirst({ where: { id: data.propertyId, ownerId: res.locals.userId } });
    if (!property) return res.status(404).json({ error: "Property not found" });
    if (data.guests > property.maxGuests) return res.status(400).json({ error: "Guest count exceeds property capacity" });
    const overlap = await prisma.reservation.findFirst({
      where: { propertyId: property.id, status: { not: "CANCELLED" }, checkIn: { lt: data.checkOut }, checkOut: { gt: data.checkIn } }
    });
    if (overlap) return res.status(409).json({ error: "This property is already booked for these dates" });
    const nights = Math.ceil((data.checkOut.getTime() - data.checkIn.getTime()) / 86400000);
    const item = await prisma.reservation.create({
      data: { ...data, guestEmail: data.guestEmail.toLowerCase(), totalAmount: Number(property.nightlyRate) * nights },
      include: { property: { select: { id: true, name: true, city: true } } }
    });
    res.status(201).json(item);
  } catch { res.status(500).json({ error: "Unable to create reservation" }); }
});

reservationsRouter.patch("/:id/status", async (req, res) => {
  const parsed = z.object({ status: z.enum(["PENDING", "CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "CANCELLED"]) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid reservation status" });
  try {
    const item = await prisma.reservation.findFirst({ where: { id: req.params.id, property: { ownerId: res.locals.userId } } });
    if (!item) return res.status(404).json({ error: "Reservation not found" });
    const updated = await prisma.reservation.update({ where: { id: item.id }, data: { status: parsed.data.status } });
    res.json(updated);
  } catch { res.status(500).json({ error: "Unable to update reservation" }); }
});
