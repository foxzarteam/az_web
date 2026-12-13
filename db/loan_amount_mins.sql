-- Historical. Do not re-run for current limits.
-- Current limits are in loan_product_limits.sql
-- (vehicle max here is not ₹1 crore).

update public.category
set
  limit_start = 500000,
  limit_end = 5000000,
  updated_at = now()
where slug = 'personal-loan'
  and (limit_start is distinct from 500000 or limit_end is distinct from 5000000);

update public.category
set
  limit_start = 100000,
  limit_end = greatest(coalesce(limit_end, 5000000), 100000),
  updated_at = now()
where slug in ('vehicle-loan', 'car-loan')
  and (limit_start is null or limit_start < 100000);

update public.leads
set loan_amt = '50000_100000'
where loan_amt = '25000_100000';

update public.leads
set required_amount = 50000
where category = 'personal_loan'
  and required_amount is not null
  and required_amount > 0
  and required_amount < 50000;

alter table public.leads drop constraint if exists leads_loan_amt_check;

alter table public.leads
  add constraint leads_loan_amt_check check (
    loan_amt is null
    or loan_amt in (
      '50000_100000',
      '25000_100000',
      '100000_200000',
      '200000_300000',
      '300000_400000',
      '400000_500000',
      '500000_600000',
      '600000_700000',
      '700000_800000',
      '800000_900000',
      '900000_1000000'
    )
  );
