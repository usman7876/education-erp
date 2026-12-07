// components/DemoBanner.js
// What it does: shows a yellow note on every page when the app runs
// without Supabase keys (demo mode). Data is then saved only in
// this browser. Tables used: none.
"use client";

import { isSupabaseConfigured } from "../lib/supabase";

export default function DemoBanner() {
  if (isSupabaseConfigured) return null;
  return (
    <p className="bg-yellow-100 border-b border-yellow-300 text-yellow-900 text-sm px-4 py-2 text-center">
      Demo mode — data is saved only in this browser until Supabase keys are added.
    </p>
  );
}
