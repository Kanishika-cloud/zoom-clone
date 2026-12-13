export const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface Meeting {
  id: number;
  meeting_code: string;
  title: string;
  description: string | null;
  type: "instant" | "scheduled";
  scheduled_start: string | null;
  duration_minutes: number;
  passcode: string | null;
  status: "scheduled" | "live" | "ended";
  created_at: string;
  started_at: string | null;
  ended_at: string | null;
  host_name: string;
  invite_link: string;
}

export interface Participant {
  id: number;
  display_name: string;
  role: "host" | "participant";
  is_muted: boolean;
  status: "joined" | "left" | "removed";
}

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API + "/api/meetings" + path, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      ...init,
    });
  } catch {
    throw new ApiError("Can't reach the server. Check that the backend is running.", 0);
  }
  if (!res.ok) {
    let msg = "Something went wrong. Try again.";
    try {
      const body = await res.json();
      if (typeof body.detail === "string") msg = body.detail;
    } catch {}
    throw new ApiError(msg, res.status);
  }
  return res.json();
}

const post = (body?: unknown): RequestInit => ({ method: "POST", body: body ? JSON.stringify(body) : undefined });

export const api = {
  instant: (title?: string) => req<Meeting>("/instant", post({ title })),
  schedule: (b: { title: string; description?: string; scheduled_start: string; duration_minutes: number }) =>
    req<Meeting>("/schedule", post(b)),
  upcoming: () => req<Meeting[]>("/upcoming"),
  recent: () => req<Meeting[]>("/recent"),
  validate: (code: string) => req<Meeting>(`/${encodeURIComponent(code)}`),
  cancel: (code: string) => req<{ ok: boolean }>(`/${code}`, { method: "DELETE" }),
  join: (code: string, display_name: string, as_host = false) =>
    req<Participant>(`/${encodeURIComponent(code)}/join`, post({ display_name, as_host })),
  participants: (code: string) => req<Participant[]>(`/${code}/participants`),
  leave: (code: string, pid: number) => req<{ ok: boolean }>(`/${code}/participants/${pid}/leave`, post()),
  setMute: (code: string, pid: number, muted: boolean) =>
    req<{ ok: boolean }>(`/${code}/participants/${pid}/mute`, post({ muted })),
  end: (code: string) => req<{ ok: boolean }>(`/${code}/end`, post()),
  muteAll: (code: string) => req<{ ok: boolean }>(`/${code}/mute-all`, post()),
  remove: (code: string, pid: number) => req<{ ok: boolean }>(`/${code}/participants/${pid}`, { method: "DELETE" }),
};

/** The participant record created when someone joins; kept per-tab so two tabs can be two people. */
export interface Session {
  pid: number;
  name: string;
  role: "host" | "participant";
}
const key = (code: string) => `zoom-session:${code}`;
export const saveSession = (code: string, s: Session) => sessionStorage.setItem(key(code), JSON.stringify(s));
export const loadSession = (code: string): Session | null => {
  try {
    return JSON.parse(sessionStorage.getItem(key(code)) || "null");
  } catch {
    return null;
  }
};
export const clearSession = (code: string) => sessionStorage.removeItem(key(code));
