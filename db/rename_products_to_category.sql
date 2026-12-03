-- Rename loan/insurance page table public.products → public.category.
-- Does NOT touch public.product (All Products cards) or public.vehicle_categories.

ALTER TABLE public.products RENAME TO category;

ALTER TABLE public.category RENAME CONSTRAINT products_pkey TO category_pkey;
ALTER TABLE public.category RENAME CONSTRAINT products_slug_key TO category_slug_key;
ALTER TABLE public.category RENAME CONSTRAINT products_limit_range_chk TO category_limit_range_chk;

ALTER INDEX IF EXISTS products_active_sort_idx RENAME TO category_active_sort_idx;

COMMENT ON TABLE public.category IS
  'Loan/insurance page catalog (slug, title, amount limits). Different from public.product.';

ALTER TABLE public.category ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all for products" ON public.category;
DROP POLICY IF EXISTS "Allow all for category" ON public.category;
CREATE POLICY "Allow all for category" ON public.category USING (true) WITH CHECK (true);
