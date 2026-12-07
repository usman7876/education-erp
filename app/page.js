// app/page.js — Dashboard (home page)
// What it does: shows today's classes, total students, and unpaid fees,
// with links to every section. A student sees only their own numbers.
// Tables used: students, batches, attendance, invoices.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { listStudents, listBatches, listInvoices } from "../lib/store";
import { getRole, getDemoStudentId } from "../lib/auth";

// Weekday name in Pakistan time, e.g. "Monday".
function todayNamePk() {
  return new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    timeZone: "Asia/Karachi",
  });
}

export default function Home() {
  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [role, setRole] = useState(null);
  const [myId, setMyId] = useState(null);
  const [todayName, setTodayName] = useState("");

  useEffect(() => {
    setRole(getRole());
    setMyId(getDemoStudentId());
    // Weekday name set here (not during render) so the build prerender stays stable.
    setTodayName(todayNamePk());
    listStudents().then(setStudents);
    listBatches().then(setBatches);
    listInvoices().then(setInvoices);
  }, []);

  const isStudent = role === "student" && myId;
  // A student sees only their own invoices and their own batch.
  const myStudents = isStudent ? students.filter((s) => String(s.id) === String(myId)) : students;
  const myInvoices = isStudent ? invoices.filter((i) => String(i.student_id) === String(myId)) : invoices;
  const unpaid = myInvoices.filter((i) => i.status === "unpaid");
  const unpaidTotal = unpaid.reduce((sum, i) => sum + (Number(i.amount_pkr) || 0), 0);
  const myBatchIds = new Set(myStudents.map((s) => String(s.batch_id)));
  const todayBatches = batches.filter(
    (b) => b.day === todayName && (!isStudent || myBatchIds.has(String(b.id)))
  );

  const cards = [
    ["Students", "/students", "Total students", String(myStudents.length)],
    ["Batches", "/batches", "Classes today", String(todayBatches.length)],
    ["Attendance", "/attendance", "Mark attendance", "Go →"],
    ["Progress", "/progress", "Progress notes", "Go →"],
    ["Fees", "/fees", "Unpaid fees", `${unpaid.length} invoice(s) · Rs ${unpaidTotal.toLocaleString()}`],
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">
        {isStudent ? "My Home" : "Dashboard"}
      </h1>
      <p className="text-zinc-600 mb-6">
        Today is {todayName || "…"} (Pakistan time).
        {!role && " Please log in from the Login page to see your own data."}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {cards.map(([label, href, small, value]) => (
          <Link key={href} href={href} className="bg-white border rounded-lg p-4 hover:border-teal-600">
            <p className="text-sm text-zinc-500">{small}</p>
            <p className="text-xl font-bold">{value}</p>
            <p className="text-teal-700 font-medium mt-1">{label} →</p>
          </Link>
        ))}
      </div>

      <h2 className="text-lg font-bold mb-2">Today&apos;s classes</h2>
      {todayBatches.length === 0 ? (
        <p className="text-zinc-600 bg-white border rounded-lg p-4">
          No classes today. Add a class from the Batches page.
        </p>
      ) : (
        <ul className="space-y-2">
          {todayBatches.map((b) => (
            <li key={b.id} className="bg-white border rounded-lg p-4">
              <span className="font-medium">{b.title}</span>
              {" — "}{b.subject} · {b.start_time} PKT
              {b.meet_link && (
                <>
                  {" · "}
                  <a href={b.meet_link} target="_blank" rel="noreferrer" className="text-teal-700 underline">
                    Join on Google Meet
                  </a>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
