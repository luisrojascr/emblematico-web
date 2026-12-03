-- Guest journey: stays, guest requests and the private door code.
--
--   * stays: one row per booking, managed by the business members from the panel
--     (Estancias). The guest's personal link is /negocio/{slug}/e/{token}. The panel
--     generates the token, so the host can copy or share the link in the same click that
--     creates the stay. Only members can read it: the host copies the link again later.
--   * property_access: the door code, one per property. It never goes in the guide
--     content, which is public. A stay may carry its own code, which wins.
--   * stay_requests: early check-in, late check-out and help requests the guest sends
--     from the personal guide. Written only through create_stay_request() (service_role,
--     hashed IP for rate limiting); members approve or decline them.
--   * get_stay_guide(token): the ONLY way a guest reads a stay. The door code comes back
--     only from the check-in day until a few hours after check-out, and nothing comes
--     back once the link expired.
--   * purge_expired_stays(): deletes stays some days after check-out (requests cascade).
--     pg_cron runs it daily where it is available.
--
-- Plans: creating or editing stays needs a paid plan on the guide's owner
-- (stays_enabled). After a downgrade to Free, links already sent keep working until they
-- expire, and members can still delete stays.
--
-- Constants that must match src/lib/stays (checked by stays-sql-sync.test.ts):
--   stay_link_days() = LINK_DAYS_AFTER_CHECKOUT, stay_retention_days() = RETENTION_DAYS,
--   the 6 hours of check-out grace = CHECKOUT_GRACE_MINUTES, 91 days = MAX_NIGHTS + 1,
--   the token alphabet and length = STAY_TOKEN_ALPHABET / STAY_TOKEN_LENGTH.

-- ---------------------------------------------------------------------------
-- Constants
-- ---------------------------------------------------------------------------
-- Days after check-out during which the personal link still opens (thanks + review).
create function public.stay_link_days()
returns integer
language sql
immutable
set search_path = ''
as $$ select 7 $$;

-- Days after check-out after which the stay and its requests are deleted.
create function public.stay_retention_days()
returns integer
language sql
immutable
set search_path = ''
as $$ select 30 $$;

-- ---------------------------------------------------------------------------
-- stays
-- ---------------------------------------------------------------------------
create table public.stays (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  -- 20 characters from "abcdefghijkmnpqrstuvwxyz23456789" (no l, o, 0, 1): 100 bits.
  token text not null unique check (token ~ '^[a-km-np-z2-9]{20}$'),
  guest_name text not null check (char_length(guest_name) between 1 and 80),
  check_in_at timestamptz not null,
  check_out_at timestamptz not null,
  guests smallint not null default 2 check (guests between 1 and 30),
  language text not null check (language in ('es', 'en')),
  occasion text not null default 'other' check (occasion in (
    'birthday', 'couple', 'family', 'anniversary', 'honeymoon', 'friends', 'work', 'other'
  )),
  occasion_note text not null default '' check (char_length(occasion_note) <= 300),
  -- Optional guest contact, for replies to their requests. Empty when unknown.
  guest_email text not null default '' check (char_length(guest_email) <= 200),
  guest_phone text not null default '' check (guest_phone = '' or guest_phone ~ '^[0-9]{10,15}$'),
  -- IANA zone of the property; stages and the door code window are computed in it.
  timezone text not null default 'America/Costa_Rica' check (char_length(timezone) between 1 and 64),
  -- Overrides property_access.door_code for this stay only.
  door_code text check (door_code is null or char_length(door_code) between 1 and 40),
  -- When the host last copied or shared the link; null while it is still to send.
  link_shared_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Up to 90 nights; the extra day covers check-out times later than check-in times.
  constraint stays_dates check (
    check_out_at > check_in_at and check_out_at <= check_in_at + interval '91 days'
  )
);

create index stays_business_checkout_idx on public.stays (business_id, check_out_at);
create index stays_checkout_idx on public.stays (check_out_at);

