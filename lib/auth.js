// lib/auth.js
// What it does: remembers who is logged in (Teacher or Student).
// In demo mode this is saved in the browser only — it is NOT real
// security. With Supabase, real login happens in app/login/page.js.
// Tables used: none (browser storage only).
const KEY = "erp-demo-role"; // "teacher" or "student"
const STUDENT_KEY = "erp-demo-student-id";

export function getRole() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(KEY);
}

export function getDemoStudentId() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(STUDENT_KEY);
}

// Save a demo login. role is "teacher" or "student".
export function setDemoLogin(role, studentId) {
  window.localStorage.setItem(KEY, role);
  if (studentId) {
    window.localStorage.setItem(STUDENT_KEY, studentId);
  } else {
    window.localStorage.removeItem(STUDENT_KEY);
  }
}

export function logout() {
  window.localStorage.removeItem(KEY);
  window.localStorage.removeItem(STUDENT_KEY);
}
