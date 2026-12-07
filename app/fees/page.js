// app/fees/page.js — Fees (monthly invoices)
// What it does: lists invoices by month, lets the teacher create a
// monthly invoice per student, and mark each invoice paid or unpaid
// with a paid date and bank reference. PKR only, bank transfer only.
// A student sees only their own invoices.
// Tables used: invoices (read + write), students, batches.
"use client";

import { useEffect, useState } from "react";
import { listStudents, listInvoices, addInvoice, updateInvoice } from "../../lib/store";
import { getRole, getDemoStudentId } from "../../lib/auth";

// Current month as "2026-12".
const thisMonth = () => new Date().toISOString().slice(0, 7);

export default function FeesPage() {
  const [students, setStudents] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [month, setMonth] = useState("");
  const [newStudentId, setNewStudentId] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [role, setRole] = useState(null);
  const [myId, setMyId] = useState(null);
  // Editing state for one invoice: paid date + bank reference.
  const [editing, setEditing] = useState(null); // invoice id
  const [paidDate, setPaidDate] = useState("");
  const [bankRef, setBankRef] = useState("");

  function today() {
    return new Date().toISOString().slice(0, 10);
  }

  useEffect(() => {
    setRole(getRole());
    setMyId(getDemoStudentId());
    // Dates set here (not during render) so the build prerender stays stable.
    setMonth(thisMonth());
    setPaidDate(today());
    listStudents().then((s) => {
      setStudents(s);
      if (s[0]) {
        setNewStudentId(String(s[0].id));
        setNewAmount(String(s[0].monthly_fee_pkr || ""));
      }
    });
    listInvoices().then(setInvoices);
  }, []);

  const isStudent = role === "student" && myId;
  const mine = isStudent
    ? invoices.filter((i) => String(i.student_id) === String(myId))
    : invoices;
  const shown = mine.filter((i) => i.month === month);
  const months = [...new Set(mine.map((i) => i.month))].sort().reverse();
  if (month && !months.includes(month)) months.unshift(month);
  const nameOf = (id) => students.find((s) => String(s.id) === String(id))?.full_name || "—";
  const unpaidTotal = shown.filter((i) => i.status === "unpaid")
    .reduce((sum, i) => sum + (Number(i.amount_pkr) || 0), 0);

  async function createInvoice(e) {
    e.preventDefault();
    setError("");
    const student = students.find((s) => String(s.id) === String(newStudentId));
    if (!student) return setError("Pick a student first.");
    if (invoices.some((i) => String(i.student_id) === String(student.id) && i.month === month)) {
      return setError("This student already has an invoice for this month.");
    }
    try {
      await addInvoice({
        student_id: student.id,
        batch_id: student.batch_id || null,
        month,
        amount_pkr: Number(newAmount) || 0,
        status: "unpaid",
        paid_date: null,
        bank_reference: "",
      });
      setSaved("Invoice created.");
      setInvoices(await listInvoices());
    } catch (err) {
      setError(err.message);
    }
  }

  async function markPaid(id) {
    await updateInvoice(id, {
      status: "paid",
      paid_date: paidDate || today(),
      bank_reference: bankRef,
    });
    setEditing(null);
    setBankRef("");
    setInvoices(await listInvoices());
  }

  async function markUnpaid(id) {
    await updateInvoice(id, { status: "unpaid", paid_date: null, bank_reference: "" });
    setInvoices(await listInvoices());
  }

  const input = "w-full border rounded px-3 py-2";
  const label = "block text-sm font-medium mb-1";

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">{isStudent ? "My Fees" : "Fees (PKR)"}</h1>

      <div className="mb-4">
        <label className={label}>Month</label>
        <select className="border rounded px-3 py-2" value={month} onChange={(e) => setMonth(e.target.value)}>
          {months.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>

      {!isStudent && (
        <form onSubmit={createInvoice} className="bg-white border rounded-lg p-4 mb-6 space-y-4">
          <h2 className="font-bold">Create monthly invoice</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={label}>Student</label>
              <select
                className={input}
                value={newStudentId}
                onChange={(e) => {
                  setNewStudentId(e.target.value);
                  const s = students.find((x) => String(x.id) === String(e.target.value));
                  if (s) setNewAmount(String(s.monthly_fee_pkr || ""));
                }}
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.full_name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>Amount (PKR)</label>
              <input type="number" min="0" className={input} value={newAmount} onChange={(e) => setNewAmount(e.target.value)} />
            </div>
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          {saved && <p className="text-green-700 text-sm">{saved}</p>}
          <button className="bg-teal-700 text-white px-4 py-2 rounded">Create invoice for {month}</button>
        </form>
      )}

      <h2 className="text-lg font-bold mb-2">
        Invoices — {month} · Unpaid total: Rs {unpaidTotal.toLocaleString()}
      </h2>
      {shown.length === 0 ? (
        <p className="bg-white border rounded-lg p-4 text-zinc-600">
          No invoices for this month yet.
        </p>
      ) : (
        <ul className="space-y-2">
          {shown.map((inv) => (
            <li key={inv.id} className="bg-white border rounded-lg p-4">
              <div className="flex flex-wrap justify-between gap-2 items-center">
                <div>
                  <p className="font-medium">{nameOf(inv.student_id)}</p>
                  <p className="text-sm text-zinc-600">
                    Rs {(Number(inv.amount_pkr) || 0).toLocaleString()} · {inv.status}
                    {inv.status === "paid" && inv.paid_date ? ` · Paid ${inv.paid_date}` : ""}
                    {inv.status === "paid" && inv.bank_reference ? ` · Ref: ${inv.bank_reference}` : ""}
                  </p>
                </div>
                {!isStudent && inv.status === "unpaid" && editing !== inv.id && (
                  <button
                    onClick={() => { setEditing(inv.id); setPaidDate(today()); setBankRef(""); }}
                    className="bg-teal-700 text-white px-3 py-1 rounded text-sm"
                  >
                    Mark paid
                  </button>
                )}
                {!isStudent && inv.status === "paid" && (
                  <button onClick={() => markUnpaid(inv.id)} className="bg-zinc-200 px-3 py-1 rounded text-sm">
                    Mark unpaid
                  </button>
                )}
              </div>
              {!isStudent && editing === inv.id && (
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className={label}>Paid date</label>
                    <input type="date" className={input} value={paidDate} onChange={(e) => setPaidDate(e.target.value)} />
                  </div>
                  <div>
                    <label className={label}>Bank reference</label>
                    <input className={input} value={bankRef} onChange={(e) => setBankRef(e.target.value)} placeholder="Example: TRX-123456" />
                  </div>
                  <div className="flex items-end gap-2">
                    <button onClick={() => markPaid(inv.id)} className="bg-teal-700 text-white px-3 py-2 rounded text-sm">Confirm paid</button>
                    <button onClick={() => setEditing(null)} className="bg-zinc-200 px-3 py-2 rounded text-sm">Cancel</button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
