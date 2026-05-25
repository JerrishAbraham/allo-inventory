import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {

  const formData = await req.formData();

    const productId =
        formData.get("productId") as string;

    const warehouseId =
        formData.get("warehouseId") as string;

    const quantity = Number(
        formData.get("quantity")
);

  try {

    const reservation =
      await prisma.$transaction(async (tx) => {

        const updated = await tx.$executeRaw`
          UPDATE "Inventory"
          SET "reservedQuantity" =
            "reservedQuantity" + ${quantity}
          WHERE
            "productId" = ${productId}
            AND "warehouseId" = ${warehouseId}
            AND (
              "totalQuantity" - "reservedQuantity"
            ) >= ${quantity}
        `;

        if (updated === 0) {
          throw new Error("OUT_OF_STOCK");
        }

        return await tx.reservation.create({
          data: {
            productId,
            warehouseId,
            quantity,

            status: "PENDING",

            expiresAt: new Date(
              Date.now() + 10 * 60 * 1000
            ),
          },
        });
      });

    return NextResponse.redirect(
  new URL(
    `http://localhost:3000/reservations/${reservation.id}`
  )
);

  } catch {

    return NextResponse.json(
      { error: "Out of stock" },
      { status: 409 }
    );
  }
}