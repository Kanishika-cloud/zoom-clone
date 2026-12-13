"use client";
import { Info, LogOut, Mic, MicOff, UserPlus, Users, Video, VideoOff } from "lucide-react";

function Btn({ icon: Icon, label, onClick, active, off, badge }: {
  icon: typeof Mic; label: string; onClick: () => void; active?: boolean; off?: boolean; badge?: number;
}) {
  return (
    <button
      onClick={onClick} aria-label={label} aria-pressed={active}
      className={`relative flex min-w-[64px] flex-col items-center gap-1 rounded-lg px-2.5 py-1.5 text-[12px] transition-colors hover:bg-white/10 ${active ? "text-white" : "text-slate-200"}`}
    >
      <Icon size={22} className={off ? "text-red-500" : ""} />
      <span className="hidden sm:block">{label}</span>
      {badge !== undefined && (
        <span className="absolute right-3 top-0 rounded-full bg-zoom px-1.5 text-[10px] font-bold leading-4 text-white">{badge}</span>
      )}
    </button>
  );
}

interface Props {
  muted: boolean; videoOn: boolean; panelOpen: boolean; count: number; leaveOpen: boolean;
  onMute: () => void; onVideo: () => void; onPanel: () => void; onInvite: () => void; onInfo: () => void; onLeave: () => void;
}

export default function ControlBar(p: Props) {
  return (
    <footer className="flex h-[72px] shrink-0 items-center justify-between bg-room-bar px-2 sm:px-4">
      <div className="flex">
        <Btn icon={p.muted ? MicOff : Mic} label={p.muted ? "Unmute" : "Mute"} onClick={p.onMute} off={p.muted} />
        <Btn icon={p.videoOn ? Video : VideoOff} label={p.videoOn ? "Stop Video" : "Start Video"} onClick={p.onVideo} off={!p.videoOn} />
      </div>
      <div className="flex">
        <Btn icon={Info} label="Meeting info" onClick={p.onInfo} />
        <Btn icon={Users} label="Participants" onClick={p.onPanel} active={p.panelOpen} badge={p.count} />
        <Btn icon={UserPlus} label="Invite" onClick={p.onInvite} />
      </div>
      <button
        onClick={p.onLeave} aria-expanded={p.leaveOpen}
        className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-[14px] font-bold text-white hover:bg-red-700"
      >
        <LogOut size={17} /><span className="hidden sm:inline">Leave</span>
      </button>
    </footer>
  );
}
