// app/students/new/page.js — Add a student
// What it does: a form to add one student. Teacher only.
// Tables used: students (write), batches (read, for the batch dropdown).
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { addStudent, listBatches } from "../../../lib/store";

const empty = {
  full_name: "",
  country: "",
  time_zone: "",
  whatsapp: "",
  parent_name: "",
  parent_phone: "",
  join_date: "",
  status: "active",
  monthly_fee_pkr: "",
  batch_id: "",
};

export default function NewStudentPage() {
  const router = useRouter();
  const [form, setForm] = useState(empty);
  const [batches, setBatches] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    // Default join date = today. Set here (not during render) so the
    // build prerender stays stable.
    setForm((f) => ({ ...f, join_date: new Date().toISOString().slice(0, 10) }));
    listBatches().then(setBatches);
  }, []);

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function save(e) {
    e.preventDefault();
    if (!form.full_name.trim()) return setError("Full name is required.");
    try {
      const row = await addStudent({
        ...form,
        monthly_fee_pkr: Number(form.monthly_fee_pkr) || 0,
        batch_id: form.batch_id || null,
      });
      router.push(`/students/${row.id}`);
    } catch (err) {
      setError(err.message);
    }
  }

  const input = "w-full border rounded px-3 py-2";
  const label = "block text-sm font-medium mb-1";

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-4">Add student</h1>
      <form onSubmit={save} className="bg-white border rounded-lg p-4 space-y-4">
        <div>
          <label className={label}>Full name *</label>
          <input className={input} value={form.full_name} onChange={(e) => set("full_name", e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label}>Country</label>
            <input className={input} value={form.country} onChange={(e) => set("country", e.target.value)} placeholder="Example: Pakistan" />
          </div>
          <div>
            <label className={label}>Time zone</label>
            <input className={input} value={form.time_zone} onChange={(e) => set("time_zone", e.target.value)} placeholder="Example: Asia/Karachi" />
          </div>
        </div>
        <div>
          <label className={label}>WhatsApp number</label>
          <input className={input} value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} placeholder="Example: +92 300 1234567" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label}>Parent name</label>
            <input className={input} value={form.parent_name} onChange={(e) => set("parent_name", e.target.value)} />
          </div>
          <div>
            <label className={label}>Parent phone</label>
            <input className={input} value={form.parent_phone} onChange={(e) => set("parent_phone", e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label}>Join date</label>
            <input type="date" className={input} value={form.join_date} onChange={(e) => set("join_date", e.target.value)} />
          </div>
          <div>
            <label className={label}>Status</label>
            <select className={input} value={form.status} onChange={(e) => set("status", e.target.value)}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label}>Monthly fee (PKR)</label>
            <input type="number" min="0" className={input} value={form.monthly_fee_pkr} onChange={(e) => set("monthly_fee_pkr", e.target.value)} placeholder="Example: 15000" />
          </div>
          <div>
            <label className={label}>Batch (class)</label>
            <select className={input} value={form.batch_id} onChange={(e) => set("batch_id", e.target.value)}>
              <option value="">— No batch yet —</option>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>{b.title}</option>
              ))}
            </select>
          </div>
        </div>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button className="bg-teal-700 text-white px-4 py-2 rounded">Save student</button>
      </form>
    </div>
  );
}
