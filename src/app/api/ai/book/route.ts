import { NextRequest, NextResponse } from "next/server";
import { BookingStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireUser } from "@/lib/session";
import { createBooking } from "@/lib/bookings";
import { parseBookingIntent } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const { input } = await req.json();

    if (!input || typeof input !== "string") {
      return NextResponse.json({ error: "请输入预约描述" }, { status: 400 });
    }

    const parsed = await parseBookingIntent(input);

    if (!parsed.roomName || !parsed.date || !parsed.startTime) {
      return NextResponse.json({
        explanation: parsed.explanation,
        parsed,
        error: "未能完整识别会议室、日期或时间，请换个说法试试",
      });
    }

    const room = await prisma.room.findFirst({
      where: { name: parsed.roomName, active: true },
    });

    if (!room) {
      return NextResponse.json({
        explanation: parsed.explanation,
        parsed,
        error: `未找到会议室：${parsed.roomName}`,
      });
    }

    const slot = await prisma.timeSlot.findFirst({
      where: {
        roomId: room.id,
        date: new Date(parsed.date),
        startTime: parsed.startTime,
      },
    });

    if (!slot) {
      return NextResponse.json({
        explanation: parsed.explanation,
        parsed,
        error: "该时段不存在，请在会议室详情页选择可用时段",
      });
    }

    const booking = await createBooking({
      userId: user.id,
      slotId: slot.id,
      note: parsed.note ?? undefined,
    });

    return NextResponse.json({
      explanation: parsed.explanation,
      parsed,
      booking: { id: booking.id, status: booking.status },
    });
  } catch (e) {
    if (e instanceof Error) {
      if (e.message === "UNAUTHORIZED") {
        return NextResponse.json({ error: "请先登录" }, { status: 401 });
      }
      if (e.message === "SLOT_FULL") {
        return NextResponse.json({ error: "该时段已满" }, { status: 409 });
      }
      if (e.message === "ALREADY_BOOKED") {
        return NextResponse.json({ error: "您已预约该时段" }, { status: 409 });
      }
    }
    return NextResponse.json({ error: "智能预约失败" }, { status: 500 });
  }
}

export async function GET() {
  try {
    await requireAdmin();

    const [totalBookings, confirmed, pending, cancelled, totalRooms, totalSlots] =
      await Promise.all([
        prisma.booking.count(),
        prisma.booking.count({ where: { status: BookingStatus.CONFIRMED } }),
        prisma.booking.count({ where: { status: BookingStatus.PENDING } }),
        prisma.booking.count({ where: { status: BookingStatus.CANCELLED } }),
        prisma.room.count(),
        prisma.timeSlot.count(),
      ]);

    return NextResponse.json({
      totalBookings,
      confirmed,
      pending,
      cancelled,
      totalRooms,
      totalSlots,
      conversionRate: totalBookings ? Math.round((confirmed / totalBookings) * 100) : 0,
    });
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }
    if (e instanceof Error && e.message === "FORBIDDEN") {
      return NextResponse.json({ error: "无权限" }, { status: 403 });
    }
    return NextResponse.json({ error: "获取统计失败" }, { status: 500 });
  }
}
