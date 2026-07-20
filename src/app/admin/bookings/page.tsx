"use client";

import { useEffect, useState } from "react";
import { BookingList } from "@/components/BookingList";

type Booking = {
  id: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  note: string | null;
  createdAt: string;
  slot: {
    date: string;
    startTime: string;
    endTime: string;
    room: { name: string; location: string };
  };
  user?: { name: string; email: string };
};

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);

  async function loadBookings() {
    const res = await fetch("/api/admin/bookings");
    if (res.ok) setBookings(await res.json());
  }

  useEffect(() => {
    loadBookings();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">预约管理</h1>
        <p className="mt-1 text-sm text-slate-500">查看并处理所有用户预约</p>
      </div>

      <BookingList bookings={bookings} showActions mode="admin" onStatusChange={loadBookings} />
    </div>
  );
}
