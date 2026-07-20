import { PrismaClient, Role, BookingStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("admin123", 10);
  const userPassword = await bcrypt.hash("user123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@demo.com" },
    update: {},
    create: {
      email: "admin@demo.com",
      password: adminPassword,
      name: "管理员",
      role: Role.ADMIN,
    },
  });

  const user = await prisma.user.upsert({
    where: { email: "user@demo.com" },
    update: {},
    create: {
      email: "user@demo.com",
      password: userPassword,
      name: "测试用户",
      role: Role.USER,
    },
  });

  const roomA = await prisma.room.upsert({
    where: { id: "seed-room-a" },
    update: {},
    create: {
      id: "seed-room-a",
      name: "A 会议室",
      description: "适合 6-8 人小组讨论，配备白板与投影",
      location: "3 楼东侧",
      capacity: 8,
    },
  });

  const roomB = await prisma.room.upsert({
    where: { id: "seed-room-b" },
    update: {},
    create: {
      id: "seed-room-b",
      name: "B 大会议室",
      description: "适合 15-20 人部门会议",
      location: "5 楼中央",
      capacity: 20,
    },
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const slots = [
    { roomId: roomA.id, date: today, startTime: "09:00", endTime: "10:00", maxBookings: 1 },
    { roomId: roomA.id, date: today, startTime: "10:30", endTime: "11:30", maxBookings: 1 },
    { roomId: roomA.id, date: today, startTime: "14:00", endTime: "15:00", maxBookings: 1 },
    { roomId: roomA.id, date: tomorrow, startTime: "09:00", endTime: "10:00", maxBookings: 1 },
    { roomId: roomB.id, date: today, startTime: "09:00", endTime: "11:00", maxBookings: 1 },
    { roomId: roomB.id, date: today, startTime: "14:00", endTime: "16:00", maxBookings: 1 },
    { roomId: roomB.id, date: tomorrow, startTime: "10:00", endTime: "12:00", maxBookings: 1 },
  ];

  for (const slot of slots) {
    await prisma.timeSlot.upsert({
      where: {
        roomId_date_startTime: {
          roomId: slot.roomId,
          date: slot.date,
          startTime: slot.startTime,
        },
      },
      update: {},
      create: slot,
    });
  }

  const slot = await prisma.timeSlot.findFirst({
    where: { roomId: roomA.id, startTime: "09:00" },
  });

  if (slot) {
    await prisma.booking.upsert({
      where: {
        userId_slotId: { userId: user.id, slotId: slot.id },
      },
      update: {},
      create: {
        userId: user.id,
        slotId: slot.id,
        status: BookingStatus.CONFIRMED,
        note: "产品评审会",
      },
    });
  }

  console.log("✅ 种子数据已写入");
  console.log("管理员: admin@demo.com / admin123");
  console.log("普通用户: user@demo.com / user123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
