-- Current product limits. Run this in the Supabase SQL editor.
-- Personal ₹1,00,000–₹50,00,000
-- Home, business, balance transfer ₹1,00,000–₹1,00,00,000 (1 crore)
-- Vehicle loan, loan against car ₹1,00,000–₹1,00,00,000
-- Older loan_amount_mins.sql does not set these maximums. Do not use it for limits.

update public.category as c
set limit_start = v.min_amt, limit_end = v.max_amt, updated_at = now()
from (
  values
    ('personal-loan', 100000, 5000000),
    ('home-loan', 100000, 10000000),
    ('business-loan', 100000, 10000000),
    ('balance-transfer-topup', 100000, 10000000),
    ('vehicle-loan', 100000, 10000000),
    ('loan-against-car', 100000, 10000000)
) as v(slug, min_amt, max_amt)
where c.slug = v.slug;
