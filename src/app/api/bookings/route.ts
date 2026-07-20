import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { createBooking } from "@/lib/bookings";
import { z } from "zod";

export async function GET() {
  try {
    const user = await requireUser();

    const bookings = await prisma.booking.findMany({
      where: { userId: user.id },
      include: {
        slot: { include: { room: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const data = bookings.map((b) => ({
      id: b.id,
      status: b.status,
      note: b.note,
      createdAt: b.createdAt.toISOString(),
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
    return NextResponse.json({ error: "获取失败" }, { status: 500 });
  }
}

const createSchema = z.object({
  slotId: z.string(),
  note: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "参数错误" }, { status: 400 });
    }

    const booking = await createBooking({
      userId: user.id,
      slotId: parsed.data.slotId,
      note: parsed.data.note,
    });

    return NextResponse.json(booking, { status: 201 });
  } catch (e) {
    if (e instanceof Error) {
      if (e.message === "UNAUTHORIZED") {
        return NextResponse.json({ error: "请先登录" }, { status: 401 });
      }
      if (e.message === "SLOT_FULL") {
        return NextResponse.json({ error: "该时段已满，请选择其他时段" }, { status: 409 });
      }
      if (e.message === "ALREADY_BOOKED") {
        return NextResponse.json({ error: "您已预约该时段" }, { status: 409 });
      }
      if (e.message === "SLOT_NOT_FOUND") {
        return NextResponse.json({ error: "时段不存在" }, { status: 404 });
      }
    }
    return NextResponse.json({ error: "预约失败" }, { status: 500 });
  }
}
