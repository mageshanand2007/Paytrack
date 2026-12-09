import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load server/.env no matter which directory the process was started from.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });

const supabaseUrl = process.env.SUPABASE_URL?.trim();
const supabaseKey = process.env.SUPABASE_KEY?.trim();

export let supabase = null;

if (supabaseUrl && supabaseKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  } catch (error) {
    console.warn('⚠️ Failed to initialize Supabase client:', error.message);
    supabase = null;
  }
} else {
  console.log('ℹ️ Supabase credentials not provided in .env. Using local persistent storage.');
}

export const isSupabaseConfigured = () => Boolean(supabase);

const REQUIRED_TABLES = ['invoices', 'invoice_items', 'transactions'];

/**
 * Verifies the Supabase project is reachable and the PayTrack tables exist.
 * Resolves to { ok: true } or { ok: false, reason }.
 */
export const checkSupabase = async () => {
  if (!supabase) return { ok: false, reason: 'not configured' };
  for (const table of REQUIRED_TABLES) {
    // Note: a HEAD request would hide "table not found" errors, so do a real 1-row select.
    const { error } = await supabase.from(table).select('id').limit(1);
    if (error) {
      const missing = error.code === 'PGRST205' || error.code === '42P01';
      return {
        ok: false,
        reason: missing
          ? `table "${table}" does not exist — run server/src/db/supabase-setup.sql in the Supabase SQL editor`
          : `${table}: ${error.message}`,
      };
    }
  }
  return { ok: true };
};
