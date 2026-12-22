/**
 * ກຽມຖານຂໍ້ມູນກ່ອນເປີດເວັບ — service "migrate" ໃນ docker-compose.prod.yml ລັນຄັ້ງດຽວແລ້ວຈົບ
 */
import { execFileSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const prismaCli = "node_modules/.bin/prisma";

async function main() {
  execFileSync(prismaCli, ["db", "push", "--skip-generate"], { stdio: "inherit" });

  const users = await prisma.user.count();
  if (users === 0) {
    console.log("No users yet — running prisma/seed.ts");
    execFileSync("bun", ["prisma/seed.ts"], { stdio: "inherit" });
  }
}

try {
  await main();
} finally {
  await prisma.$disconnect();
}
