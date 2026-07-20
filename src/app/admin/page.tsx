"use client";

import { useEffect, useState } from "react";

type Stats = {
  totalBookings: number;
  confirmed: number;
  pending: number;
  cancelled: number;
  totalRooms: number;
  totalSlots: number;
  conversionRate: number;
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch("/api/ai/book")
      .then((r) => r.json())
      .then(setStats);
  }, []);

  const cards = stats
    ? [
        { label: "总预约数", value: stats.totalBookings },
        { label: "已确认", value: stats.confirmed },
        { label: "待确认", value: stats.pending },
        { label: "已取消", value: stats.cancelled },
        { label: "会议室数", value: stats.totalRooms },
        { label: "可约时段", value: stats.totalSlots },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">数据概览</h1>
        <p className="mt-1 text-sm text-slate-500">B 端管理后台 · 核心业务指标</p>
      </div>

      {!stats ? (
        <p className="text-slate-500">加载中...</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((card) => (
              <div key={card.label} className="card p-5">
                <p className="text-sm text-slate-500">{card.label}</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">{card.value}</p>
              </div>
            ))}
          </div>
          <div className="card p-5">
            <p className="text-sm text-slate-500">确认转化率</p>
            <p className="mt-2 text-2xl font-bold text-blue-600">{stats.conversionRate}%</p>
          </div>
        </>
      )}
    </div>
  );
}
