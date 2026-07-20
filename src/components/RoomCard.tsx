import Link from "next/link";

type RoomCardProps = {
  id: string;
  name: string;
  description: string | null;
  location: string;
  capacity: number;
  slotCount: number;
};

export function RoomCard({ id, name, description, location, capacity, slotCount }: RoomCardProps) {
  return (
    <Link href={`/rooms/${id}`} className="card block p-5 transition hover:border-blue-300 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{name}</h3>
          <p className="mt-1 text-sm text-slate-500">{location}</p>
          {description && <p className="mt-3 text-sm text-slate-600">{description}</p>}
        </div>
        <div className="text-right text-sm text-slate-500">
          <p>容量 {capacity} 人</p>
          <p className="mt-1">{slotCount} 个可约时段</p>
        </div>
      </div>
    </Link>
  );
}
