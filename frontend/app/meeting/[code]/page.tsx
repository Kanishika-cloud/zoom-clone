"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Copy, ShieldCheck, X } from "lucide-react";
import ControlBar from "@/components/room/ControlBar";
import ParticipantsPanel from "@/components/room/ParticipantsPanel";
import VideoTile from "@/components/room/VideoTile";
import { api, ApiError, clearSession, loadSession, Meeting, Participant, Session } from "@/lib/api";
import { spaceCode } from "@/lib/format";

const POLL_MS = 3000;

export default function MeetingRoom() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();

  const [session, setSession] = useState<Session | null>(null);
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [people, setPeople] = useState<Participant[]>([]);
  const [muted, setMuted] = useState(false);
  const [videoOn, setVideoOn] = useState(true);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [exit, setExit] = useState<string | null>(null); // set when the meeting is over for this user
  const [toast, setToast] = useState("");
  const [seconds, setSeconds] = useState(0);
  const lastToggle = useRef(0);
  const leaving = useRef(false);

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2500); };

  // 1. Restore who I am in this meeting; without a session, send the visitor to the name-entry page.
  useEffect(() => {
    const s = loadSession(code);
    if (!s) { router.replace(`/j/${code}`); return; }
    setSession(s);
    api.validate(code).then(setMeeting).catch((e) => setExit(e instanceof ApiError ? e.message : "Couldn't load this meeting."));
  }, [code, router]);

  // 2. Camera + microphone (optional: the room still works if the browser blocks them).
  useEffect(() => {
    if (!session) return;
    let active: MediaStream | null = null;
    let cancelled = false;
    (async () => {
      for (const constraints of [{ video: true, audio: true }, { video: true }]) {
        try {
          const s = await navigator.mediaDevices.getUserMedia(constraints);
          if (cancelled) { s.getTracks().forEach((t) => t.stop()); return; }
          active = s; setStream(s); return;
        } catch {}
      }
      if (!cancelled) { setVideoOn(false); flash("Camera unavailable. You can still take part."); }
    })();
    return () => { cancelled = true; active?.getTracks().forEach((t) => t.stop()); };
  }, [session]);

  // 3. Poll the participant list: this is how everyone sees joins, leaves, host mute and removal.
  const refresh = useCallback(async () => {
    if (!session || leaving.current) return;
    try {
      const list = await api.participants(code);
      setPeople(list);
      const me = list.find((p) => p.id === session.pid);
      if (!me) { setExit("The host removed you from this meeting."); return; }
      if (me.is_muted && Date.now() - lastToggle.current > 4000) setMuted(true);
    } catch (e) {
      if (e instanceof ApiError && e.status === 410) setExit("The host has ended this meeting.");
    }
  }, [code, session]);

  useEffect(() => {
    if (!session || exit) return;
    refresh();
    const t = setInterval(refresh, POLL_MS);
    return () => clearInterval(t);
  }, [refresh, session, exit]);

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  // Apply mute / video state to the real tracks.
  useEffect(() => { stream?.getAudioTracks().forEach((t) => (t.enabled = !muted)); }, [muted, stream]);
  useEffect(() => { stream?.getVideoTracks().forEach((t) => (t.enabled = videoOn)); }, [videoOn, stream]);

  useEffect(() => {
    if (exit) { stream?.getTracks().forEach((t) => t.stop()); setStream(null); clearSession(code); }
  }, [exit, code, stream]);

  function toggleMute() {
    if (!session) return;
    const next = !muted;
    setMuted(next);
    lastToggle.current = Date.now();
    api.setMute(code, session.pid, next).catch(() => {});
  }

  async function leave() {
    if (!session) return;
    leaving.current = true;
    await api.leave(code, session.pid).catch(() => {});
    clearSession(code);
    router.push("/");
  }

  async function endForAll() {
    leaving.current = true;
    await api.end(code).catch(() => {});
    clearSession(code);
    router.push("/");
  }

