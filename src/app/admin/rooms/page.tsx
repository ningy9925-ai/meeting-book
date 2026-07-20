"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Room = {
  id: string;
  name: string;
  description: string | null;
  location: string;
  capacity: number;
  active: boolean;
};

export default function AdminRoomsPage() {
  const router = useRouter();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
    location: "",
    capacity: 10,
  });
  const [error, setError] = useState("");

  async function loadRooms() {
    const res = await fetch("/api/rooms");
    if (res.ok) setRooms(await res.json());
  }

  useEffect(() => {
    loadRooms();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const res = await fetch("/api/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "创建失败");
      return;
    }

    setForm({ name: "", description: "", location: "", capacity: 10 });
    loadRooms();
    router.refresh();
  }

  async function toggleActive(room: Room) {
    await fetch(`/api/rooms/${room.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...room, active: !room.active }),
    });
    loadRooms();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">会议室管理</h1>
        <p className="mt-1 text-sm text-slate-500">新增、启用或停用会议室</p>
      </div>

      <form onSubmit={handleCreate} className="card space-y-4 p-5">
        <h2 className="font-semibold">新增会议室</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input className="input" placeholder="名称" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className="input" placeholder="位置" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
          <input className="input" placeholder="描述" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <input className="input" type="number" placeholder="容量" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} required />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" className="btn btn-primary">创建</button>
      </form>

      <div className="space-y-3">
        {rooms.map((room) => (
          <div key={room.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-medium">{room.name}</p>
              <p className="text-sm text-slate-500">{room.location} · 容量 {room.capacity}</p>
            </div>
            <button className="btn btn-secondary" onClick={() => toggleActive(room)}>
              {room.active ? "停用" : "启用"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
