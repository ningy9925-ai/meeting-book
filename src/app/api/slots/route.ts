import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { z } from "zod";

export async function GET() {
  const slots = await prisma.timeSlot.findMany({
    where: { date: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } },
    include: {
      room: true,
      bookings: {
        where: { status: { in: ["PENDING", "CONFIRMED"] } },
      },
    },
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
  });

  const data = slots.map((slot) => ({
    id: slot.id,
    roomId: slot.roomId,
    roomName: slot.room.name,
    date: slot.date.toISOString().slice(0, 10),
    startTime: slot.startTime,
    endTime: slot.endTime,
    maxBookings: slot.maxBookings,
    bookedCount: slot.bookings.length,
    remaining: Math.max(slot.maxBookings - slot.bookings.length, 0),
  }));

  return NextResponse.json(data);
}

const createSchema = z.object({
  roomId: z.string(),
  date: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  maxBookings: z.number().int().positive().default(1),
});

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "参数错误" }, { status: 400 });
    }

    const slot = await prisma.timeSlot.create({
      data: {
        roomId: parsed.data.roomId,
        date: new Date(parsed.data.date),
        startTime: parsed.data.startTime,
        endTime: parsed.data.endTime,
        maxBookings: parsed.data.maxBookings,
      },
      include: { room: true },
    });

    return NextResponse.json(slot, { status: 201 });
  } catch {
    return NextResponse.json({ error: "创建时段失败，可能已存在相同时段" }, { status: 400 });
  }
}
