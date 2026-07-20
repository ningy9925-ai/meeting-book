import { NextRequest, NextResponse } from "next/server";
import { BookingStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireUser } from "@/lib/session";
import { z } from "zod";

export async function GET() {
  const rooms = await prisma.room.findMany({
    where: { active: true },
    include: {
      slots: {
        where: { date: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const data = rooms.map((room) => ({
    ...room,
    slotCount: room.slots.length,
    slots: undefined,
  }));

  return NextResponse.json(data);
}

const createSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  location: z.string().min(1),
  capacity: z.number().int().positive(),
});

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "参数错误" }, { status: 400 });
    }

    const room = await prisma.room.create({ data: parsed.data });
    return NextResponse.json(room, { status: 201 });
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }
    if (e instanceof Error && e.message === "FORBIDDEN") {
      return NextResponse.json({ error: "无权限" }, { status: 403 });
    }
    return NextResponse.json({ error: "创建失败" }, { status: 500 });
  }
}
