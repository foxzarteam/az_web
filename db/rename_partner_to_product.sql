-- Rename catalog table public.partner → public.product
-- (All Products cards). Does NOT touch public.category (loan/insurance slugs)
-- or public.partner_kyc (partner portal KYC).

ALTER TABLE public.partner RENAME TO product;

ALTER TABLE public.product RENAME CONSTRAINT partner_pkey TO product_pkey;

ALTER TABLE public.product
  RENAME CONSTRAINT partner_required_documents_check TO product_required_documents_check;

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
