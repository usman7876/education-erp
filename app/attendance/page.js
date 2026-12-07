// app/attendance/page.js — Attendance
// What it does: teacher picks a class + date, marks each student
// present / absent / late, saves it, and sees past attendance below.
// A student sees only their own attendance history (read-only).
// Tables used: attendance (read + write), batches, students.
"use client";

import { useEffect, useState } from "react";
import { listBatches, listStudents, listAttendance, saveAttendance } from "../../lib/store";
import { getRole, getDemoStudentId } from "../../lib/auth";

const today = () => new Date().toISOString().slice(0, 10);

export default function AttendancePage() {
  const [batches, setBatches] = useState([]);
  const [students, setStudents] = useState([]);
  const [history, setHistory] = useState([]);
  const [batchId, setBatchId] = useState("");
  const [date, setDate] = useState("");
  const [marks, setMarks] = useState({}); // studentId -> "present" | "absent" | "late"
  const [saved, setSaved] = useState("");
  const [error, setError] = useState("");
  const [role, setRole] = useState(null);
  const [myId, setMyId] = useState(null);

  useEffect(() => {
    setRole(getRole());
    setMyId(getDemoStudentId());
    setDate(today()); // set here (not during render) so the build prerender stays stable
    listBatches().then((b) => {
      setBatches(b);
      if (b[0]) setBatchId(String(b[0].id));
    });
    listStudents().then(setStudents);
    listAttendance().then(setHistory);
  }, []);

  const isStudent = role === "student" && myId;
  const myBatchId = isStudent
    ? students.find((s) => String(s.id) === String(myId))?.batch_id
    : null;
  const classStudents = students.filter((s) => String(s.batch_id) === String(batchId || myBatchId));

  // When the class or date changes, load any saved marks for that day.
  useEffect(() => {
    if (!batchId && !myBatchId) return;
    if (!date) return;
    const target = batchId || myBatchId;
    const rows = history.filter((r) => String(r.batch_id) === String(target) && r.date === date);
    const next = {};
    rows.forEach((r) => {
      next[r.student_id] = r.status;
    });
    setMarks(next);
    setSaved("");
  }, [batchId, date, history, myBatchId]);

  async function save() {
    setError("");
    const target = batchId || myBatchId;
    if (!target) return setError("Pick a class first.");
    const list = classStudents.map((s) => ({
      student_id: s.id,
      status: marks[s.id] || "present",
    }));
    try {
      await saveAttendance(target, date, list);
      setSaved("Saved.");
      setHistory(await listAttendance());
    } catch (err) {
      setError(err.message);
    }
  }

  const shownHistory = isStudent
    ? history.filter((r) => String(r.student_id) === String(myId))
    : history;
  const nameOf = (id) => students.find((s) => String(s.id) === String(id))?.full_name || "—";
  const batchName = (id) => batches.find((b) => String(b.id) === String(id))?.title || "—";

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">{isStudent ? "My Attendance" : "Attendance"}</h1>

      {!isStudent && (
        <div className="bg-white border rounded-lg p-4 mb-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Class</label>
              <select className="w-full border rounded px-3 py-2" value={batchId} onChange={(e) => setBatchId(e.target.value)}>
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>{b.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Date</label>
              <input type="date" className="w-full border rounded px-3 py-2" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>

          {classStudents.length === 0 ? (
            <p className="text-zinc-600 text-sm">No students in this class yet.</p>
          ) : (
            <ul className="space-y-2">
              {classStudents.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
                  <span className="font-medium">{s.full_name}</span>
                  <div className="flex gap-2">
                    {["present", "absent", "late"].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setMarks((m) => ({ ...m, [s.id]: st }))}
                        className={`px-3 py-1 rounded text-sm capitalize ${
                          (marks[s.id] || "present") === st
                            ? "bg-teal-700 text-white"
                            : "bg-zinc-100 hover:bg-zinc-200"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {error && <p className="text-red-600 text-sm">{error}</p>}
          {saved && <p className="text-green-700 text-sm">{saved}</p>}
          <button onClick={save} className="bg-teal-700 text-white px-4 py-2 rounded">Save attendance</button>
        </div>
      )}

      <h2 className="text-lg font-bold mb-2">History</h2>
      {shownHistory.length === 0 ? (
        <p className="bg-white border rounded-lg p-4 text-zinc-600">No attendance records yet.</p>
      ) : (
        <ul className="space-y-2">
          {shownHistory.slice(0, 50).map((r) => (
            <li key={r.id} className="bg-white border rounded-lg p-3 text-sm">
              {r.date} · {batchName(r.batch_id)} · {nameOf(r.student_id)} —{" "}
              <span className="font-medium capitalize">{r.status}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