-- Clients cannot move a stay to another business, change its link or its authorship.
-- The time zone is validated here because a check constraint cannot look it up.
create function public.stays_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.guest_name := btrim(new.guest_name);
  new.occasion_note := btrim(new.occasion_note);
  new.guest_email := btrim(new.guest_email);
  new.door_code := nullif(btrim(coalesce(new.door_code, '')), '');

  begin
    perform now() at time zone new.timezone;
  exception when others then
    raise exception 'invalid time zone %', new.timezone using errcode = '22023';
  end;

  if new.link_shared_at > now() then
    new.link_shared_at := now();
  end if;

  if current_user in ('authenticated', 'anon') and not public.is_admin() then
    if tg_op = 'INSERT' then
      new.created_by := (select auth.uid());
      new.created_at := now();
    elsif new.id is distinct from old.id
       or new.business_id is distinct from old.business_id
       or new.token is distinct from old.token
       or new.created_by is distinct from old.created_by
       or new.created_at is distinct from old.created_at then
      raise exception 'protected field: the stay link and owner cannot change'
        using errcode = '42501';
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

create trigger stays_guard_trg
  before insert or update on public.stays
  for each row execute function public.stays_guard();

-- Whether the members of a business may create and edit stays right now: an active,
-- not paused hospitality guide whose owner is on a paid plan.
create function public.stays_enabled(p_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.business_is_active(p_business_id)
     and exists (
       select 1 from public.pages
       where business_id = p_business_id and template_key = 'hospitality'
     )
     and public.effective_plan(public.business_owner(p_business_id)) <> 'free';
$$;

alter table public.stays enable row level security;
revoke all on public.stays from anon, authenticated;
grant select, insert, update, delete on public.stays to authenticated;
grant all on public.stays to service_role;

create policy stays_select on public.stays
  for select to authenticated
  using (public.is_admin() or public.is_member(business_id));

create policy stays_member_insert on public.stays
  for insert to authenticated
  with check (public.is_member(business_id) and public.stays_enabled(business_id));

create policy stays_member_update on public.stays
  for update to authenticated
  using (public.is_member(business_id) and public.stays_enabled(business_id))
  with check (public.is_member(business_id) and public.stays_enabled(business_id));

-- Deleting guest data is always allowed to members, whatever the plan.
create policy stays_member_delete on public.stays
  for delete to authenticated
  using (public.is_member(business_id));

create policy stays_admin_write on public.stays
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- property_access (the door code)
-- ---------------------------------------------------------------------------
create table public.property_access (
  business_id uuid primary key references public.businesses (id) on delete cascade,
  door_code text not null check (char_length(door_code) between 1 and 40),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

create function public.property_access_stamp()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.door_code := btrim(new.door_code);
  new.updated_at := now();
  new.updated_by := coalesce((select auth.uid()), new.updated_by);
  if tg_op = 'UPDATE' and new.business_id is distinct from old.business_id
     and current_user in ('authenticated', 'anon') and not public.is_admin() then
    raise exception 'protected field: business_id' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger property_access_stamp_trg
  before insert or update on public.property_access
  for each row execute function public.property_access_stamp();

alter table public.property_access enable row level security;
revoke all on public.property_access from anon, authenticated;
grant select, insert, update, delete on public.property_access to authenticated;
grant all on public.property_access to service_role;

create policy property_access_select on public.property_access
  for select to authenticated
  using (public.is_admin() or public.is_member(business_id));

create policy property_access_member_insert on public.property_access
  for insert to authenticated
  with check (public.is_member(business_id) and public.business_is_active(business_id));

create policy property_access_member_update on public.property_access
  for update to authenticated
  using (public.is_member(business_id) and public.business_is_active(business_id))
  with check (public.is_member(business_id) and public.business_is_active(business_id));

create policy property_access_member_delete on public.property_access
  for delete to authenticated
  using (public.is_member(business_id));

create policy property_access_admin_write on public.property_access
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- stay_requests
-- ---------------------------------------------------------------------------
create table public.stay_requests (
  id uuid primary key default gen_random_uuid(),
  stay_id uuid not null references public.stays (id) on delete cascade,
  -- Copied from the stay, so policies and the panel do not need a join.
  business_id uuid not null references public.businesses (id) on delete cascade,
  kind text not null check (kind in ('early', 'late', 'clean', 'broken', 'towels', 'other')),
  -- Local "HH:MM" the guest picked, only for early check-in and late check-out.
  requested_time text check (requested_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  note text not null default '' check (char_length(note) <= 500),
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  ip_hash text not null check (ip_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_by uuid references auth.users (id) on delete set null,
  constraint stay_requests_time_kind check (
    (kind in ('early', 'late')) = (requested_time is not null)
  )
);

create index stay_requests_stay_idx on public.stay_requests (stay_id, created_at);
create index stay_requests_business_idx on public.stay_requests (business_id, created_at desc);
create index stay_requests_ip_idx on public.stay_requests (ip_hash, created_at);
-- At most one open early check-in and one open late check-out per stay.
create unique index stay_requests_open_time_idx on public.stay_requests (stay_id, kind)
  where kind in ('early', 'late') and status in ('pending', 'approved');

-- Members only answer a request: approve or decline it. The decision is stamped here.
create function public.stay_requests_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('authenticated', 'anon') and not public.is_admin() then
    if new.id is distinct from old.id
       or new.stay_id is distinct from old.stay_id
       or new.business_id is distinct from old.business_id
       or new.kind is distinct from old.kind
       or new.requested_time is distinct from old.requested_time
       or new.note is distinct from old.note
       or new.ip_hash is distinct from old.ip_hash
       or new.created_at is distinct from old.created_at then
      raise exception 'protected field: only the answer to a request can change'
        using errcode = '42501';
    end if;
    if new.status = 'pending' and old.status <> 'pending' then
      raise exception 'an answered request cannot go back to pending' using errcode = '22023';
    end if;
  end if;

  if new.status is distinct from old.status then
    new.decided_at := case when new.status = 'pending' then null else now() end;
    new.decided_by := case when new.status = 'pending' then null else (select auth.uid()) end;
  end if;
  return new;
end;
$$;

create trigger stay_requests_guard_trg
  before update on public.stay_requests
  for each row execute function public.stay_requests_guard();

alter table public.stay_requests enable row level security;
revoke all on public.stay_requests from anon, authenticated;
grant select, update on public.stay_requests to authenticated;
grant all on public.stay_requests to service_role;

create policy stay_requests_select on public.stay_requests
  for select to authenticated
  using (public.is_admin() or public.is_member(business_id));

create policy stay_requests_member_update on public.stay_requests
  for update to authenticated
  using (public.is_member(business_id) and public.business_is_active(business_id))
  with check (public.is_member(business_id) and public.business_is_active(business_id));

create policy stay_requests_admin_update on public.stay_requests
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Door code window: from the check-in day (property's calendar) until 6 hours after
-- check-out, or the end of the check-out day if that comes first. Same rule as
-- computeStage() + doorCodeVisible() in src/lib/stays/stage.ts.
-- ---------------------------------------------------------------------------
create function public.stay_door_open(
  p_check_in_at timestamptz,
  p_check_out_at timestamptz,
  p_timezone text,
  p_now timestamptz
)
returns boolean
language sql
stable
set search_path = ''
as $$
  select (p_now at time zone p_timezone)::date >= (p_check_in_at at time zone p_timezone)::date
     and p_now < least(
       p_check_out_at + interval '6 hours',
       (((p_check_out_at at time zone p_timezone)::date + 1)::timestamp) at time zone p_timezone
     );
$$;

-- ---------------------------------------------------------------------------
-- get_stay_guide(token): what the guest's personal guide shows (anon allowed).
-- Returns null when the token is unknown, the link expired or the guide is not public.
-- The host's private note and the guest's contact details are never part of it.
-- ---------------------------------------------------------------------------
create function public.get_stay_guide(p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v record;
  v_code text;
begin
  if p_token is null or p_token !~ '^[a-km-np-z2-9]{20}$' then
    return null;
  end if;

  select s.id, s.business_id, b.slug, s.guest_name, s.check_in_at, s.check_out_at,
         s.guests, s.language, s.occasion, s.timezone, s.door_code as stay_code
  into v
  from public.stays s
  join public.businesses b on b.id = s.business_id
  join public.pages p on p.business_id = b.id
  where s.token = p_token
    and b.status = 'active'
    and p.status = 'published'
    and p.published_content is not null;

  if not found
     or now() > v.check_out_at + make_interval(days => public.stay_link_days())
     or public.business_is_paused_by_plan(v.business_id) then
    return null;
  end if;

  if public.stay_door_open(v.check_in_at, v.check_out_at, v.timezone, now()) then
    v_code := coalesce(
      v.stay_code,
      (select a.door_code from public.property_access a where a.business_id = v.business_id)
    );
  end if;

  return jsonb_build_object(
    'stay_id', v.id,
    'business_id', v.business_id,
    'slug', v.slug,
    'guest_name', v.guest_name,
    'check_in_at', v.check_in_at,
    'check_out_at', v.check_out_at,
    'guests', v.guests,
    'language', v.language,
    'occasion', v.occasion,
    'timezone', v.timezone,
    'door_code', v_code,
    'requests', coalesce((
      select jsonb_agg(jsonb_build_object(
        'kind', r.kind,
        'time', r.requested_time,
        'status', r.status,
        'created_at', r.created_at
      ) order by r.created_at)
      from public.stay_requests r
      where r.stay_id = v.id
    ), '[]'::jsonb)
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- create_stay_request(): TRUSTED SERVER ONLY (service_role). The site computes the
-- rate-limit identity from the real client IP and a secret salt, as for quotes.
-- Early check-in and late check-out must be offered by the published guide, and the
-- time must fall before check-in or after check-out. A second early or late request
-- while one is pending or approved returns the existing one (duplicate = true).
-- Limits: 10 per stay per hour, 20 per IP per hour, 500 per hour in total.
-- Calls run one at a time (transaction advisory lock), so concurrent requests cannot
-- both pass the duplicate check or the limits before either inserts.
-- ---------------------------------------------------------------------------
create function public.create_stay_request(
  p_token text,
  p_kind text,
  p_time text,
  p_note text,
  p_ip_hash text
)
returns table (request_id uuid, stay_id uuid, business_id uuid, duplicate boolean)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v record;
  v_note text := left(btrim(coalesce(p_note, '')), 500);
  v_time text := nullif(btrim(coalesce(p_time, '')), '');
  v_policy text;
  v_existing uuid;
  v_id uuid;
begin
  if p_ip_hash is null or p_ip_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'invalid rate-limit identity' using errcode = '22023';
  end if;
  if p_kind is null or p_kind not in ('early', 'late', 'clean', 'broken', 'towels', 'other') then
    raise exception 'invalid request kind' using errcode = '22023';
  end if;
  if p_kind in ('early', 'late') then
    if v_time is null or v_time !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then
      raise exception 'invalid time' using errcode = '22023';
    end if;
  else
    v_time := null;
  end if;

  select s.id, s.business_id, s.check_in_at, s.check_out_at, s.timezone,
         p.published_content as content
  into v
  from public.stays s
  join public.businesses b on b.id = s.business_id
  join public.pages p on p.business_id = b.id
  where s.token = p_token
    and b.status = 'active'
    and p.status = 'published'
    and p.published_content is not null;

  if not found or public.business_is_paused_by_plan(v.business_id) then
    raise exception 'stay not found' using errcode = 'P0002';
  end if;
  -- Nothing to ask for once the stay is over.
  if now() >= v.check_out_at + interval '6 hours' then
    raise exception 'stay is over' using errcode = '22023';
  end if;

  if p_kind in ('early', 'late') then
    v_policy := v.content -> 'journey'
      -> (case when p_kind = 'early' then 'early_check_in' else 'late_check_out' end)
      ->> 'mode';
    if v_policy is null or v_policy not in ('free', 'paid') then
      raise exception 'request not offered' using errcode = '22023';
    end if;
    if p_kind = 'early'
       and v_time >= to_char(v.check_in_at at time zone v.timezone, 'HH24:MI') then
      raise exception 'early check-in must be before the check-in time' using errcode = '22023';
    end if;
    if p_kind = 'late'
       and v_time <= to_char(v.check_out_at at time zone v.timezone, 'HH24:MI') then
      raise exception 'late check-out must be after the check-out time' using errcode = '22023';
    end if;
  end if;

  -- One request at a time, site-wide, until this transaction ends: the duplicate check,
  -- the three limits and the insert below then see every request committed before.
  -- Requests are few (500 an hour at most), so the wait is negligible.
  perform pg_advisory_xact_lock(hashtextextended('public.create_stay_request', 0));

  if p_kind in ('early', 'late') then
    select r.id into v_existing
    from public.stay_requests r
    where r.stay_id = v.id and r.kind = p_kind and r.status in ('pending', 'approved')
    limit 1;
    if v_existing is not null then
      return query select v_existing, v.id, v.business_id, true;
      return;
    end if;
  end if;

  if (
    select count(*) from public.stay_requests r
    where r.stay_id = v.id and r.created_at > now() - interval '1 hour'
  ) >= 10 then
    raise exception 'rate limit exceeded' using errcode = 'P0001';
  end if;
  if (
    select count(*) from public.stay_requests r
    where r.ip_hash = p_ip_hash and r.created_at > now() - interval '1 hour'
  ) >= 20 then
    raise exception 'rate limit exceeded' using errcode = 'P0001';
  end if;
  if (
    select count(*) from public.stay_requests r
    where r.created_at > now() - interval '1 hour'
  ) >= 500 then
    raise exception 'rate limit exceeded' using errcode = 'P0001';
  end if;

  insert into public.stay_requests (stay_id, business_id, kind, requested_time, note, ip_hash)
  values (v.id, v.business_id, p_kind, v_time, v_note, p_ip_hash)
  returning id into v_id;

  return query select v_id, v.id, v.business_id, false;
end;
$$;

-- ---------------------------------------------------------------------------
-- purge_expired_stays(): deletes stays past the retention period. Returns how many.
-- ---------------------------------------------------------------------------
create function public.purge_expired_stays()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  delete from public.stays
  where check_out_at < now() - make_interval(days => public.stay_retention_days());
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- ---------------------------------------------------------------------------
-- Execution grants. Functions default to PUBLIC execute; lock them down.
-- ---------------------------------------------------------------------------
revoke execute on function
  public.stay_link_days(),
  public.stay_retention_days(),
  public.stays_guard(),
  public.stays_enabled(uuid),
  public.property_access_stamp(),
  public.stay_requests_guard(),
  public.stay_door_open(timestamptz, timestamptz, text, timestamptz),
  public.get_stay_guide(text),
  public.create_stay_request(text, text, text, text, text),
  public.purge_expired_stays()
from public, anon, authenticated;

-- Policies call stays_enabled() as the signed-in user; the panel can call it too.
grant execute on function public.stays_enabled(uuid) to authenticated;
grant execute on function public.get_stay_guide(text) to anon, authenticated;

grant execute on function
  public.stay_link_days(),
  public.stay_retention_days(),
  public.stays_enabled(uuid),
  public.stay_door_open(timestamptz, timestamptz, text, timestamptz),
  public.get_stay_guide(text),
  public.create_stay_request(text, text, text, text, text),
  public.purge_expired_stays()
to service_role;

-- ---------------------------------------------------------------------------
-- Daily purge: 12:30 UTC (6:30 in Costa Rica). Plain SQL, so it only needs pg_cron.
-- Skipped where pg_cron is not available (some local setups).
-- ---------------------------------------------------------------------------
do $do$
begin
  if not exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    raise notice 'pg_cron not available: daily stay purge not scheduled';
    return;
  end if;

  create extension if not exists pg_cron with schema pg_catalog;

  if exists (select 1 from cron.job where jobname = 'stays-purge-daily') then
    perform cron.unschedule('stays-purge-daily');
  end if;

  perform cron.schedule(
    'stays-purge-daily',
    '30 12 * * *',
    'select public.purge_expired_stays()'
  );
end;
$do$;
