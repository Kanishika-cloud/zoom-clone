export const spaceCode = (c: string) => (c.length === 10 ? `${c.slice(0, 3)} ${c.slice(3, 6)} ${c.slice(6)}` : c);

export const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric", year: "numeric" });

export function dayLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === tomorrow.toDateString()) return "Tomorrow";
  return d.toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" });
}

export const endTime = (iso: string, minutes: number) => fmtTime(new Date(new Date(iso).getTime() + minutes * 60000).toISOString());

export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";

const COLORS = ["#0B5CFF", "#7C3AED", "#0E9F6E", "#D97706", "#DB2777", "#0891B2", "#4F46E5"];
export const colorFor = (name: string) => COLORS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export const inviteText = (m: { title: string; invite_link: string; meeting_code: string; passcode: string | null; host_name: string; scheduled_start?: string | null }) =>
  [
    `${m.host_name} is inviting you to a Zoom meeting.`,
    "",
    `Topic: ${m.title}`,
    m.scheduled_start ? `Time: ${fmtDate(m.scheduled_start)} ${fmtTime(m.scheduled_start)}` : "",
    "",
    `Join Zoom Meeting`,
    m.invite_link,
    "",
    `Meeting ID: ${spaceCode(m.meeting_code)}`,
    m.passcode ? `Passcode: ${m.passcode}` : "",
  ].filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n");
