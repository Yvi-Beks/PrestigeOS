import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient, ReservationStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  if (process.env.DEMO_SEED !== "true") {
    throw new Error("Demo seeding is disabled. Set DEMO_SEED=true explicitly to continue.");
  }

  const email = (process.env.DEMO_EMAIL ?? "demo@prestigeos.app").toLowerCase();
  const password = process.env.DEMO_PASSWORD;
  if (!password || password.length < 12) {
    throw new Error("Set DEMO_PASSWORD to a unique password of at least 12 characters before seeding.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.upsert({
    where: { email },
    update: { name: "Camille Martin", passwordHash },
    create: { name: "Camille Martin", email, passwordHash, role: "OWNER" }
  });

  const properties = [
    { id: "demo-property-paris", name: "Haussmann Élégance", address: "18 avenue Victor Hugo", city: "Paris", bedrooms: 3, maxGuests: 6, nightlyRate: 285 },
    { id: "demo-property-lyon", name: "Les Balcons de Lyon", address: "7 place Bellecour", city: "Lyon", bedrooms: 2, maxGuests: 4, nightlyRate: 165 },
    { id: "demo-property-bordeaux", name: "La Suite des Chartrons", address: "42 cours de la Martinique", city: "Bordeaux", bedrooms: 2, maxGuests: 4, nightlyRate: 145 },
    { id: "demo-property-nice", name: "Villa Azur", address: "9 promenade des Anglais", city: "Nice", bedrooms: 4, maxGuests: 8, nightlyRate: 390 }
  ];

  for (const property of properties) {
    await prisma.property.upsert({
      where: { id: property.id },
      update: { ...property, ownerId: user.id },
      create: { ...property, ownerId: user.id }
    });
  }

  const now = new Date();
  const daysFromNow = (days: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, 15);
  const stays = [
    { id: "demo-reservation-1", propertyId: "demo-property-paris", guestName: "Sophie Laurent", guestEmail: "sophie@example.test", checkIn: daysFromNow(3), checkOut: daysFromNow(7), guests: 2, totalAmount: 1140, status: ReservationStatus.CONFIRMED },
    { id: "demo-reservation-2", propertyId: "demo-property-lyon", guestName: "Thomas Bernard", guestEmail: "thomas@example.test", checkIn: daysFromNow(5), checkOut: daysFromNow(8), guests: 3, totalAmount: 495, status: ReservationStatus.PENDING },
    { id: "demo-reservation-3", propertyId: "demo-property-bordeaux", guestName: "Emma Petit", guestEmail: "emma@example.test", checkIn: daysFromNow(-12), checkOut: daysFromNow(-8), guests: 2, totalAmount: 580, status: ReservationStatus.CHECKED_OUT },
    { id: "demo-reservation-4", propertyId: "demo-property-nice", guestName: "Lucas Moreau", guestEmail: "lucas@example.test", checkIn: daysFromNow(12), checkOut: daysFromNow(17), guests: 5, totalAmount: 1950, status: ReservationStatus.CONFIRMED },
    { id: "demo-reservation-5", propertyId: "demo-property-paris", guestName: "Inès Robert", guestEmail: "ines@example.test", checkIn: daysFromNow(-4), checkOut: daysFromNow(-1), guests: 2, totalAmount: 855, status: ReservationStatus.CHECKED_OUT }
  ];

  for (const stay of stays) {
    await prisma.reservation.upsert({ where: { id: stay.id }, update: stay, create: stay });
  }

  console.log(`Demo workspace ready: ${email} · ${properties.length} properties · ${stays.length} reservations`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(async () => { await prisma.$disconnect(); });
