import { createClient } from '@supabase/supabase-js'

// WARNING: The service role key has admin privileges and bypasses Row Level Security (RLS).
// NEVER use this on the client side. ONLY use this in background jobs, API routes, 
// or Server Actions where you explicitly need to bypass user permissions 
// (e.g. your AI writer pipeline generating news).
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)
