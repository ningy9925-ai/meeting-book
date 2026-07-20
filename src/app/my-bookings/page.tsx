"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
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
};

export default function MyBookingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadBookings() {
    const res = await fetch("/api/bookings");
    if (res.ok) {
      setBookings(await res.json());
    }
    setLoading(false);
  }

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (status === "authenticated") {
      loadBookings();
    }
  }, [status, router]);

  if (status === "loading" || loading) {
    return <p className="text-slate-500">加载中...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">我的预约</h1>
        <p className="mt-1 text-sm text-slate-500">你好，{session?.user?.name}</p>
      </div>
      <BookingList
        bookings={bookings}
        showActions={session?.user?.role !== "ADMIN"}
        onStatusChange={loadBookings}
      />
    </div>
  );
}
