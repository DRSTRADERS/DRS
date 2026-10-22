const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function run() {
  const settings = await p.siteSettings.findMany();
  console.log('Site Settings in DB:');
  for (const s of settings) {
    console.log(`${s.key}: ${s.value}`);
  }
  await p.$disconnect();
}

run().catch(console.error);
