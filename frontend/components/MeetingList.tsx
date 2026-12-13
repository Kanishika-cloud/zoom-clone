"use client";
import { Copy, Play, Trash2, Video } from "lucide-react";
import { Meeting } from "@/lib/api";
import { dayLabel, endTime, fmtDate, fmtTime, spaceCode } from "@/lib/format";

interface Props {
  meetings: Meeting[];
  loading: boolean;
  onStart: (m: Meeting) => void;
  onCopy: (m: Meeting) => void;
  onCancel: (m: Meeting) => void;
}

export function UpcomingList({ meetings, loading, onStart, onCopy, onCancel }: Props) {
  if (loading) return <Skeleton />;
  if (!meetings.length) return <Empty text="No upcoming meetings. Choose Schedule to plan one." />;

  const groups: Record<string, Meeting[]> = {};
  meetings.forEach((m) => (groups[dayLabel(m.scheduled_start!)] ||= []).push(m));

  return (
    <div className="space-y-5">
      {Object.entries(groups).map(([day, items]) => (
        <section key={day}>
          <h3 className="mb-2 text-sm font-bold text-ink-muted">{day}</h3>
          <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
            {items.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5">
                <div className="w-[120px] shrink-0 text-[15px] font-bold">
                  {fmtTime(m.scheduled_start!)} – {endTime(m.scheduled_start!, m.duration_minutes)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{m.title}</div>
                  <div className="text-sm text-ink-muted">Meeting ID: {spaceCode(m.meeting_code)}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => onStart(m)} className="btn-primary !px-4 !py-2 text-sm"><Play size={15} className="mr-1.5" fill="currentColor" />Start</button>
                  <button onClick={() => onCopy(m)} aria-label="Copy invitation" title="Copy invitation" className="rounded-lg border border-slate-300 p-2 text-ink-muted hover:bg-slate-50"><Copy size={16} /></button>
                  <button onClick={() => onCancel(m)} aria-label="Delete meeting" title="Delete" className="rounded-lg border border-slate-300 p-2 text-ink-muted hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function RecentList({ meetings, loading, onRejoin }: { meetings: Meeting[]; loading: boolean; onRejoin: (m: Meeting) => void }) {
  if (loading) return <Skeleton />;
  if (!meetings.length) return <Empty text="No recent meetings yet. Start one to see it here." />;
  return (
    <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
      {meetings.map((m) => {
        const when = m.started_at || m.created_at;
        return (
          <li key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-ink-muted"><Video size={18} /></span>
            <div className="min-w-0 flex-1">
              <div className="truncate font-bold">{m.title}</div>
              <div className="text-sm text-ink-muted">{fmtDate(when)} at {fmtTime(when)} · ID {spaceCode(m.meeting_code)}</div>
            </div>
            {m.status === "live" ? (
              <button onClick={() => onRejoin(m)} className="btn-secondary !py-1.5 text-sm">Rejoin</button>
            ) : (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-ink-muted">Ended</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

const Empty = ({ text }: { text: string }) => (
  <div className="rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center text-ink-muted">{text}</div>
);

const Skeleton = () => (
  <div className="space-y-2" aria-busy="true">
    {[0, 1, 2].map((i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100" />)}
  </div>
);
