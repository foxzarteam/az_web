-- Run once in the Supabase SQL editor.
-- Vehicle loan CIBIL: 650 → 680.
-- Live schema stores cibil_band in lead_details.form_data (not leads.cibil_band).

update public.lead_details d
set
  form_data = jsonb_set(coalesce(d.form_data, '{}'::jsonb), '{cibil_band}', '"above_680"', true),
  updated_at = now()
from public.leads l
where d.lead_id = l.id
  and d.form_data->>'cibil_band' = 'above_650'
  and lower(replace(coalesce(l.category::text, ''), '-', '_')) in ('vehicle_loan', 'loan_against_car');

update public.lead_details d
set
  form_data = jsonb_set(coalesce(d.form_data, '{}'::jsonb), '{cibil_band}', '"below_680"', true),
  updated_at = now()
from public.leads l
where d.lead_id = l.id
  and d.form_data->>'cibil_band' = 'below_650'
  and lower(replace(coalesce(l.category::text, ''), '-', '_')) in ('vehicle_loan', 'loan_against_car');

-- Optional: if an older DB still has public.leads.cibil_band, remap that too.
do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'leads'
      and column_name = 'cibil_band'
  ) then
    execute $sql$
      update public.leads
      set cibil_band = 'above_680'
      where cibil_band = 'above_650'
        and lower(replace(coalesce(category::text, ''), '-', '_')) in ('vehicle_loan', 'loan_against_car')
    $sql$;
    execute $sql$
      update public.leads
      set cibil_band = 'below_680'
      where cibil_band = 'below_650'
        and lower(replace(coalesce(category::text, ''), '-', '_')) in ('vehicle_loan', 'loan_against_car')
    $sql$;
  end if;
end $$;
