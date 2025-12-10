// scripts/test-prisma.js
let PrismaClient;
try {
  // usual location
  PrismaClient = require('@prisma/client').PrismaClient;
  console.log("Using @prisma/client from node_modules");
} catch (e1) {
  try {
    // Next.js sometimes generates client at app/generated/prisma
    PrismaClient = require('../app/generated/prisma').PrismaClient;
    console.log("Using generated prisma client at app/generated/prisma");
  } catch (e2) {
    console.error("Could not require Prisma client from either location.");
    console.error("Error1:", e1 && e1.message);
    console.error("Error2:", e2 && e2.message);
    process.exit(1);
  }
}

const prisma = new PrismaClient();

async function main(){
  const u = await prisma.user.create({
    data: { username: "tester", email: "tester@example.com", password: "hash" }
  });
  console.log("Created user:", u);
  const files = await prisma.file.findMany();
  console.log("Files:", files);
  await prisma.$disconnect();
}

main().catch(e => { console.error(e); prisma.$disconnect(); process.exit(1); });
