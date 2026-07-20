import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BookingStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { SlotPicker } from "@/components/SlotPicker";
import { formatDisplayDate } from "@/lib/utils";

type Props = { params: Promise<{ id: string }> };

export default async function RoomDetailPage({ params }: Props) {
  const session = await getSession();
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

  if (!room) notFound();

  const slots = room.slots.map((slot) => {
    const bookedCount = slot.bookings.length;
    const remaining = Math.max(slot.maxBookings - bookedCount, 0);
    return {
      id: slot.id,
      date: formatDisplayDate(new Date(slot.date)),
      startTime: slot.startTime,
      endTime: slot.endTime,
      remaining,
      isFull: remaining <= 0,
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <Link href="/rooms" className="text-sm text-blue-600 hover:underline">
          ← 返回列表
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{room.name}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {room.location} · 容量 {room.capacity} 人
        </p>
        {room.description && <p className="mt-3 text-slate-600">{room.description}</p>}
      </div>

      {!session ? (
        <div className="card p-5 text-sm text-slate-600">
          请先 <Link href="/login" className="text-blue-600">登录</Link> 后再预约
        </div>
      ) : (
        <div className="card p-5">
          <h2 className="text-lg font-semibold">选择时段</h2>
          <div className="mt-4">
            <SlotPicker roomId={room.id} slots={slots} />
          </div>
        </div>
      )}
    </div>
  );
}
