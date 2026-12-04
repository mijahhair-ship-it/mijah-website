-- Secure content editor for static MÎJAH pages.
create table if not exists public.cms_admin_emails (
  email text primary key check (email = lower(email))
);

insert into public.cms_admin_emails (email)
values ('mijahhair@gmail.com')
on conflict (email) do nothing;

alter table public.cms_admin_emails enable row level security;
revoke all on public.cms_admin_emails from anon, authenticated;

create or replace function public.cms_is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.cms_admin_emails
    where email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.cms_is_admin() from public;
grant execute on function public.cms_is_admin() to anon, authenticated;

create table if not exists public.site_content_drafts (
  page_slug text primary key check (page_slug ~ '^(/[a-z0-9-]*)?$'),
  content jsonb not null default '{}'::jsonb check (jsonb_typeof(content) = 'object'),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create table if not exists public.site_content_published (
  page_slug text primary key check (page_slug ~ '^(/[a-z0-9-]*)?$'),
  content jsonb not null default '{}'::jsonb check (jsonb_typeof(content) = 'object'),
  published_at timestamptz not null default now(),
  published_by uuid references auth.users(id)
);

alter table public.site_content_drafts enable row level security;
alter table public.site_content_published enable row level security;

drop policy if exists "CMS admins manage drafts" on public.site_content_drafts;
create policy "CMS admins manage drafts"
on public.site_content_drafts for all to authenticated
using ((select public.cms_is_admin()))
with check ((select public.cms_is_admin()));

drop policy if exists "Public can read published site content" on public.site_content_published;
create policy "Public can read published site content"
on public.site_content_published for select to anon, authenticated
using (true);

drop policy if exists "CMS admins publish site content" on public.site_content_published;
create policy "CMS admins publish site content"
on public.site_content_published for all to authenticated
using ((select public.cms_is_admin()))
with check ((select public.cms_is_admin()));

grant select on public.site_content_published to anon, authenticated;
grant select, insert, update, delete on public.site_content_drafts to authenticated;
grant insert, update, delete on public.site_content_published to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 10485760, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "CMS admins list site media" on storage.objects;
create policy "CMS admins list site media"
on storage.objects for select to authenticated
using (bucket_id = 'site-media' and (select public.cms_is_admin()));

drop policy if exists "CMS admins upload site media" on storage.objects;
create policy "CMS admins upload site media"
on storage.objects for insert to authenticated
with check (bucket_id = 'site-media' and (select public.cms_is_admin()));

drop policy if exists "CMS admins update site media" on storage.objects;
create policy "CMS admins update site media"
on storage.objects for update to authenticated
using (bucket_id = 'site-media' and (select public.cms_is_admin()))
with check (bucket_id = 'site-media' and (select public.cms_is_admin()));

drop policy if exists "CMS admins delete site media" on storage.objects;
create policy "CMS admins delete site media"
on storage.objects for delete to authenticated
using (bucket_id = 'site-media' and (select public.cms_is_admin()));
