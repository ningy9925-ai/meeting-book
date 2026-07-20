import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export async function GET() {
  try {
    await requireAdmin();

    const bookings = await prisma.booking.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        slot: { include: { room: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const data = bookings.map((b) => ({
      id: b.id,
      status: b.status,
      note: b.note,
      createdAt: b.createdAt.toISOString(),
      user: b.user,
      slot: {
        date: b.slot.date.toISOString().slice(0, 10),
        startTime: b.slot.startTime,
        endTime: b.slot.endTime,
        room: { name: b.slot.room.name, location: b.slot.room.location },
      },
    }));

    return NextResponse.json(data);
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }
    if (e instanceof Error && e.message === "FORBIDDEN") {
      return NextResponse.json({ error: "无权限" }, { status: 403 });
    }
    return NextResponse.json({ error: "获取失败" }, { status: 500 });
  }
}
