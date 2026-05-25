import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {

  const warehouse1 = await prisma.warehouse.create({
    data: {
      name: "Mumbai Warehouse",
    },
  });

  const warehouse2 = await prisma.warehouse.create({
    data: {
      name: "Chennai Warehouse",
    },
  });

  const product = await prisma.product.create({
    data: {
      name: "Nike Shoes",
    },
  });

  await prisma.inventory.createMany({
    data: [
      {
        productId: product.id,
        warehouseId: warehouse1.id,
        totalQuantity: 10,
      },
      {
        productId: product.id,
        warehouseId: warehouse2.id,
        totalQuantity: 5,
      },
    ],
  });

  console.log("Seeded successfully");
}

main();