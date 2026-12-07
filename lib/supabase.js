// lib/supabase.js
// What it does: connects this app to Supabase (the online database).
// It reads the keys from .env.local. If the keys are missing, the app
// uses demo storage in the browser instead (see lib/store.js).
// Tables used: none directly here — the store uses this client.
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// True only when both keys are filled in. False = demo mode.
export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey)
  : null;
