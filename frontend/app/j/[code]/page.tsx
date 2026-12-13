"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Video } from "lucide-react";
import Logo from "@/components/Logo";
import { api, ApiError, Meeting, saveSession } from "@/lib/api";
import { fmtDate, fmtTime, spaceCode } from "@/lib/format";

/** Landing page for invite links: validates the meeting, asks for a display name, then enters the room. */
export default function JoinByLink() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setName(localStorage.getItem("zoom-last-name") || "");
    api.validate(code)
      .then(setMeeting)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Couldn't load this meeting."))
      .finally(() => setLoading(false));
  }, [code]);

  async function join(e: React.FormEvent) {
    e.preventDefault();
    if (!meeting) return;
    setBusy(true); setError("");
    try {
      const p = await api.join(meeting.meeting_code, name.trim());
      localStorage.setItem("zoom-last-name", p.display_name);
      saveSession(meeting.meeting_code, { pid: p.id, name: p.display_name, role: "participant" });
      router.push(`/meeting/${meeting.meeting_code}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't join the meeting.");
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="flex h-16 items-center border-b border-slate-200 bg-white px-6"><Logo /></header>
      <main className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          {loading ? (
            <div className="h-40 animate-pulse rounded-lg bg-slate-100" aria-busy="true" />
          ) : !meeting ? (
            <div className="text-center">
              <h1 className="text-xl font-bold">Can't join this meeting</h1>
              <p className="mt-2 text-ink-muted">{error}</p>
              <button className="btn-primary mt-6" onClick={() => router.push("/")}>Back to home</button>
            </div>
          ) : (
            <form onSubmit={join}>
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-zoom-light text-zoom"><Video size={22} /></div>
              <h1 className="text-xl font-bold">{meeting.title}</h1>
              <p className="mt-1 text-sm text-ink-muted">
                Hosted by {meeting.host_name} · ID {spaceCode(meeting.meeting_code)}
                {meeting.scheduled_start && <> · {fmtDate(meeting.scheduled_start)} {fmtTime(meeting.scheduled_start)}</>}
              </p>
              <label htmlFor="name" className="mb-1.5 mt-6 block text-sm font-bold">Your name</label>
              <input id="name" autoFocus className="field" placeholder="Enter your name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
              {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
              <button className="btn-primary mt-5 w-full" disabled={busy || !name.trim()}>{busy ? "Joining…" : "Join"}</button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
