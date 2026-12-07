// app/batches/new/page.js — Add a batch (class)
// What it does: a form to add one class. Teacher only.
// Tables used: batches (write).
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addBatch } from "../../../lib/store";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function NewBatchPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: "",
    subject: "",
    day: "Monday",
    start_time: "",
    meet_link: "",
    teacher: "Usman",
  });
  const [error, setError] = useState("");

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function save(e) {
    e.preventDefault();
    if (!form.title.trim()) return setError("Title is required.");
    try {
      const row = await addBatch(form);
      router.push(`/batches/${row.id}`);
    } catch (err) {
      setError(err.message);
    }
  }

  const input = "w-full border rounded px-3 py-2";
  const label = "block text-sm font-medium mb-1";

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-4">Add batch (class)</h1>
      <form onSubmit={save} className="bg-white border rounded-lg p-4 space-y-4">
        <div>
          <label className={label}>Title *</label>
          <input className={input} value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Example: Chemistry — Grade 10" />
        </div>
        <div>
          <label className={label}>Subject</label>
          <input className={input} value={form.subject} onChange={(e) => set("subject", e.target.value)} placeholder="Example: Chemistry" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label}>Day</label>
            <select className={input} value={form.day} onChange={(e) => set("day", e.target.value)}>
              {days.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label}>Start time (Pakistan time)</label>
            <input type="time" className={input} value={form.start_time} onChange={(e) => set("start_time", e.target.value)} />
          </div>
        </div>
        <div>
          <label className={label}>Google Meet link</label>
          <input className={input} value={form.meet_link} onChange={(e) => set("meet_link", e.target.value)} placeholder="Example: https://meet.google.com/abc-defg-hij" />
        </div>
        <div>
          <label className={label}>Teacher</label>
          <input className={input} value={form.teacher} onChange={(e) => set("teacher", e.target.value)} />
        </div>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button className="bg-teal-700 text-white px-4 py-2 rounded">Save batch</button>
      </form>
    </div>
  );
}
