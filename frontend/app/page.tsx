
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import TopNav from "@/components/TopNav";
import ActionTiles from "@/components/ActionTiles";
import { UpcomingList, RecentList } from "@/components/MeetingList";
import JoinModal from "@/components/JoinModal";
import ScheduleModal from "@/components/ScheduleModal";
import { api, ApiError, Meeting, saveSession } from "@/lib/api";
import { copyText, inviteText } from "@/lib/format";

const USER_NAME = "Default User";

type PageName =
  | "Home"
  | "Meetings"
  | "Calendar"
  | "Team Chat"
  | "Phone"
  | "Contacts"
  | "Settings"
  | "Notifications";

export default function Dashboard() {
  const router = useRouter();

  const [now, setNow] = useState<Date | null>(null);
  const [tab, setTab] = useState<"upcoming" | "recent">("upcoming");
  const [upcoming, setUpcoming] = useState<Meeting[]>([]);
  const [recent, setRecent] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"join" | "schedule" | null>(null);
  const [starting, setStarting] = useState(false);
  const [toast, setToast] = useState("");

  const [activePage, setActivePage] = useState<PageName>("Home");
  const [month, setMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<string[]>([]);

  const [phoneNumber, setPhoneNumber] = useState("");

  const load = useCallback(async () => {
    try {
      const [u, r] = await Promise.all([
        api.upcoming(),
        api.recent(),
      ]);
      setUpcoming(u);
      setRecent(r);
    } catch (e) {
      flash(e instanceof ApiError ? e.message : "Couldn't load meetings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setNow(new Date());

    const timer = setInterval(() => {
      setNow(new Date());
    }, 15000);

    return () => clearInterval(timer);
  }, []);

  // Listen for clicks from Sidebar and TopNav
  useEffect(() => {
    function handleNavigation(event: Event) {
      const customEvent = event as CustomEvent<string>;
      const page = customEvent.detail as PageName;

      setActivePage(page);
    }

    window.addEventListener(
      "dashboard-navigation",
      handleNavigation
    );

    return () => {
      window.removeEventListener(
        "dashboard-navigation",
        handleNavigation
      );
    };
  }, []);

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function enterAsHost(m: Meeting) {
    const p = await api.join(m.meeting_code, USER_NAME, true);

    saveSession(m.meeting_code, {
      pid: p.id,
      name: p.display_name,
      role: "host",
    });

    router.push(`/meeting/${m.meeting_code}`);
  }

  async function newMeeting() {
    setStarting(true);

    try {
      await enterAsHost(
        await api.instant(`${USER_NAME}'s Meeting`)
      );
    } catch (e) {
      flash(
        e instanceof ApiError
          ? e.message
          : "Couldn't start the meeting."
      );
      setStarting(false);
    }
  }

  async function startScheduled(m: Meeting) {
    try {
      await enterAsHost(m);
    } catch (e) {
      flash(
        e instanceof ApiError
          ? e.message
          : "Couldn't start the meeting."
      );
    }
  }

  async function cancel(m: Meeting) {
    if (!confirm(`Delete "${m.title}"?`)) return;

    try {
      await api.cancel(m.meeting_code);
      flash("Meeting deleted");
      load();
    } catch {
      flash("Couldn't delete the meeting.");
    }
  }

  async function copy(m: Meeting) {
    flash(
      (await copyText(inviteText(m)))
        ? "Invitation copied"
        : "Couldn't copy. Select the text manually."
    );
  }

  // Calendar calculations
  const year = month.getFullYear();
  const monthIndex = month.getMonth();

  const firstDay = new Date(year, monthIndex, 1).getDay();
  const totalDays = new Date(year, monthIndex + 1, 0).getDate();

  const calendarDays = Array.from(
    { length: totalDays },
    (_, i) => i + 1
  );

  const selectedMeetings = upcoming.filter((meeting) => {
    if (!meeting.scheduled_start) return false;

    return (
      new Date(meeting.scheduled_start).toDateString() ===
      selectedDate.toDateString()
    );
  });

  function sendMessage() {
    if (!message.trim()) return;

    setMessages((old) => [...old, message.trim()]);
    setMessage("");
  }

  function makeCall() {
    if (!phoneNumber.trim()) {
      flash("Please enter a phone number.");
      return;
    }

    flash("Calling is not connected to the backend yet.");
  }

  return (
    <div className="flex h-screen bg-white">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav name={USER_NAME} />

        <main className="flex-1 overflow-y-auto bg-slate-50">
          <div className="mx-auto max-w-6xl p-4 sm:p-6">

            {/* HOME */}
            {activePage === "Home" && (
              <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                <div className="space-y-6">
                  <section className="rounded-2xl border border-slate-200 bg-white p-6">
                    <h1 className="mb-5 text-xl font-bold">Home</h1>

                    <ActionTiles
                      onNew={newMeeting}
                      onJoin={() => setModal("join")}
                      onSchedule={() => setModal("schedule")}
                      starting={starting}
                    />
                  </section>

                  <section>
                    <div className="mb-4 flex gap-6 border-b border-slate-200">
                      {(["upcoming", "recent"] as const).map((t) => (
                        <button
                          key={t}
                          onClick={() => setTab(t)}
                          className={`-mb-px border-b-[3px] px-1 pb-2.5 text-[15px] font-bold capitalize ${
                            tab === t
                              ? "border-zoom text-zoom"
                              : "border-transparent text-ink-muted"
                          }`}
                        >
                          {t === "upcoming"
                            ? "Upcoming meetings"
                            : "Recent meetings"}
                        </button>
                      ))}
                    </div>

                    {tab === "upcoming" ? (
                      <UpcomingList
                        meetings={upcoming}
                        loading={loading}
                        onStart={startScheduled}
                        onCopy={copy}
                        onCancel={cancel}
                      />
                    ) : (
                      <RecentList
                        meetings={recent}
                        loading={loading}
                        onRejoin={startScheduled}
                      />
                    )}
                  </section>
                </div>

                <aside>
                  <div className="rounded-2xl bg-gradient-to-br from-zoom to-[#5B8DFF] p-6 text-white">
                    <div className="text-[44px] font-black">
                      {now
                        ? now.toLocaleTimeString([], {
                            hour: "numeric",
                            minute: "2-digit",
                          })
                        : ""}
                    </div>

                    <div className="mt-2">
                      {now?.toLocaleDateString([], {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </div>

                    <div className="mt-5 rounded-lg bg-white/15 px-3 py-2.5 text-sm">
                      {upcoming.length
                        ? `${upcoming.length} upcoming meetings`
                        : "No meetings scheduled"}
                    </div>
                  </div>
                </aside>
              </div>
            )}

            {/* MEETINGS */}
            {activePage === "Meetings" && (
              <section className="rounded-2xl border bg-white p-6">
                <h1 className="mb-6 text-2xl font-bold">My Meetings</h1>

                <div className="mb-6 flex flex-wrap gap-3">
                  <button
                    onClick={newMeeting}
                    className="rounded-lg bg-zoom px-5 py-2.5 font-bold text-white"
                  >
                    New Meeting
                  </button>

                  <button
                    onClick={() => setModal("join")}
                    className="rounded-lg border px-5 py-2.5 font-bold"
                  >
                    Join Meeting
                  </button>

                  <button
                    onClick={() => setModal("schedule")}
                    className="rounded-lg border px-5 py-2.5 font-bold"
                  >
                    Schedule Meeting
                  </button>
                </div>

                <div className="mb-4 flex gap-6 border-b">
                  <button
                    onClick={() => setTab("upcoming")}
                    className="pb-3 font-bold"
                  >
                    Upcoming
                  </button>

                  <button
                    onClick={() => setTab("recent")}
                    className="pb-3 font-bold"
                  >
                    Recent
                  </button>
                </div>

                {tab === "upcoming" ? (
                  <UpcomingList
                    meetings={upcoming}
                    loading={loading}
                    onStart={startScheduled}
                    onCopy={copy}
                    onCancel={cancel}
                  />
                ) : (
                  <RecentList
                    meetings={recent}
                    loading={loading}
                    onRejoin={startScheduled}
                  />
                )}
              </section>
            )}

            {/* CALENDAR */}
            {activePage === "Calendar" && (
              <section className="rounded-2xl border bg-white p-6">
                <div className="mb-6 flex items-center justify-between">
                  <h1 className="text-2xl font-bold">Calendar</h1>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() =>
                        setMonth(new Date(year, monthIndex - 1, 1))
                      }
                      className="rounded-lg border px-3 py-2"
                    >
                      ←
                    </button>

                    <span className="font-bold">
                      {month.toLocaleDateString([], {
                        month: "long",
                        year: "numeric",
                      })}
                    </span>

                    <button
                      onClick={() =>
                        setMonth(new Date(year, monthIndex + 1, 1))
                      }
                      className="rounded-lg border px-3 py-2"
                    >
                      →
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-2 text-center">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                    (day) => (
                      <div key={day} className="p-2 text-sm font-bold text-slate-500">
                        {day}
                      </div>
                    )
                  )}

                  {Array.from({ length: firstDay }).map((_, i) => (
                    <div key={`empty-${i}`} />
                  ))}

                  {calendarDays.map((day) => {
                    const date = new Date(year, monthIndex, day);

                    const hasMeeting = upcoming.some((meeting) => {
                      if (!meeting.scheduled_start) return false;

                      return (
                        new Date(meeting.scheduled_start).toDateString() ===
                        date.toDateString()
                      );
                    });

                    const selected =
                      selectedDate.toDateString() === date.toDateString();

                    return (
                      <button
                        key={day}
                        onClick={() => setSelectedDate(date)}
                        className={`relative rounded-lg p-3 hover:bg-zoom-light ${
                          selected
                            ? "bg-zoom text-white"
                            : "bg-slate-50"
                        }`}
                      >
                        {day}

                        {hasMeeting && (
                          <span className="absolute bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-green-500" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-8 border-t pt-5">
                  <h2 className="mb-3 font-bold">
                    Meetings on{" "}
                    {selectedDate.toLocaleDateString([], {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </h2>

                  {selectedMeetings.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No meetings scheduled for this date.
                    </p>
                  ) : (
                    selectedMeetings.map((meeting) => (
                      <div
                        key={meeting.meeting_code}
                        className="mb-2 rounded-lg bg-slate-50 p-3"
                      >
                        <div className="font-bold">{meeting.title}</div>
                        <div className="text-sm text-slate-500">
                          {meeting.scheduled_start
                            ? new Date(meeting.scheduled_start).toLocaleTimeString()
                            : ""}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            )}

            {/* NOTIFICATIONS */}
            {activePage === "Notifications" && (
              <section className="rounded-2xl border bg-white p-6">
                <h1 className="mb-6 text-2xl font-bold">Notifications</h1>

                {notificationsEnabled && upcoming.length > 0 ? (
                  upcoming.map((meeting) => (
                    <div
                      key={meeting.meeting_code}
                      className="mb-3 rounded-lg border p-4"
                    >
                      <div className="font-bold">
                        Upcoming meeting: {meeting.title}
                      </div>

                      <p className="mt-1 text-sm text-slate-500">
                        {meeting.scheduled_start
                          ? new Date(meeting.scheduled_start).toLocaleString()
                          : "Meeting scheduled"}
                      </p>

                      <button
                        onClick={() => startScheduled(meeting)}
                        className="mt-3 rounded-lg bg-zoom px-4 py-2 text-sm font-bold text-white"
                      >
                        Join meeting
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-500">
                    {notificationsEnabled
                      ? "You have no new notifications."
                      : "Notifications are currently disabled in Settings."}
                  </p>
                )}
              </section>
            )}

            {/* SETTINGS */}
            {activePage === "Settings" && (
              <section className="rounded-2xl border bg-white p-6">
                <h1 className="mb-6 text-2xl font-bold">Settings</h1>

                <div className="space-y-5">
                  <label className="flex items-center justify-between border-b pb-4">
                    <div>
                      <div className="font-bold">Notifications</div>
                      <p className="text-sm text-slate-500">
                        Show meeting notifications
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      checked={notificationsEnabled}
                      onChange={(e) =>
                        setNotificationsEnabled(e.target.checked)
                      }
                    />
                  </label>

                  <label className="flex items-center justify-between border-b pb-4">
                    <div>
                      <div className="font-bold">Sound</div>
                      <p className="text-sm text-slate-500">
                        Enable meeting sounds
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      checked={soundEnabled}
                      onChange={(e) => setSoundEnabled(e.target.checked)}
                    />
                  </label>

                  <label className="flex items-center justify-between border-b pb-4">
                    <div>
                      <div className="font-bold">Camera</div>
                      <p className="text-sm text-slate-500">
                        Enable camera by default
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      checked={cameraEnabled}
                      onChange={(e) => setCameraEnabled(e.target.checked)}
                    />
                  </label>

                  <div className="rounded-lg bg-slate-50 p-4">
                    <div className="font-bold">Profile</div>
                    <p className="mt-1 text-sm text-slate-500">
                      Signed in as {USER_NAME}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* TEAM CHAT */}
            {activePage === "Team Chat" && (
              <section className="rounded-2xl border bg-white p-6">
                <h1 className="mb-2 text-2xl font-bold">Team Chat</h1>

                <p className="mb-5 text-sm text-slate-500">
                  Local demo chat. Messages are not shared with other users.
                </p>

                <div className="mb-5 min-h-48 rounded-lg bg-slate-50 p-4">
                  {messages.length === 0 ? (
                    <p className="text-slate-400">
                      No messages yet. Send your first message!
                    </p>
                  ) : (
                    messages.map((msg, index) => (
                      <div
                        key={index}
                        className="mb-2 ml-auto w-fit max-w-[80%] rounded-xl bg-zoom px-4 py-2 text-white"
                      >
                        {msg}
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendMessage();
                  }}
                  className="flex gap-2"
                >
                  <input
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write a message..."
                    className="min-w-0 flex-1 rounded-lg border px-4 py-3"
                  />

                  <button className="rounded-lg bg-zoom px-5 font-bold text-white">
                    Send
                  </button>
                </form>
              </section>
            )}

            {/* PHONE */}
            {activePage === "Phone" && (
              <section className="rounded-2xl border bg-white p-6">
                <h1 className="mb-2 text-2xl font-bold">Phone</h1>

                <p className="mb-6 text-sm text-slate-500">
                  Enter a number to start a call. Actual phone calling
                  requires a connected calling service.
                </p>

                <input
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="Enter phone number"
                  className="mb-4 w-full rounded-lg border px-4 py-3"
                />

                <button
                  onClick={makeCall}
                  className="rounded-lg bg-zoom px-6 py-3 font-bold text-white"
                >
                  <span>Call</span>
                </button>
              </section>
            )}

            {/* CONTACTS */}
            {activePage === "Contacts" && (
              <section className="rounded-2xl border bg-white p-6">
                <h1 className="mb-2 text-2xl font-bold">Contacts</h1>

                <p className="mb-5 text-sm text-slate-500">
                  Your current project does not yet have a contacts API.
                </p>

                <div className="flex items-center gap-3 rounded-lg border p-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-zoom font-bold text-white">
                    D
                  </div>

                  <div>
                    <div className="font-bold">{USER_NAME}</div>
                    <div className="text-sm text-slate-500">
                      My profile
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>
        </main>
      </div>

      {modal === "join" && (
        <JoinModal
          onClose={() => setModal(null)}
          defaultName={USER_NAME}
        />
      )}

      {modal === "schedule" && (
        <ScheduleModal
          onClose={() => setModal(null)}
          onCreated={load}
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-lg bg-ink px-4 py-2.5 text-sm font-bold text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
