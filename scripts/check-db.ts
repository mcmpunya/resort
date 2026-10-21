import { PrismaClient } from '@prisma/client'
const db = new PrismaClient()
async function main() {
  const counts = {
    rooms: await db.room.count(),
    users: await db.user.count(),
    rules: await db.pricingRule.count(),
    reviews: await db.review.count(),
    apiKeys: await db.apiKey.count(),
    holidays: await db.holiday.count(),
    bookings: await db.booking.count(),
    overrides: await db.pricingOverride.count(),
  }
  console.log(JSON.stringify(counts, null, 2))
  const users = await db.user.findMany({ select: { email: true, role: true, passwordHash: true } })
  console.log('users:', users.map(u => `${u.email} (${u.role}) hash:${u.passwordHash ? 'yes' : 'no'}`).join(', '))
  const keys = await db.apiKey.findMany({ select: { prefix: true, name: true, rateLimit: true, active: true } })
  console.log('apiKeys:', JSON.stringify(keys))
  const holidays = await db.holiday.findMany({ select: { date: true, nameEn: true } })
  console.log('holidays:', holidays.map(h => `${h.date.toISOString().slice(0, 10)} ${h.nameEn}`).join(', '))
  const rules = await db.pricingRule.findMany({ select: { name: true, kind: true, mode: true, value: true, active: true } })
  console.log('rules:', rules.map(r => `${r.name}[${r.kind}/${r.mode}=${r.value}]${r.active ? '' : '(off)'}`).join(', '))
}
main().finally(() => db.$disconnect())
