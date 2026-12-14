-- Run once in the Supabase SQL editor.
-- Employment: allow salaried_bank / salaried_cash.
-- CIBIL: personal loan 700, vehicle 680. Prefer vehicle_cibil_680.sql for the 650→680 cutover.

alter table public.leads drop constraint if exists leads_employment_type_check;
alter table public.leads drop constraint if exists leads_cibil_band_check;

update public.leads
set cibil_band = 'above_700'
where cibil_band = 'above_680';

update public.leads
set cibil_band = 'below_700'
where cibil_band = 'below_680';

update public.leads
set cibil_band = 'above_650'
where cibil_band = 'above_600';

update public.leads
set cibil_band = 'below_650'
where cibil_band = 'below_600';

alter table public.leads
  add constraint leads_employment_type_check check (
    employment_type is null
    or employment_type in (
      'salaried',
      'salaried_bank',
      'salaried_cash',
      'self_employed'
    )
  );

alter table public.leads
  add constraint leads_cibil_band_check check (
    cibil_band is null
    or cibil_band in (
      'above_700',
      'below_700',
      'unknown',
      'above_650',
      'below_650'
    )
  );
