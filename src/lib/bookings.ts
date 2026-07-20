import { BookingStatus } from "@prisma/client";
import { prisma } from "./prisma";

export async function getSlotAvailability(slotId: string) {
  const slot = await prisma.timeSlot.findUnique({
    where: { id: slotId },
    include: {
      room: true,
      bookings: {
        where: { status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] } },
      },
    },
  });

  if (!slot) return null;

  const bookedCount = slot.bookings.length;
  const remaining = Math.max(slot.maxBookings - bookedCount, 0);

  return {
    slot,
    bookedCount,
    remaining,
    isFull: remaining <= 0,
  };
}

export async function createBooking(params: {
  userId: string;
  slotId: string;
  note?: string;
}) {
  return prisma.$transaction(async (tx) => {
    const slot = await tx.timeSlot.findUnique({
      where: { id: params.slotId },
      include: {
        room: true,
        bookings: {
          where: { status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] } },
        },
      },
    });

    if (!slot || !slot.room.active) {
      throw new Error("SLOT_NOT_FOUND");
    }

    if (slot.bookings.length >= slot.maxBookings) {
      throw new Error("SLOT_FULL");
    }

    const existing = await tx.booking.findUnique({
      where: {
        userId_slotId: { userId: params.userId, slotId: params.slotId },
      },
    });

    if (existing && existing.status !== BookingStatus.CANCELLED) {
      throw new Error("ALREADY_BOOKED");
    }

    if (existing?.status === BookingStatus.CANCELLED) {
      return tx.booking.update({
        where: { id: existing.id },
        data: {
          status: BookingStatus.PENDING,
          note: params.note ?? existing.note,
        },
        include: {
          slot: { include: { room: true } },
          user: true,
        },
      });
    }

    return tx.booking.create({
      data: {
        userId: params.userId,
        slotId: params.slotId,
        note: params.note,
        status: BookingStatus.PENDING,
      },
      include: {
        slot: { include: { room: true } },
        user: true,
      },
    });
  });
}
