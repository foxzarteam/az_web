-- One-shot: public.partner → public.product, public.products → public.category.
-- Safe to re-run if a rename already happened.
-- Does NOT touch public.partner_kyc or public.vehicle_categories.

-- 1) partner → product
DO $$
BEGIN
  IF to_regclass('public.partner') IS NOT NULL THEN
    ALTER TABLE public.partner RENAME TO product;
  END IF;
END $$;

DO $$
BEGIN
  IF to_regclass('public.product') IS NULL THEN
    RETURN;
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'partner_pkey' AND conrelid = 'public.product'::regclass
  ) THEN
    ALTER TABLE public.product RENAME CONSTRAINT partner_pkey TO product_pkey;
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'partner_required_documents_check'
      AND conrelid = 'public.product'::regclass
  ) THEN
    ALTER TABLE public.product
      RENAME CONSTRAINT partner_required_documents_check TO product_required_documents_check;
  END IF;
END $$;

ALTER INDEX IF EXISTS partner_name_idx RENAME TO product_name_idx;
ALTER INDEX IF EXISTS partner_created_at_idx RENAME TO product_created_at_idx;

COMMENT ON TABLE public.product IS
  'All Products catalog (name, UTM, policy, documents). Different from public.category.';
COMMENT ON COLUMN public.product.service_id IS
  'Comma-separated category.sort_order, e.g. 2,5';

ALTER TABLE public.product ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all for partner" ON public.product;
DROP POLICY IF EXISTS "Allow all for product" ON public.product;
CREATE POLICY "Allow all for product" ON public.product USING (true) WITH CHECK (true);

-- 2) products → category
DO $$
BEGIN
  IF to_regclass('public.products') IS NOT NULL THEN
    ALTER TABLE public.products RENAME TO category;
  END IF;
END $$;

DO $$
BEGIN
  IF to_regclass('public.category') IS NULL THEN
    RETURN;
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'products_pkey' AND conrelid = 'public.category'::regclass
  ) THEN
    ALTER TABLE public.category RENAME CONSTRAINT products_pkey TO category_pkey;
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'products_slug_key' AND conrelid = 'public.category'::regclass
  ) THEN
    ALTER TABLE public.category RENAME CONSTRAINT products_slug_key TO category_slug_key;
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'products_limit_range_chk'
      AND conrelid = 'public.category'::regclass
  ) THEN
    ALTER TABLE public.category
      RENAME CONSTRAINT products_limit_range_chk TO category_limit_range_chk;
  END IF;
END $$;

ALTER INDEX IF EXISTS products_active_sort_idx RENAME TO category_active_sort_idx;

COMMENT ON TABLE public.category IS
  'Loan/insurance page catalog (slug, title, amount limits). Different from public.product.';

ALTER TABLE public.category ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all for products" ON public.category;
DROP POLICY IF EXISTS "Allow all for category" ON public.category;
CREATE POLICY "Allow all for category" ON public.category USING (true) WITH CHECK (true);

-- PostgREST keeps the old table names until schema reload.
NOTIFY pgrst, 'reload schema';
