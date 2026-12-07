// app/students/[id]/page.js — View one student
// What it does: shows one student's details. A student can open only
// their own page. Tables used: students, batches.
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getStudent, getBatch } from "../../../lib/store";
import { getRole, getDemoStudentId } from "../../../lib/auth";

export default function StudentDetailPage() {
  // useParams() needs Suspense so the page can prerender.
  return (
    <Suspense fallback={<p className="text-zinc-600">Loading…</p>}>
      <StudentDetail />
    </Suspense>
  );
}

function StudentDetail() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [batch, setBatch] = useState(null);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    const role = getRole();
    const myId = getDemoStudentId();
    if (role === "student" && myId && String(myId) !== String(id)) {
      setDenied(true);
      return;
    }
    getStudent(id).then(async (s) => {
      setStudent(s);
      if (s?.batch_id) setBatch(await getBatch(s.batch_id));
    });
  }, [id]);

  if (denied) {
    return <p className="bg-white border rounded-lg p-4">You can only view your own record. Please log in as your own student account.</p>;
  }
  if (!student) return <p className="text-zinc-600">Loading…</p>;

  const rows = [
    ["Country", student.country],
    ["Time zone", student.time_zone],
    ["WhatsApp", student.whatsapp],
    ["Parent name", student.parent_name],
    ["Parent phone", student.parent_phone],
    ["Join date", student.join_date],
    ["Status", student.status],
    ["Monthly fee", `Rs ${(Number(student.monthly_fee_pkr) || 0).toLocaleString()}`],
    ["Batch", batch ? batch.title : "—"],
  ];

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-4">{student.full_name}</h1>
      <div className="bg-white border rounded-lg p-4 space-y-2">
        {rows.map(([k, v]) => (
          <p key={k} className="text-sm">
            <span className="font-medium text-zinc-600">{k}: </span>
            {v || "—"}
          </p>
        ))}
      </div>
      <p className="mt-4">
        <Link href="/students" className="text-teal-700 underline">← Back to students</Link>
      </p>
    </div>
  );
}
