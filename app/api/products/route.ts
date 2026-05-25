import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
    

  const products = await prisma.product.findMany({
    include: {
      inventories: {
        include: {
          warehouse: true,
        },
      },
    },
  });

  const formatted = products.map((product) => ({
    id: product.id,
    name: product.name,

    inventories: product.inventories.map((inv) => ({
      warehouseId: inv.warehouse.id,

      warehouseName: inv.warehouse.name,

      available:
        inv.totalQuantity - inv.reservedQuantity,

      total: inv.totalQuantity,
    })),
  }));

  return NextResponse.json(formatted);
}