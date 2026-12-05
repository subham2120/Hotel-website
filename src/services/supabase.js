
import { createClient } from '@supabase/supabase-js';

// Supabase environment variables
const url = import.meta.env.VITE_SUPABASE_URL;

const key =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check Supabase configuration
export const isSupabaseConfigured = Boolean(
    url &&
    key &&
    url.startsWith('https://') &&
    !url.includes('YOUR_PROJECT') &&
    !key.includes('YOUR_')
);

// Create Supabase client
export const supabase = isSupabaseConfigured
    ? createClient(url, key)
    : null;
