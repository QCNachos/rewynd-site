-- Site forms for rewynd.tech. Insert-only functions; no anon table access.

create table if not exists public.site_waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  role text not null,
  company text,
  notes text,
  source text,
  ip_address text
);

create unique index if not exists site_waitlist_signups_email_key
  on public.site_waitlist_signups (email);

create index if not exists site_waitlist_signups_ip_created_idx
  on public.site_waitlist_signups (ip_address, created_at desc);

create table if not exists public.site_contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  category text not null,
  message text not null,
  source text,
  ip_address text
);

create index if not exists site_contact_inquiries_ip_created_idx
  on public.site_contact_inquiries (ip_address, created_at desc);

alter table public.site_waitlist_signups enable row level security;
alter table public.site_contact_inquiries enable row level security;

revoke all on table public.site_waitlist_signups from public, anon, authenticated;
revoke all on table public.site_contact_inquiries from public, anon, authenticated;

create or replace function public.check_rate_limit(
  p_table text,
  p_ip text,
  p_max integer default 5,
  p_window interval default interval '1 hour'
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  recent_count integer;
begin
  if p_table = 'site_waitlist_signups' then
    select count(*) into recent_count
    from public.site_waitlist_signups
    where ip_address = p_ip
      and created_at > now() - p_window;
  elsif p_table = 'site_contact_inquiries' then
    select count(*) into recent_count
    from public.site_contact_inquiries
    where ip_address = p_ip
      and created_at > now() - p_window;
  else
    raise exception 'unsupported rate-limit table';
  end if;

  return recent_count < p_max;
end;
$$;

create or replace function public.submit_site_waitlist(
  p_name text,
  p_email text,
  p_role text,
  p_company text,
  p_notes text,
  p_source text,
  p_ip text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.check_rate_limit('site_waitlist_signups', p_ip, 5, interval '1 hour') then
    return jsonb_build_object('ok', false, 'code', 'rate_limited');
  end if;

  if exists (
    select 1 from public.site_waitlist_signups where email = lower(p_email)
  ) then
    return jsonb_build_object('ok', false, 'code', 'duplicate');
  end if;

  insert into public.site_waitlist_signups (
    name, email, role, company, notes, source, ip_address
  ) values (
    p_name, lower(p_email), p_role, nullif(p_company, ''), nullif(p_notes, ''), p_source, p_ip
  );

  return jsonb_build_object('ok', true);
exception
  when unique_violation then
    return jsonb_build_object('ok', false, 'code', 'duplicate');
end;
$$;

create or replace function public.submit_site_contact(
  p_name text,
  p_email text,
  p_category text,
  p_message text,
  p_source text,
  p_ip text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.check_rate_limit('site_contact_inquiries', p_ip, 5, interval '1 hour') then
    return jsonb_build_object('ok', false, 'code', 'rate_limited');
  end if;

  insert into public.site_contact_inquiries (
    name, email, category, message, source, ip_address
  ) values (
    p_name, lower(p_email), p_category, p_message, p_source, p_ip
  );

  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.check_rate_limit(text, text, integer, interval) from public, anon, authenticated;
revoke all on function public.submit_site_waitlist(text, text, text, text, text, text, text) from public, anon, authenticated;
revoke all on function public.submit_site_contact(text, text, text, text, text, text) from public, anon, authenticated;

-- Current production routes still call check_rate_limit until the new site deploy.
grant execute on function public.check_rate_limit(text, text, integer, interval) to service_role;
grant execute on function public.submit_site_waitlist(text, text, text, text, text, text, text) to service_role;
grant execute on function public.submit_site_contact(text, text, text, text, text, text) to service_role;
