-- Partner register: public.users.partner_category
-- Existing rows stay blank until edited. New signups must pick a value.

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS partner_category text NOT NULL DEFAULT '';

ALTER TABLE public.users
  DROP CONSTRAINT IF EXISTS users_partner_category_check;

ALTER TABLE public.users
  ADD CONSTRAINT users_partner_category_check CHECK (
    partner_category = ''
    OR partner_category = ANY (
      ARRAY[
        'Individual',
        'CA / Accountant',
        'Car Dealer',
        'Insurance Agent',
        'Loan Agent / DSA',
        'Business Owner',
        'Financial Consultant',
        'Other'
      ]::text[]
    )
  );

COMMENT ON COLUMN public.users.partner_category IS
  'DSA partner type from become-partner register (Individual, CA / Accountant, …).';
