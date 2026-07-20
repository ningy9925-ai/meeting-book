import { NextRequest, NextResponse } from "next/server";
import { BookingStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { formatDate, formatDisplayDate } from "@/lib/utils";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;

  const room = await prisma.room.findUnique({
    where: { id },
    include: {
      slots: {
        where: { date: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } },
        include: {
          bookings: {
            where: { status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] } },
          },
        },
        orderBy: [{ date: "asc" }, { startTime: "asc" }],
      },
    },
  });

  if (!room) {
    return NextResponse.json({ error: "会议室不存在" }, { status: 404 });
  }

  const slots = room.slots.map((slot) => {
    const bookedCount = slot.bookings.length;
    const remaining = Math.max(slot.maxBookings - bookedCount, 0);
    const dateObj = new Date(slot.date);
    return {
      id: slot.id,
      date: formatDisplayDate(dateObj),
      dateRaw: formatDate(dateObj),
      startTime: slot.startTime,
      endTime: slot.endTime,
      maxBookings: slot.maxBookings,
      bookedCount,
      remaining,
      isFull: remaining <= 0,
    };
  });

  return NextResponse.json({ ...room, slots });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await req.json();

    const room = await prisma.room.update({
      where: { id },
      data: {
        name: body.name,
        description: body.description,
        location: body.location,
        capacity: body.capacity,
        active: body.active,
      },
    });

    return NextResponse.json(room);
  } catch {
    return NextResponse.json({ error: "更新失败" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    await prisma.room.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "删除失败" }, { status: 500 });
  }
}
