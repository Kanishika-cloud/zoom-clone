"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import Modal from "./Modal";
import { api, ApiError, Meeting } from "@/lib/api";
import { copyText, fmtDate, fmtTime, inviteText, spaceCode } from "@/lib/format";

const pad = (n: number) => String(n).padStart(2, "0");

function defaults() {
  const d = new Date(Date.now() + 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  return { date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, time: `${pad(d.getHours())}:00` };
}

export default function ScheduleModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const init = defaults();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(init.date);
  const [time, setTime] = useState(init.time);
  const [hours, setHours] = useState(0);
  const [mins, setMins] = useState(45);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<Meeting | null>(null);
  const [copied, setCopied] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const start = new Date(`${date}T${time}`);
    if (isNaN(start.getTime())) return setError("Choose a valid date and time.");
    if (start.getTime() < Date.now() - 60000) return setError("Choose a start time in the future.");
    const duration = hours * 60 + mins;
    if (duration < 5) return setError("Duration must be at least 5 minutes.");
    setBusy(true);
    try {
      const m = await api.schedule({ title: title.trim(), description: description.trim() || undefined, scheduled_start: start.toISOString(), duration_minutes: duration });
      setCreated(m);
      onCreated();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't schedule the meeting.");
    } finally {
      setBusy(false);
    }
  }

  if (created) {
    return (
      <Modal title="Meeting scheduled" onClose={onClose}>
        <div className="mb-4 flex items-center gap-2 text-green-700"><Check size={20} /><span className="font-bold">Your meeting is on the calendar.</span></div>
        <dl className="space-y-2 rounded-lg bg-slate-50 p-4 text-[15px]">
          <Row k="Topic" v={created.title} />
          <Row k="When" v={`${fmtDate(created.scheduled_start!)} at ${fmtTime(created.scheduled_start!)}`} />
          <Row k="Duration" v={`${created.duration_minutes} min`} />
          <Row k="Meeting ID" v={spaceCode(created.meeting_code)} />
          <Row k="Passcode" v={created.passcode ?? "—"} />
          <Row k="Invite link" v={created.invite_link} />
        </dl>
        <div className="mt-5 flex justify-end gap-2">
          <button className="btn-secondary" onClick={async () => { setCopied(await copyText(inviteText(created))); }}>
            <Copy size={16} className="mr-2" />{copied ? "Copied" : "Copy invitation"}
          </button>
          <button className="btn-primary" onClick={onClose}>Done</button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title="Schedule meeting" onClose={onClose} width="max-w-lg">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="t" className="mb-1.5 block text-sm font-bold">Topic</label>
          <input id="t" autoFocus className="field" placeholder="My meeting" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} required />
        </div>
        <div>
          <label htmlFor="d" className="mb-1.5 block text-sm font-bold">Description (optional)</label>
          <textarea id="d" className="field min-h-[72px] resize-y" placeholder="Add a description" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="date" className="mb-1.5 block text-sm font-bold">Date</label>
            <input id="date" type="date" className="field" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="time" className="mb-1.5 block text-sm font-bold">Start time</label>
            <input id="time" type="time" className="field" value={time} onChange={(e) => setTime(e.target.value)} required />
          </div>
        </div>
        <div>
          <span className="mb-1.5 block text-sm font-bold">Duration</span>
          <div className="flex items-center gap-2">
            <select aria-label="Hours" className="field !w-24" value={hours} onChange={(e) => setHours(+e.target.value)}>
              {Array.from({ length: 13 }, (_, i) => <option key={i} value={i}>{i} hr</option>)}
            </select>
            <select aria-label="Minutes" className="field !w-24" value={mins} onChange={(e) => setMins(+e.target.value)}>
              {[0, 15, 30, 45].map((m) => <option key={m} value={m}>{m} min</option>)}
            </select>
          </div>
        </div>
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={busy || !title.trim()}>{busy ? "Saving…" : "Save"}</button>
        </div>
      </form>
    </Modal>
  );
}

const Row = ({ k, v }: { k: string; v: string }) => (
  <div className="flex gap-3"><dt className="w-24 shrink-0 text-ink-muted">{k}</dt><dd className="min-w-0 break-words font-bold">{v}</dd></div>
);
