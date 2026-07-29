// ============================================================
// ShiftIn — Configuration (reads from env.js)
// ============================================================
import { ENV } from './env.js';

// No Firebase config needed

export const SUPABASE_URL = ENV.SUPABASE_URL;
export const SUPABASE_ANON_KEY = ENV.SUPABASE_ANON_KEY;
export const GROQ_API_KEY = ENV.GROQ_API_KEY;
