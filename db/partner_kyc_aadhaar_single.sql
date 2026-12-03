-- One Aadhaar document column (front + back in a single file).
-- Run in Supabase SQL editor after deploying this KYC change.

alter table public.partner_kyc
  add column if not exists aadhaar_path text not null default '';

update public.partner_kyc
set aadhaar_path = case
  when btrim(coalesce(aadhaar_path, '')) <> '' then aadhaar_path
  when btrim(coalesce(aadhaar_front_path, '')) <> '' then aadhaar_front_path
  else coalesce(aadhaar_back_path, '')
end
where btrim(coalesce(aadhaar_path, '')) = '';

alter table public.partner_kyc
  drop column if exists aadhaar_front_path;

alter table public.partner_kyc
  drop column if exists aadhaar_back_path;
