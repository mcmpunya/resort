import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const emails = await db.emailLog.findMany({ orderBy: { createdAt: "desc" }, take: 3 });
console.log(emails.map((e) => `${e.status} | ${e.provider} | ${e.to} | ${e.subject.slice(0, 50)}`).join("\n"));
console.log("---");
const bookings = await db.booking.findMany({ orderBy: { createdAt: "desc" }, take: 2 });
console.log(bookings.map((b) => `${b.reference} | ${b.guestName} | RM${b.total} | ${b.status}`).join("\n"));
await db.$disconnect();
