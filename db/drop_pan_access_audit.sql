-- Optional: drop PAN audit table after removing app code. Run in Supabase SQL editor.
drop table if exists public.pan_access_audit cascade;
