"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Room = { id: string; name: string };
type Slot = {
  id: string;
  roomName: string;
  date: string;
  startTime: string;
  endTime: string;
  maxBookings: number;
  bookedCount: number;
  remaining: number;
};

export default function AdminSlotsPage() {
  const router = useRouter();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [form, setForm] = useState({
    roomId: "",
    date: new Date().toISOString().slice(0, 10),
    startTime: "09:00",
    endTime: "10:00",
    maxBookings: 1,
  });
  const [error, setError] = useState("");

  async function loadData() {
    const [roomsRes, slotsRes] = await Promise.all([
      fetch("/api/rooms"),
      fetch("/api/slots"),
    ]);
    if (roomsRes.ok) {
      const roomData = await roomsRes.json();
      setRooms(roomData);
      if (!form.roomId && roomData[0]) {
        setForm((f) => ({ ...f, roomId: roomData[0].id }));
      }
    }
    if (slotsRes.ok) setSlots(await slotsRes.json());
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const res = await fetch("/api/slots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "创建失败");
      return;
    }

    loadData();
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">时段管理</h1>
        <p className="mt-1 text-sm text-slate-500">为会议室配置可预约时段与名额上限</p>
      </div>

      <form onSubmit={handleCreate} className="card space-y-4 p-5">
        <h2 className="font-semibold">新增时段</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <select className="input" value={form.roomId} onChange={(e) => setForm({ ...form, roomId: e.target.value })} required>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>{room.name}</option>
            ))}
          </select>
          <input className="input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
          <input className="input" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} required />
          <input className="input" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} required />
          <input className="input" type="number" min={1} value={form.maxBookings} onChange={(e) => setForm({ ...form, maxBookings: Number(e.target.value) })} required />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" className="btn btn-primary">创建时段</button>
      </form>

      <div className="space-y-3">
        {slots.map((slot) => (
          <div key={slot.id} className="card p-4">
            <p className="font-medium">{slot.roomName}</p>
            <p className="text-sm text-slate-600">
              {slot.date} · {slot.startTime}-{slot.endTime}
            </p>
            <p className="text-sm text-slate-500">
              已约 {slot.bookedCount}/{slot.maxBookings} · 剩余 {slot.remaining}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
