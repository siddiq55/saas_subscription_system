require('dotenv').config()
const { PrismaClient } = require('@prisma/client')
const { PrismaNeon } = require('@prisma/adapter-neon')

const adapter = new PrismaNeon({
  connectionString: process.env.DATABASE_URL,
})

const prisma = new PrismaClient({ adapter })

async function main() {
  await prisma.plan.deleteMany()

  await prisma.plan.createMany({
    data: [
      {
        name: 'Free',
        price: 0,
        stripePriceId: 'free_plan',
        maxProjects: 1,
        maxApiCalls: 100,
        maxMembers: 1,
        hasAnalytics: false,
        hasExport: false,
      },
      {
        name: 'Pro',
        price: 33,
        stripePriceId: process.env.STRIPE_PRO_PRICE_ID,
        maxProjects: 10,
        maxApiCalls: 10000,
        maxMembers: 5,
        hasAnalytics: true,
        hasExport: true,
      },
      {
        name: 'Enterprise',
        price: 106,
        stripePriceId: process.env.STRIPE_ENTERPRISE_PRICE_ID,
        maxProjects: -1,
        maxApiCalls: -1,
        maxMembers: -1,
        hasAnalytics: true,
        hasExport: true,
      },
    ]
  })

  console.log('Plans seeded successfully!')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())