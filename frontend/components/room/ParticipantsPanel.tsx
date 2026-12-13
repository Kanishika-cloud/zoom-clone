"use client";
import { Mic, MicOff, UserPlus, X } from "lucide-react";
import { Participant } from "@/lib/api";
import { colorFor, initials } from "@/lib/format";

interface Props {
  people: Participant[];
  mePid: number;
  isHost: boolean;
  onClose: () => void;
  onMuteAll: () => void;
  onToggleMute: (p: Participant) => void;
  onRemove: (p: Participant) => void;
  onInvite: () => void;
}

export default function ParticipantsPanel({ people, mePid, isHost, onClose, onMuteAll, onToggleMute, onRemove, onInvite }: Props) {
  return (
    <aside className="absolute inset-y-0 right-0 z-20 flex w-full flex-col border-l border-room-line bg-room-bar text-white sm:static sm:w-[330px] sm:shrink-0">
      <div className="flex items-center justify-between border-b border-room-line px-4 py-3.5">
        <h2 className="font-bold">Participants ({people.length})</h2>
        <button onClick={onClose} aria-label="Close participants" className="rounded p-1 hover:bg-white/10"><X size={18} /></button>
      </div>
      <ul className="flex-1 overflow-y-auto py-1">
        {people.map((p) => (
          <li key={p.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold" style={{ background: colorFor(p.display_name) }}>
              {initials(p.display_name)}
            </span>
            <div className="min-w-0 flex-1 text-[14px]">
              <div className="truncate">{p.display_name}{p.id === mePid ? " (Me)" : ""}</div>
              {p.role === "host" && <div className="text-xs text-slate-400">Host</div>}
            </div>
            {isHost && p.role !== "host" ? (
              <div className="flex items-center gap-1">
                <button onClick={() => onToggleMute(p)} className="rounded border border-room-line px-2 py-1 text-xs hover:bg-white/10">{p.is_muted ? "Unmute" : "Mute"}</button>
                <button onClick={() => onRemove(p)} className="rounded border border-room-line px-2 py-1 text-xs text-red-400 hover:bg-white/10">Remove</button>
              </div>
            ) : (
              p.is_muted ? <MicOff size={16} className="text-red-400" aria-label="Muted" /> : <Mic size={16} className="text-slate-400" aria-label="Unmuted" />
            )}
          </li>
        ))}
      </ul>
      <div className="flex gap-2 border-t border-room-line p-3">
        <button onClick={onInvite} className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-room-line py-2 text-sm font-bold hover:bg-white/10"><UserPlus size={16} />Invite</button>
        {isHost && <button onClick={onMuteAll} className="flex-1 rounded-lg border border-room-line py-2 text-sm font-bold hover:bg-white/10">Mute all</button>}
      </div>
    </aside>
  );
}