async function invite() {
  if (!meeting) return;

  const link = `${window.location.origin}/j/${meeting.meeting_code}`;

  try {
    await navigator.clipboard.writeText(link);
    flash("Meeting link copied! Paste it into Chrome.");
  } catch {
    flash("Unable to copy meeting link.");
  }
}

  const isHost = session?.role === "host";
  const run = (fn: () => Promise<unknown>, ok?: string) => async () => {
    try { await fn(); if (ok) flash(ok); await refresh(); } catch { flash("That didn't work. Try again."); }
  };

  if (exit) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-room px-6 text-center text-white">
        <h1 className="text-2xl font-bold">{exit}</h1>
        <button className="btn-primary" onClick={() => router.push("/")}>Back to home</button>
      </div>
    );
  }
  if (!session) return <div className="min-h-screen bg-room" />;

  // Always show myself, even before the first poll returns.
  const tiles = people.length ? people : [{ id: session.pid, display_name: session.name, role: session.role, is_muted: muted, status: "joined" as const }];
  const cols = tiles.length === 1 ? 1 : tiles.length <= 4 ? 2 : tiles.length <= 9 ? 3 : 4;
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="flex h-screen flex-col bg-room text-white">
      <header className="relative flex h-12 shrink-0 items-center justify-between px-3 sm:px-4">
        <button onClick={() => setInfoOpen((o) => !o)} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-white/10" aria-expanded={infoOpen}>
          <ShieldCheck size={18} className="text-green-500" />
          <span className="max-w-[40vw] truncate font-bold">{meeting?.title ?? "Meeting"}</span>
        </button>
        <span className="text-sm tabular-nums text-slate-300">{mm}:{ss}</span>

        {infoOpen && meeting && (
          <div className="absolute left-3 top-12 z-30 w-[min(360px,calc(100vw-24px))] rounded-xl bg-white p-4 text-ink shadow-2xl">
            <div className="mb-2 flex items-start justify-between">
              <div className="font-bold">{meeting.title}</div>
              <button onClick={() => setInfoOpen(false)} aria-label="Close" className="text-ink-muted"><X size={16} /></button>
            </div>
            <dl className="space-y-1.5 text-sm">
              <div className="flex gap-2"><dt className="w-20 text-ink-muted">Host</dt><dd>{meeting.host_name}</dd></div>
              <div className="flex gap-2"><dt className="w-20 text-ink-muted">Meeting ID</dt><dd>{spaceCode(meeting.meeting_code)}</dd></div>
              <div className="flex gap-2"><dt className="w-20 text-ink-muted">Passcode</dt><dd>{meeting.passcode ?? "—"}</dd></div>
              <div className="flex gap-2"><dt className="w-20 shrink-0 text-ink-muted">Link</dt><dd className="break-all">{meeting.invite_link}</dd></div>
            </dl>
            <button onClick={invite} className="btn-secondary mt-3 w-full !py-2 text-sm"><Copy size={15} className="mr-2" />Copy meeting link</button>
          </div>
        )}
      </header>

      <div className="relative flex min-h-0 flex-1">
        <main className="min-w-0 flex-1 p-2 sm:p-3">
          <div
            className="grid h-full gap-2 sm:gap-3"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoRows: "minmax(0, 1fr)" }}
          >
            {tiles.map((p) => {
              const me = p.id === session.pid;
              return (
                <VideoTile
                  key={p.id} name={p.display_name} isMe={me} isHost={p.role === "host"}
                  muted={me ? muted : p.is_muted} videoOn={videoOn} stream={stream}
                />
              );
            })}
          </div>
        </main>

        {panelOpen && (
          <ParticipantsPanel
            people={people} mePid={session.pid} isHost={!!isHost}
            onClose={() => setPanelOpen(false)} onInvite={invite}
            onMuteAll={run(() => api.muteAll(code), "Muted all participants")}
            onToggleMute={(p) => run(() => api.setMute(code, p.id, !p.is_muted))()}
            onRemove={(p) => confirm(`Remove ${p.display_name} from the meeting?`) && run(() => api.remove(code, p.id), `${p.display_name} was removed`)()}
          />
        )}
      </div>

      <div className="relative">
        {leaveOpen && (
          <div className="absolute bottom-[80px] right-3 z-30 w-[280px] rounded-xl bg-room-panel p-3 shadow-2xl">
            {isHost && <button onClick={endForAll} className="btn-danger mb-2 w-full">End meeting for all</button>}
            <button onClick={leave} className={`w-full ${isHost ? "btn-secondary !bg-transparent !text-white !border-room-line hover:!bg-white/10" : "btn-danger"}`}>Leave meeting</button>
            <button onClick={() => setLeaveOpen(false)} className="mt-2 w-full py-2 text-sm text-slate-300 hover:text-white">Cancel</button>
          </div>
        )}
        <ControlBar
          muted={muted} videoOn={videoOn} panelOpen={panelOpen} count={tiles.length} leaveOpen={leaveOpen}
          onMute={toggleMute} onVideo={() => setVideoOn((v) => !v)} onPanel={() => setPanelOpen((o) => !o)}
          onInvite={invite} onInfo={() => setInfoOpen((o) => !o)} onLeave={() => setLeaveOpen((o) => !o)}
        />
      </div>

      {toast && <div role="status" className="fixed bottom-24 left-1/2 z-[60] -translate-x-1/2 rounded-lg bg-white px-4 py-2.5 text-sm font-bold text-ink shadow-lg">{toast}</div>}
    </div>
  );
}
