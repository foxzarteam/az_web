-- Balance transfer answers are stored on the existing leads row.
-- Safe to run more than once.

ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS notes text;

COMMENT ON COLUMN public.leads.notes IS
  'Product answers saved with the lead. Balance transfer notes are checked before insert.';
