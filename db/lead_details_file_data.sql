-- Lead document metadata (R2 keys + who uploaded). Run in Supabase SQL editor.
-- file_data example:
-- {
--   "files": { "panDoc": [{ "key": "leads/.../pan.pdf", "name": "pan.pdf", "size": 12345, "contentType": "application/pdf", "uploadedAt": "..." }] },
--   "passwords": { "aadhaarDoc": "optional" },
--   "uploadedBy": { "userId": "...", "role": "admin|agent", "email": "...", "at": "..." }
-- }

alter table public.lead_details
  add column if not exists file_data jsonb not null default '{}'::jsonb;

alter table public.lead_details
  add column if not exists uploaded_by text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'lead_details_file_data_object_check'
  ) then
    alter table public.lead_details
      add constraint lead_details_file_data_object_check
      check (jsonb_typeof(file_data) = 'object'::text);
  end if;
end $$;

create index if not exists lead_details_file_data_gin
  on public.lead_details using gin (file_data);

create index if not exists lead_details_uploaded_by_idx
  on public.lead_details using btree (uploaded_by);

comment on column public.lead_details.file_data is
  'Document metadata/links for this lead (JSON object). Binary files live in object storage.';

comment on column public.lead_details.uploaded_by is
  'User id of the admin or partner who last uploaded documents / submitted the panel apply form.';
