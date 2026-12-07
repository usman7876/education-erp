// app/students/page.js — Students list
// What it does: lists all students. A student sees only their own row.
// Tables used: students, batches (to show the batch name).
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { listStudents, listBatches } from "../../lib/store";
import { getRole, getDemoStudentId } from "../../lib/auth";

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);
  const [role, setRole] = useState(null);
  const [myId, setMyId] = useState(null);

  useEffect(() => {
    setRole(getRole());
    setMyId(getDemoStudentId());
    listStudents().then(setStudents);
    listBatches().then(setBatches);
  }, []);

  const isStudent = role === "student" && myId;
  const shown = isStudent ? students.filter((s) => String(s.id) === String(myId)) : students;
  const batchName = (id) => batches.find((b) => String(b.id) === String(id))?.title || "—";

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Students</h1>
        {!isStudent && (
          <Link href="/students/new" className="bg-teal-700 text-white px-4 py-2 rounded">
            + Add student
          </Link>
        )}
      </div>

      {shown.length === 0 ? (
        <p className="bg-white border rounded-lg p-4 text-zinc-600">
          No students yet. {isStudent ? "Your record will appear here once the teacher adds it." : "Add your first student with the button above."}
        </p>
      ) : (
        <ul className="space-y-2">
          {shown.map((s) => (
            <li key={s.id} className="bg-white border rounded-lg p-4 flex justify-between items-center">
              <div>
                <Link href={`/students/${s.id}`} className="font-medium text-teal-700 hover:underline">
                  {s.full_name}
                </Link>
                <p className="text-sm text-zinc-600">
                  {s.country || "—"} · {s.time_zone || "—"} · Batch: {batchName(s.batch_id)}
                </p>
                <p className="text-sm text-zinc-600">
                  Fee: Rs {(Number(s.monthly_fee_pkr) || 0).toLocaleString()} / month · {s.status}
                </p>
              </div>
              <Link href={`/students/${s.id}`} className="text-sm text-teal-700 underline">View</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
