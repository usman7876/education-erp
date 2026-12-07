// app/batches/[id]/page.js — View one batch (class)
// What it does: shows one class with its students. A student can open
// only their own class. Tables used: batches, students.
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getBatch, listStudents } from "../../../lib/store";
import { getRole, getDemoStudentId } from "../../../lib/auth";

export default function BatchDetailPage() {
  // useParams() needs Suspense so the page can prerender.
  return (
    <Suspense fallback={<p className="text-zinc-600">Loading…</p>}>
      <BatchDetail />
    </Suspense>
  );
}

function BatchDetail() {
  const { id } = useParams();
  const [batch, setBatch] = useState(null);
  const [students, setStudents] = useState([]);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    const role = getRole();
    const myId = getDemoStudentId();
    listStudents().then(async (all) => {
      if (role === "student" && myId) {
        const mine = all.find((s) => String(s.id) === String(myId));
        if (!mine || String(mine.batch_id) !== String(id)) {
          setDenied(true);
          return;
        }
      }
      setBatch(await getBatch(id));
      setStudents(all.filter((s) => String(s.batch_id) === String(id)));
    });
  }, [id]);

  if (denied) {
    return <p className="bg-white border rounded-lg p-4">You can only view your own class. Please log in as your own student account.</p>;
  }
  if (!batch) return <p className="text-zinc-600">Loading…</p>;

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-4">{batch.title}</h1>
      <div className="bg-white border rounded-lg p-4 space-y-2 mb-4">
        <p className="text-sm"><span className="font-medium text-zinc-600">Subject: </span>{batch.subject || "—"}</p>
        <p className="text-sm"><span className="font-medium text-zinc-600">Day: </span>{batch.day || "—"}</p>
        <p className="text-sm"><span className="font-medium text-zinc-600">Start time (PKT): </span>{batch.start_time || "—"}</p>
        <p className="text-sm"><span className="font-medium text-zinc-600">Teacher: </span>{batch.teacher || "—"}</p>
        <p className="text-sm">
          <span className="font-medium text-zinc-600">Google Meet: </span>
          {batch.meet_link ? (
            <a href={batch.meet_link} target="_blank" rel="noreferrer" className="text-teal-700 underline">Join class →</a>
          ) : "—"}
        </p>
      </div>

      <h2 className="text-lg font-bold mb-2">Students in this class ({students.length})</h2>
      {students.length === 0 ? (
        <p className="bg-white border rounded-lg p-4 text-zinc-600">No students in this class yet.</p>
      ) : (
        <ul className="space-y-2">
          {students.map((s) => (
            <li key={s.id} className="bg-white border rounded-lg p-3">
              <Link href={`/students/${s.id}`} className="font-medium text-teal-700 hover:underline">{s.full_name}</Link>
              <span className="text-sm text-zinc-600"> · {s.country || "—"}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4">
        <Link href="/batches" className="text-teal-700 underline">← Back to batches</Link>
      </p>
    </div>
  );
}
