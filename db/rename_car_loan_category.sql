-- Run once in the Supabase SQL editor.
-- Canonical product category is vehicle_loan only (drop legacy car_loan / car-loan).

update public.leads
set
  category = 'vehicle_loan',
  updated_at = now()
where lower(replace(coalesce(category::text, ''), '-', '_')) = 'car_loan';

-- Catalog / category table (slug form), if present.
do $$
begin
  if exists (
    select 1
    from information_schema.tables
    where table_schema = 'public'
      and table_name = 'category'
  ) then
    update public.category
    set slug = 'vehicle-loan',
        title = case
          when coalesce(title, '') ~* 'car loan' then 'Vehicle Loan'
          else title
        end
    where slug in ('car-loan', 'car_loan');
  end if;
end $$;
