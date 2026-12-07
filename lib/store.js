// lib/store.js
// What it does: one place to save and read all academy data.
// If Supabase keys are set, it talks to Supabase tables.
// If not, it saves in the browser (localStorage) as demo data.
// Tables used: students, batches, attendance, progress_notes, invoices.
import { supabase, isSupabaseConfigured } from "./supabase";

// ---- Demo storage (browser only) ----
const DEMO_PREFIX = "erp-demo-";

function demoRead(key) {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(DEMO_PREFIX + key) || "[]");
  } catch {
    return [];
  }
}

function demoWrite(key, rows) {
  window.localStorage.setItem(DEMO_PREFIX + key, JSON.stringify(rows));
}

function demoId() {
  // Simple unique id: current time + random bit.
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// ---- Students (table: students) ----
export async function listStudents() {
  if (isSupabaseConfigured) {
    const { data } = await supabase.from("students").select("*").order("full_name");
    return data || [];
  }
  return demoRead("students");
}

export async function getStudent(id) {
  const all = await listStudents();
  return all.find((s) => String(s.id) === String(id)) || null;
}

export async function addStudent(student) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from("students").insert(student).select().single();
    if (error) throw new Error(error.message);
    return data;
  }
  const row = { id: demoId(), ...student };
  demoWrite("students", [...demoRead("students"), row]);
  return row;
}

// ---- Batches / classes (table: batches) ----
export async function listBatches() {
  if (isSupabaseConfigured) {
    const { data } = await supabase.from("batches").select("*").order("title");
    return data || [];
  }
  return demoRead("batches");
}

export async function getBatch(id) {
  const all = await listBatches();
  return all.find((b) => String(b.id) === String(id)) || null;
}

export async function addBatch(batch) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from("batches").insert(batch).select().single();
    if (error) throw new Error(error.message);
    return data;
  }
  const row = { id: demoId(), ...batch };
  demoWrite("batches", [...demoRead("batches"), row]);
  return row;
}

// ---- Attendance (table: attendance) ----
// One row = one student, one batch, one date, one status.
export async function listAttendance() {
  if (isSupabaseConfigured) {
    const { data } = await supabase.from("attendance").select("*").order("date", { ascending: false });
    return data || [];
  }
  return demoRead("attendance");
}

// Save a whole day of attendance for one batch. Old rows for that
// batch + date are replaced, so saving twice does not duplicate.
export async function saveAttendance(batchId, date, marks) {
  // marks = [{ student_id, status }] where status is present/absent/late
  if (isSupabaseConfigured) {
    await supabase.from("attendance").delete().eq("batch_id", batchId).eq("date", date);
    const rows = marks.map((m) => ({ batch_id: batchId, date, student_id: m.student_id, status: m.status }));
    const { error } = await supabase.from("attendance").insert(rows);
    if (error) throw new Error(error.message);
    return;
  }
  const kept = demoRead("attendance").filter(
    (r) => !(String(r.batch_id) === String(batchId) && r.date === date)
  );
  const rows = marks.map((m) => ({ id: demoId(), batch_id: batchId, date, student_id: m.student_id, status: m.status }));
  demoWrite("attendance", [...kept, ...rows]);
}

// ---- Progress notes (table: progress_notes) ----
export async function listProgressNotes() {
  if (isSupabaseConfigured) {
    const { data } = await supabase.from("progress_notes").select("*").order("date", { ascending: false });
    return data || [];
  }
  return demoRead("progress_notes");
}

export async function addProgressNote(note) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from("progress_notes").insert(note).select().single();
    if (error) throw new Error(error.message);
    return data;
  }
  const row = { id: demoId(), ...note };
  demoWrite("progress_notes", [...demoRead("progress_notes"), row]);
  return row;
}

// ---- Invoices / fees (table: invoices) ----
// One row = one student, one month (e.g. "2026-12"), one amount in PKR.
export async function listInvoices() {
  if (isSupabaseConfigured) {
    const { data } = await supabase.from("invoices").select("*").order("month", { ascending: false });
    return data || [];
  }
  return demoRead("invoices");
}

export async function addInvoice(invoice) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from("invoices").insert(invoice).select().single();
    if (error) throw new Error(error.message);
    return data;
  }
  const row = { id: demoId(), status: "unpaid", paid_date: "", bank_reference: "", ...invoice };
  demoWrite("invoices", [...demoRead("invoices"), row]);
  return row;
}

// Change one invoice: mark paid or unpaid, with paid date + bank reference.
export async function updateInvoice(id, changes) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from("invoices").update(changes).eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const rows = demoRead("invoices").map((r) =>
    String(r.id) === String(id) ? { ...r, ...changes } : r
  );
  demoWrite("invoices", rows);
}
