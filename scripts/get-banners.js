const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function run() {
  const banners = await p.banner.findMany();
  console.log(JSON.stringify(banners, null, 2));
  await p.$disconnect();
}

run();
