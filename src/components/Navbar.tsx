"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

export function Navbar() {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-semibold text-slate-900">
          MeetingBook
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/rooms" className="text-slate-600 hover:text-slate-900">
            会议室
          </Link>
          {session && (
            <Link href="/my-bookings" className="text-slate-600 hover:text-slate-900">
              我的预约
            </Link>
          )}
          {isAdmin && (
            <Link href="/admin" className="text-blue-600 hover:text-blue-700">
              管理后台
            </Link>
          )}
          {session ? (
            <div className="flex items-center gap-3">
              <span className="text-slate-500">{session.user?.name}</span>
              <button onClick={() => signOut({ callbackUrl: "/" })} className="btn btn-secondary">
                退出
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="btn btn-secondary">
                登录
              </Link>
              <Link href="/register" className="btn btn-primary">
                注册
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
