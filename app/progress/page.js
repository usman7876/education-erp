// app/progress/page.js — Progress notes
// What it does: teacher picks a student + date, writes what was taught,
// the homework, and a note. Past notes are listed below.
// A student sees only their own notes (read-only).
// Tables used: progress_notes (read + write), students, batches.
"use client";

import { useEffect, useState } from "react";
import { listStudents, listProgressNotes, addProgressNote } from "../../lib/store";
import { getRole, getDemoStudentId } from "../../lib/auth";

const today = () => new Date().toISOString().slice(0, 10);

export default function ProgressPage() {
  const [students, setStudents] = useState([]);
  const [notes, setNotes] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [date, setDate] = useState("");
  const [topic, setTopic] = useState("");
  const [homework, setHomework] = useState("");
  const [teacherNote, setTeacherNote] = useState("");
  const [saved, setSaved] = useState("");
  const [error, setError] = useState("");
  const [role, setRole] = useState(null);
  const [myId, setMyId] = useState(null);

  useEffect(() => {
    setRole(getRole());
    setMyId(getDemoStudentId());
    setDate(today()); // set here (not during render) so the build prerender stays stable
    listStudents().then((s) => {
      setStudents(s);
      if (s[0]) setStudentId(String(s[0].id));
    });
    listProgressNotes().then(setNotes);
  }, []);

  const isStudent = role === "student" && myId;
  const shownNotes = isStudent
    ? notes.filter((n) => String(n.student_id) === String(myId))
    : notes;
  const nameOf = (id) => students.find((s) => String(s.id) === String(id))?.full_name || "—";

  async function save(e) {
    e.preventDefault();
    setError("");
    if (!studentId) return setError("Pick a student first.");
    const student = students.find((s) => String(s.id) === String(studentId));
    try {
      await addProgressNote({
        student_id: studentId,
        batch_id: student?.batch_id || null,
        date,
        topic,
        homework,
        teacher_note: teacherNote,
      });
      setSaved("Note saved.");
      setTopic("");
      setHomework("");
      setTeacherNote("");
      setNotes(await listProgressNotes());
    } catch (err) {
      setError(err.message);
    }
  }

  const input = "w-full border rounded px-3 py-2";
  const label = "block text-sm font-medium mb-1";

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">{isStudent ? "My Progress" : "Progress notes"}</h1>

      {!isStudent && (
        <form onSubmit={save} className="bg-white border rounded-lg p-4 mb-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={label}>Student</label>
              <select className={input} value={studentId} onChange={(e) => setStudentId(e.target.value)}>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.full_name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>Date</label>
              <input type="date" className={input} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
          <div>
            <label className={label}>Topic taught</label>
            <input className={input} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Example: Acids and bases" />
          </div>
          <div>
            <label className={label}>Homework</label>
            <textarea className={input} rows={2} value={homework} onChange={(e) => setHomework(e.target.value)} placeholder="Example: Exercise 5, questions 1–5" />
          </div>
          <div>
            <label className={label}>Teacher note</label>
            <textarea className={input} rows={2} value={teacherNote} onChange={(e) => setTeacherNote(e.target.value)} placeholder="Example: Good understanding, needs practice with formulas" />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          {saved && <p className="text-green-700 text-sm">{saved}</p>}
          <button className="bg-teal-700 text-white px-4 py-2 rounded">Save note</button>
        </form>
      )}

      <h2 className="text-lg font-bold mb-2">Past notes</h2>
      {shownNotes.length === 0 ? (
        <p className="bg-white border rounded-lg p-4 text-zinc-600">No progress notes yet.</p>
      ) : (
        <ul className="space-y-2">
          {shownNotes.map((n) => (
            <li key={n.id} className="bg-white border rounded-lg p-4">
              <p className="text-sm text-zinc-600">{n.date} · {nameOf(n.student_id)}</p>
              <p className="font-medium">Topic: {n.topic || "—"}</p>
              <p className="text-sm">Homework: {n.homework || "—"}</p>
              <p className="text-sm">Note: {n.teacher_note || "—"}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
