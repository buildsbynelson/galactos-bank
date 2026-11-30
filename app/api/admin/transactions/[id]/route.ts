import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

// PATCH /api/admin/transactions/[id]
// Body: { createdAt: string (ISO date) }
// Lets an admin edit the recorded date/time of a transaction.
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { id } = await params;
    const { createdAt } = await request.json();

    if (!createdAt) {
      return NextResponse.json(
        { error: "createdAt is required" },
        { status: 400 }
      );
    }

    const newDate = new Date(createdAt);
    if (isNaN(newDate.getTime())) {
      return NextResponse.json(
        { error: "Invalid date" },
        { status: 400 }
      );
    }

    const existing = await prisma.transaction.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Transaction not found" },
        { status: 404 }
      );
    }

    const updated = await prisma.transaction.update({
      where: { id },
      data: { createdAt: newDate },
    });

    return NextResponse.json({ transaction: updated });
  } catch (error: unknown) {
    console.error("Transaction date update error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update transaction" },
      { status: 500 }
    );
  }
}
