"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Slot = {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  remaining: number;
  isFull: boolean;
};

type SlotPickerProps = {
  roomId: string;
  slots: Slot[];
};

export function SlotPicker({ roomId, slots }: SlotPickerProps) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function handleBook(slotId: string) {
    setLoading(slotId);
    setError("");

    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotId, note }),
    });

    const data = await res.json();
    setLoading(null);

    if (!res.ok) {
      setError(data.error || "预约失败");
      return;
    }

    router.push("/my-bookings");
    router.refresh();
  }

  if (slots.length === 0) {
    return <p className="text-sm text-slate-500">暂无可预约时段，请联系管理员添加。</p>;
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">会议备注（可选）</label>
        <input
          className="input"
          placeholder="例如：产品评审会"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="grid gap-3 sm:grid-cols-2">
        {slots.map((slot) => (
          <div key={slot.id} className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-900">{slot.date}</p>
                <p className="text-sm text-slate-600">
                  {slot.startTime} - {slot.endTime}
                </p>
              </div>
              <p className="text-sm text-slate-500">剩余 {slot.remaining}</p>
            </div>
            <button
              className="btn btn-primary mt-3 w-full disabled:cursor-not-allowed disabled:opacity-50"
              disabled={slot.isFull || loading === slot.id}
              onClick={() => handleBook(slot.id)}
            >
              {slot.isFull ? "已满" : loading === slot.id ? "预约中..." : "立即预约"}
            </button>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-400">会议室 ID: {roomId}</p>
    </div>
  );
}
