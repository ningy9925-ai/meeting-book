import { prisma } from "@/lib/prisma";
import { RoomCard } from "@/components/RoomCard";

export default async function RoomsPage() {
  const rooms = await prisma.room.findMany({
    where: { active: true },
    include: {
      slots: {
        where: { date: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">会议室列表</h1>
        <p className="mt-1 text-sm text-slate-500">选择会议室，查看可预约时段</p>
      </div>

      <div className="grid gap-4">
        {rooms.map((room) => (
          <RoomCard
            key={room.id}
            id={room.id}
            name={room.name}
            description={room.description}
            location={room.location}
            capacity={room.capacity}
            slotCount={room.slots.length}
          />
        ))}
      </div>
    </div>
  );
}
