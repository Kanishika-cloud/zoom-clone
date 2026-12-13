import { Video, Plus, CalendarPlus } from "lucide-react";

function Tile({ icon: Icon, label, color, onClick, busy }: {
  icon: typeof Video; label: string; color: string; onClick: () => void; busy?: boolean;
}) {
  return (
    <button onClick={onClick} disabled={busy} className="group flex flex-col items-center gap-2 disabled:opacity-60">
      <span className={`flex h-[84px] w-[84px] items-center justify-center rounded-[22px] text-white shadow-sm transition-transform group-hover:scale-[1.04] sm:h-[96px] sm:w-[96px] ${color}`}>
        <Icon size={38} strokeWidth={2.4} />
      </span>
      <span className="text-sm font-bold">{busy ? "Starting…" : label}</span>
    </button>
  );
}

export default function ActionTiles({ onNew, onJoin, onSchedule, starting }: {
  onNew: () => void; onJoin: () => void; onSchedule: () => void; starting: boolean;
}) {
  return (
    <div className="flex items-start gap-5 sm:gap-8">
      <Tile icon={Video} label="New Meeting" color="bg-orange-zoom group-hover:bg-orange-hover" onClick={onNew} busy={starting} />
      <Tile icon={Plus} label="Join" color="bg-zoom" onClick={onJoin} />
      <Tile icon={CalendarPlus} label="Schedule" color="bg-zoom" onClick={onSchedule} />
    </div>
  );
}
