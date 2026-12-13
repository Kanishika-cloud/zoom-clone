"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Modal from "./Modal";
import { api, ApiError, saveSession } from "@/lib/api";

export default function JoinModal({ onClose, defaultName }: { onClose: () => void; defaultName: string }) {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [name, setName] = useState(defaultName);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      const m = await api.validate(input.trim());
      const p = await api.join(m.meeting_code, name.trim());
      saveSession(m.meeting_code, { pid: p.id, name: p.display_name, role: "participant" });
      router.push(`/meeting/${m.meeting_code}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
      setBusy(false);
    }
  }

  return (
    <Modal title="Join meeting" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="mid" className="mb-1.5 block text-sm font-bold">Meeting ID or invite link</label>
          <input id="mid" autoFocus className="field" placeholder="e.g. 123 456 7890" value={input} onChange={(e) => setInput(e.target.value)} />
        </div>
        <div>
          <label htmlFor="dn" className="mb-1.5 block text-sm font-bold">Your name</label>
          <input id="dn" className="field" placeholder="Enter your name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
        </div>
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={busy || !input.trim() || !name.trim()}>{busy ? "Joining…" : "Join"}</button>
        </div>
      </form>
    </Modal>
  );
}
