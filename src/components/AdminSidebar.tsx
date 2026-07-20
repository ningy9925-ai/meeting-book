"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "数据概览" },
  { href: "/admin/rooms", label: "会议室管理" },
  { href: "/admin/slots", label: "时段管理" },
  { href: "/admin/bookings", label: "预约管理" },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="card w-full p-4 lg:w-56">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">B 端管理</p>
      <nav className="space-y-1">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`block rounded-lg px-3 py-2 text-sm ${
                active ? "bg-blue-50 font-medium text-blue-700" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
