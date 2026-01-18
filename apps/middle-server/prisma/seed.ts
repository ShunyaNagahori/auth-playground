import { randomUUID } from "node:crypto";
import { PrismaClient } from "../src/generated/client";

const prisma = new PrismaClient();

async function main() {
  const apiKey = randomUUID();

  const client = await prisma.apiClient.create({
    data: {
      name: "sample-client",
      apiKey,
    },
  });

  console.log("API Client created:");
  console.log({
    id: client.id,
    name: client.name,
    apiKey: client.apiKey,
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
