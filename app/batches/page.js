// app/batches/page.js — Batches (classes) list
// What it does: lists all classes. A student sees only their own class.
// Tables used: batches, students (to find the student's own batch).
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { listBatches, listStudents } from "../../lib/store";
import { getRole, getDemoStudentId } from "../../lib/auth";

export default function BatchesPage() {
  const [batches, setBatches] = useState([]);
  const [students, setStudents] = useState([]);
  const [role, setRole] = useState(null);
  const [myId, setMyId] = useState(null);

  useEffect(() => {
    setRole(getRole());
    setMyId(getDemoStudentId());
    listBatches().then(setBatches);
    listStudents().then(setStudents);
  }, []);

  const isStudent = role === "student" && myId;
  const myBatchId = isStudent
    ? students.find((s) => String(s.id) === String(myId))?.batch_id
    : null;
  const shown = isStudent
    ? batches.filter((b) => String(b.id) === String(myBatchId))
    : batches;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Batches (Classes)</h1>
        {!isStudent && (
          <Link href="/batches/new" className="bg-teal-700 text-white px-4 py-2 rounded">
            + Add batch
          </Link>
        )}
      </div>

      {shown.length === 0 ? (
        <p className="bg-white border rounded-lg p-4 text-zinc-600">
          No classes yet. {isStudent ? "Your class will appear here once the teacher adds it." : "Add your first class with the button above."}
        </p>
      ) : (
        <ul className="space-y-2">
          {shown.map((b) => (
            <li key={b.id} className="bg-white border rounded-lg p-4 flex justify-between items-center">
              <div>
                <Link href={`/batches/${b.id}`} className="font-medium text-teal-700 hover:underline">
                  {b.title}
                </Link>
                <p className="text-sm text-zinc-600">
                  {b.subject || "—"} · {b.day || "—"} · {b.start_time || "—"} PKT · Teacher: {b.teacher || "—"}
                </p>
              </div>
              {b.meet_link && (
                <a href={b.meet_link} target="_blank" rel="noreferrer" className="text-sm text-teal-700 underline shrink-0">
                  Join Meet →
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
