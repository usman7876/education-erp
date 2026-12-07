// app/login/page.js — Login
// What it does: lets the user log in.
// - With Supabase keys: real email/password sign-in (Supabase Auth).
// - Without keys: a clearly labelled DEMO login — buttons for
//   "Login as Teacher (Usman)" and "Login as Student" (pick a student).
//   Demo login is saved in the browser only and is NOT real security.
// Tables used: profiles (Supabase Auth only, when configured).
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";
import { setDemoLogin, getRole, logout } from "../../lib/auth";
import { listStudents } from "../../lib/store";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [students, setStudents] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [role, setRole] = useState(null);

  useEffect(() => {
    setRole(getRole());
    if (!isSupabaseConfigured) {
      listStudents().then((s) => {
        setStudents(s);
        if (s[0]) setStudentId(String(s[0].id));
      });
    }
  }, []);

  async function signIn(e) {
    e.preventDefault();
    setMessage("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return setMessage("Login failed: " + error.message);
    router.push("/");
  }

  function demoTeacher() {
    setDemoLogin("teacher");
    router.push("/");
  }

  function demoStudent() {
    if (!studentId) return setMessage("No students exist yet — add a student first.");
    setDemoLogin("student", studentId);
    router.push("/");
  }

  function doLogout() {
    logout();
    if (isSupabaseConfigured && supabase) supabase.auth.signOut();
    setRole(null);
    router.push("/login");
  }

  const input = "w-full border rounded px-3 py-2";
  const label = "block text-sm font-medium mb-1";

  if (role) {
    return (
      <div className="max-w-md">
        <h1 className="text-2xl font-bold mb-4">Login</h1>
        <div className="bg-white border rounded-lg p-4">
          <p className="mb-4">
            You are logged in as: <span className="font-medium capitalize">{role}</span>
            {!isSupabaseConfigured && <span className="text-sm text-zinc-500"> (Demo login — browser only, not real security)</span>}
          </p>
          <button onClick={doLogout} className="bg-zinc-700 text-white px-4 py-2 rounded">Log out</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md">
      <h1 className="text-2xl font-bold mb-4">Login</h1>

      {isSupabaseConfigured ? (
        <form onSubmit={signIn} className="bg-white border rounded-lg p-4 space-y-4">
          <p className="text-sm text-zinc-600">
            Sign in with the email and password created in Supabase Auth.
          </p>
          <div>
            <label className={label}>Email</label>
            <input type="email" className={input} value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className={label}>Password</label>
            <input type="password" className={input} value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {message && <p className="text-red-600 text-sm">{message}</p>}
          <button className="bg-teal-700 text-white px-4 py-2 rounded">Sign in</button>
        </form>
      ) : (
        <div className="bg-white border rounded-lg p-4 space-y-4">
          <p className="bg-yellow-100 border border-yellow-300 text-yellow-900 text-sm rounded px-3 py-2">
            Demo login — no Supabase keys yet. This only saves your choice in this
            browser. It is NOT real security.
          </p>
          <button onClick={demoTeacher} className="w-full bg-teal-700 text-white px-4 py-2 rounded">
            Login as Teacher (Usman)
          </button>
          <div>
            <label className={label}>Login as Student — choose a student</label>
            <select className={input} value={studentId} onChange={(e) => setStudentId(e.target.value)}>
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.full_name}</option>
              ))}
            </select>
            {students.length === 0 && (
              <p className="text-sm text-zinc-500 mt-1">No students yet — add one from the Students page first.</p>
            )}
          </div>
          <button onClick={demoStudent} className="w-full bg-teal-700 text-white px-4 py-2 rounded">
            Login as Student
          </button>
          {message && <p className="text-red-600 text-sm">{message}</p>}
        </div>
      )}
    </div>
  );
}
