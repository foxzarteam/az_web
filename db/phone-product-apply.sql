-- Run once on the live database (optional if drop_lead_mobile_pan_slots.sql already ran).
-- Removes the "4 PANs per mobile" database block and the PAN+product unique index.
-- Apply rules are now: one mobile number, one application per product.
-- Approved can apply again. Rejected cannot. In progress shows the current status.

DROP TRIGGER IF EXISTS trg_leads_claim_mobile_pan_slot ON public.leads;
DROP FUNCTION IF EXISTS public.leads_claim_mobile_pan_slot();
DROP FUNCTION IF EXISTS public.claim_mobile_pan_slot(text, text);
DROP TABLE IF EXISTS public.lead_mobile_pan_slots CASCADE;

DROP INDEX IF EXISTS public.leads_pan_hash_product_open_uidx;
