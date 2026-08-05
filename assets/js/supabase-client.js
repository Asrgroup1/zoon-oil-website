/* ============================================================
   ZOON — shared Supabase client
   Requires the Supabase JS CDN script to be loaded first:
   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>

   The publishable key below is safe to ship in client-side code —
   it only grants what the database's Row Level Security policies
   (see supabase/setup.sql) allow: public read access to content,
   public insert-only on the partner leads table, and nothing else
   until a user is logged in via Supabase Auth (the admin).
   ============================================================ */

const SUPABASE_URL = "https://mypaldzenotzetpybmsb.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_7wzrLfT1e7Z_2ccAgxQhow__jXzVyJr";

const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
