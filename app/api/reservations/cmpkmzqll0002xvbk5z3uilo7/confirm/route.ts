import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {

  const { id } = await params;

  try {

    const result =
      await prisma.$transaction(async (tx) => {

        const reservation =
          await tx.reservation.findUnique({
            where: { id },
          });

        if (!reservation) {
          throw new Error("NOT_FOUND");
        }
        if (reservation.status !== "PENDING") {
            throw new Error("INVALID");
        }

        if (
          new Date() > reservation.expiresAt
        ) {
          throw new Error("EXPIRED");
        }

        await tx.inventory.updateMany({
          where: {
            productId: reservation.productId,
            warehouseId:
              reservation.warehouseId,
          },

          data: {
            totalQuantity: {
              decrement:
                reservation.quantity,
            },

            reservedQuantity: {
              decrement:
                reservation.quantity,
            },
          },
        });

        return await tx.reservation.update({
          where: { id },

          data: {
            status: "CONFIRMED",
          },
        });
      });

    return NextResponse.json(result);

  } catch (e: any) {

    if (e.message === "EXPIRED") {

      return NextResponse.json(
        { error: "Reservation expired" },
        { status: 410 }
      );
    }

    return NextResponse.json(
      { error: "Failed" },
      { status: 400 }
    );
  }
}