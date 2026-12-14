-- Drop obsolete 4-PAN-per-mobile slots table + related trigger/function.
-- Run in Supabase SQL editor after deploying app code that no longer reads this table.

DROP TRIGGER IF EXISTS trg_leads_claim_mobile_pan_slot ON public.leads;
DROP FUNCTION IF EXISTS public.leads_claim_mobile_pan_slot();
DROP FUNCTION IF EXISTS public.claim_mobile_pan_slot(text, text);
DROP TABLE IF EXISTS public.lead_mobile_pan_slots CASCADE;
