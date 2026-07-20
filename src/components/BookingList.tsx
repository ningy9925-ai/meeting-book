"use client";

import { StatusBadge } from "./StatusBadge";

type BookingItem = {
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
};

type BookingListProps = {
  bookings: BookingItem[];
  showActions?: boolean;
  mode?: "user" | "admin";
  onStatusChange?: () => void;
};

export function BookingList({
  bookings,
  showActions = true,
  mode = "user",
  onStatusChange,
}: BookingListProps) {
  async function cancelBooking(id: string) {
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED" }),
    });
    if (res.ok) onStatusChange?.();
  }

  async function confirmBooking(id: string) {
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CONFIRMED" }),
    });
    if (res.ok) onStatusChange?.();
  }

  if (bookings.length === 0) {
    return <p className="text-sm text-slate-500">暂无预约记录</p>;
  }

  return (
    <div className="space-y-3">
      {bookings.map((booking) => (
        <div key={booking.id} className="card p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-medium text-slate-900">{booking.slot.room.name}</h3>
                <StatusBadge status={booking.status} />
              </div>
              <p className="mt-1 text-sm text-slate-600">
                {booking.slot.date} · {booking.slot.startTime}-{booking.slot.endTime}
              </p>
              <p className="text-sm text-slate-500">{booking.slot.room.location}</p>
              {booking.note && <p className="mt-2 text-sm text-slate-600">备注：{booking.note}</p>}
            </div>
            {showActions && booking.status !== "CANCELLED" && (
              <div className="flex gap-2">
                {mode === "admin" && booking.status === "PENDING" && (
                  <button className="btn btn-secondary" onClick={() => confirmBooking(booking.id)}>
                    确认
                  </button>
                )}
                <button className="btn btn-danger" onClick={() => cancelBooking(booking.id)}>
                  取消
                </button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
