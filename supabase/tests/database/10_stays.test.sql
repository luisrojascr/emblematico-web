begin;
create extension if not exists pgtap with schema extensions;
select plan(74);

-- Fixtures -------------------------------------------------------------------
-- s1: self-signup (Essential trial), owner of Casa Uno (early check-in offered for free)
-- s2: invited account (Free), owner of Casa Dos
-- s3: self-signup, member of nothing
insert into auth.users (id, instance_id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, email_confirmed_at, invited_at)
values
  ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'stays-one@test.dev', '{}', '{}', now(), now(), now(), null),
  ('00000000-0000-0000-0000-0000000000e2', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'stays-two@test.dev', '{}', '{}', now(), now(), now(), now()),
  ('00000000-0000-0000-0000-0000000000e3', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'stays-three@test.dev', '{}', '{}', now(), now(), now(), null);

insert into public.businesses (id, name, slug) values
  ('81111111-1111-1111-1111-111111111111', 'Casa Uno', 'stays-casa-uno'),
  ('82222222-2222-2222-2222-222222222222', 'Casa Dos', 'stays-casa-dos');
insert into public.business_members (business_id, user_id) values
  ('81111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-0000000000e1'),
  ('82222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-0000000000e2');
insert into public.pages (business_id, template_key, draft_content, published_content, status, published_at)
select id, 'hospitality', c, c, 'published', now()
from public.businesses,
  (select '{"journey":{"early_check_in":{"mode":"free","price":0},"late_check_out":{"mode":"off","price":0}}}'::jsonb as c) x
where id in ('81111111-1111-1111-1111-111111111111', '82222222-2222-2222-2222-222222222222');

create function pg_temp.act_as(p_uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims',
    json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  set local role authenticated;
end $$;

create function pg_temp.act_as_anon() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  set local role anon;
end $$;

-- An instant on the property's calendar: today + p_days at p_time, Costa Rica time.
create function pg_temp.local_at(p_days integer, p_time time) returns timestamptz language sql as $$
  select ((now() at time zone 'America/Costa_Rica')::date + p_days + p_time) at time zone 'America/Costa_Rica'
$$;

-- Creating stays ----------------------------------------------------------------------
select pg_temp.act_as('00000000-0000-0000-0000-0000000000e1');
select lives_ok($$
  insert into public.stays (business_id, token, guest_name, check_in_at, check_out_at, language, occasion)
  values ('81111111-1111-1111-1111-111111111111', 'aaaaaaaaaaaaaaaaaaa2', '  Ana María  ',
          pg_temp.local_at(0, '15:00'), pg_temp.local_at(3, '11:00'), 'es', 'birthday')
$$, 'a member on a paid plan creates a stay');
insert into public.stays (business_id, token, guest_name, check_in_at, check_out_at, language)
values ('81111111-1111-1111-1111-111111111111', 'aaaaaaaaaaaaaaaaaaa3', 'James',
        pg_temp.local_at(1, '15:00'), pg_temp.local_at(4, '11:00'), 'en');
insert into public.stays (business_id, token, guest_name, check_in_at, check_out_at, language, door_code)
values ('81111111-1111-1111-1111-111111111111', 'aaaaaaaaaaaaaaaaaaa7', 'Camille',
        pg_temp.local_at(0, '15:00'), pg_temp.local_at(2, '11:00'), 'en', ' 7777 ');
select throws_ok($$
  insert into public.stays (business_id, token, guest_name, check_in_at, check_out_at, language)
  values ('81111111-1111-1111-1111-111111111111', 'BAD-TOKEN', 'X', now(), now() + interval '1 day', 'es')
$$, '23514', null, 'a malformed token is rejected');
select throws_ok($$
  insert into public.stays (business_id, token, guest_name, check_in_at, check_out_at, language, timezone)
  values ('81111111-1111-1111-1111-111111111111', 'aaaaaaaaaaaaaaaaaab2', 'X', now(), now() + interval '1 day', 'es', 'Mars/Olympus')
$$, '22023', null, 'an unknown time zone is rejected');
select throws_ok($$
  insert into public.stays (business_id, token, guest_name, check_in_at, check_out_at, language)
  values ('81111111-1111-1111-1111-111111111111', 'aaaaaaaaaaaaaaaaaab3', 'X', now(), now() - interval '1 day', 'es')
$$, '23514', null, 'check-out must come after check-in');
select throws_ok($$
  insert into public.stays (business_id, token, guest_name, check_in_at, check_out_at, language)
  values ('81111111-1111-1111-1111-111111111111', 'aaaaaaaaaaaaaaaaaab4', 'X', now(), now() + interval '92 days', 'es')
$$, '23514', null, 'a stay cannot pass 90 nights');
select throws_ok($$
  insert into public.stays (business_id, token, guest_name, check_in_at, check_out_at, language)
  values ('81111111-1111-1111-1111-111111111111', 'aaaaaaaaaaaaaaaaaab5', 'X', now(), now() + interval '1 day', 'fr')
$$, '23514', null, 'only Spanish and English guides');
select throws_ok($$
  insert into public.stays (business_id, token, guest_name, check_in_at, check_out_at, language)
  values ('81111111-1111-1111-1111-111111111111', 'aaaaaaaaaaaaaaaaaaa3', 'X', now(), now() + interval '1 day', 'es')
$$, '23505', null, 'tokens are unique');
reset role;

select is((select guest_name from public.stays where token = 'aaaaaaaaaaaaaaaaaaa2'), 'Ana María', 'the guest name is trimmed');
select is((select created_by from public.stays where token = 'aaaaaaaaaaaaaaaaaaa2'), '00000000-0000-0000-0000-0000000000e1'::uuid, 'the creator is recorded');
select is((select door_code from public.stays where token = 'aaaaaaaaaaaaaaaaaaa7'), '7777', 'a stay door code is trimmed');

-- Editing stays ---------------------------------------------------------------------------
select pg_temp.act_as('00000000-0000-0000-0000-0000000000e1');
update public.stays set guest_name = 'Ana María Solís', link_shared_at = now() + interval '1 day'
where token = 'aaaaaaaaaaaaaaaaaaa2';
select throws_ok($$ update public.stays set token = 'aaaaaaaaaaaaaaaaaaa9' where token = 'aaaaaaaaaaaaaaaaaaa2' $$,
  '42501', null, 'the link token cannot change');
select throws_ok($$ update public.stays set business_id = '82222222-2222-2222-2222-222222222222' where token = 'aaaaaaaaaaaaaaaaaaa2' $$,
  '42501', null, 'a stay cannot move to another business');
reset role;
select is((select guest_name from public.stays where token = 'aaaaaaaaaaaaaaaaaaa2'), 'Ana María Solís', 'a member edits a stay');
select ok((select link_shared_at <= now() from public.stays where token = 'aaaaaaaaaaaaaaaaaaa2'), 'a shared time in the future is clamped to now');

-- Who sees and writes what ----------------------------------------------------------------
select pg_temp.act_as('00000000-0000-0000-0000-0000000000e3');
select is((select count(*)::integer from public.stays), 0, 'a non-member sees no stays');
select throws_like($$
  insert into public.stays (business_id, token, guest_name, check_in_at, check_out_at, language)
  values ('81111111-1111-1111-1111-111111111111', 'aaaaaaaaaaaaaaaaaab5', 'X', now(), now() + interval '1 day', 'es')
$$, '%row-level security%', 'a non-member cannot create stays');
reset role;

select pg_temp.act_as('00000000-0000-0000-0000-0000000000e2');
select throws_like($$
  insert into public.stays (business_id, token, guest_name, check_in_at, check_out_at, language)
  values ('82222222-2222-2222-2222-222222222222', 'aaaaaaaaaaaaaaaaaab6', 'X', now(), now() + interval '1 day', 'es')
$$, '%row-level security%', 'a guide on the Free plan cannot create stays');
reset role;

select pg_temp.act_as_anon();
select throws_ok($$ select count(*) from public.stays $$, '42501', null, 'anonymous visitors cannot read stays');
select throws_ok($$ select count(*) from public.property_access $$, '42501', null, 'anonymous visitors cannot read door codes');
select throws_ok($$ select count(*) from public.stay_requests $$, '42501', null, 'anonymous visitors cannot read requests');
reset role;

-- Door code ---------------------------------------------------------------------------------
select pg_temp.act_as('00000000-0000-0000-0000-0000000000e1');
select lives_ok($$ insert into public.property_access (business_id, door_code) values ('81111111-1111-1111-1111-111111111111', ' 4821# ') $$,
  'a member saves the door code');
reset role;
select pg_temp.act_as('00000000-0000-0000-0000-0000000000e3');
select is((select count(*)::integer from public.property_access), 0, 'a non-member cannot read door codes');
reset role;

-- The guest's guide -----------------------------------------------------------------------
select pg_temp.act_as_anon();
select is(public.get_stay_guide('aaaaaaaaaaaaaaaaaaa2') ->> 'door_code', '4821#', 'the door code shows on the check-in day');
select is(public.get_stay_guide('aaaaaaaaaaaaaaaaaaa2') ->> 'guest_name', 'Ana María Solís', 'the guide greets the guest by name');
select is(public.get_stay_guide('aaaaaaaaaaaaaaaaaaa2') ->> 'slug', 'stays-casa-uno', 'the guide says which property it belongs to');
select ok(public.get_stay_guide('aaaaaaaaaaaaaaaaaaa2') ->> 'guest_email' is null, 'the guest contact is not part of the guide');
select ok(not (public.get_stay_guide('aaaaaaaaaaaaaaaaaaa2') ? 'occasion_note'), 'the host''s private note is not part of the guide');
select ok(public.get_stay_guide('aaaaaaaaaaaaaaaaaaa3') is not null, 'an upcoming stay opens');
select ok(public.get_stay_guide('aaaaaaaaaaaaaaaaaaa3') ->> 'door_code' is null, 'the door code is hidden before the check-in day');
select is(public.get_stay_guide('aaaaaaaaaaaaaaaaaaa7') ->> 'door_code', '7777', 'a stay code wins over the property code');
select ok(public.get_stay_guide('BAD') is null, 'a malformed token returns nothing');
select ok(public.get_stay_guide('aaaaaaaaaaaaaaaaaaaa') is null, 'an unknown token returns nothing');
reset role;

-- Past stays (written directly: they are fixtures, not something a host creates).
insert into public.stays (business_id, token, guest_name, check_in_at, check_out_at, language)
values
  ('81111111-1111-1111-1111-111111111111', 'aaaaaaaaaaaaaaaaaaa4', 'Tom', pg_temp.local_at(-3, '15:00'), pg_temp.local_at(-1, '11:00'), 'en'),
  ('81111111-1111-1111-1111-111111111111', 'aaaaaaaaaaaaaaaaaaa5', 'Lucía', pg_temp.local_at(-12, '15:00'), pg_temp.local_at(-8, '11:00'), 'es'),
  ('81111111-1111-1111-1111-111111111111', 'aaaaaaaaaaaaaaaaaaa6', 'Old', pg_temp.local_at(-40, '15:00'), pg_temp.local_at(-31, '11:00'), 'es');

select pg_temp.act_as_anon();
select ok(public.get_stay_guide('aaaaaaaaaaaaaaaaaaa4') is not null, 'a finished stay still opens for a few days');
select ok(public.get_stay_guide('aaaaaaaaaaaaaaaaaaa4') ->> 'door_code' is null, 'the door code is hidden after the stay');
select ok(public.get_stay_guide('aaaaaaaaaaaaaaaaaaa5') is null, 'the link expires 7 days after check-out');
reset role;

update public.pages set status = 'unpublished' where business_id = '81111111-1111-1111-1111-111111111111';
select ok(public.get_stay_guide('aaaaaaaaaaaaaaaaaaa2') is null, 'an unpublished guide hides its stays');
update public.pages set status = 'published' where business_id = '81111111-1111-1111-1111-111111111111';

-- Door window edges (checked on the function itself).
select ok(public.stay_door_open(pg_temp.local_at(-2, '15:00'), pg_temp.local_at(0, '11:00'), 'America/Costa_Rica', pg_temp.local_at(0, '16:59')),
  'the code still shows 6 hours after check-out');
select ok(not public.stay_door_open(pg_temp.local_at(-2, '15:00'), pg_temp.local_at(0, '11:00'), 'America/Costa_Rica', pg_temp.local_at(0, '17:00')),
  'the code hides once those 6 hours pass');
select ok(public.stay_door_open(pg_temp.local_at(-2, '15:00'), pg_temp.local_at(0, '20:00'), 'America/Costa_Rica', pg_temp.local_at(0, '23:59')),
  'a late check-out keeps the code until the end of that day');
select ok(not public.stay_door_open(pg_temp.local_at(-2, '15:00'), pg_temp.local_at(0, '20:00'), 'America/Costa_Rica', pg_temp.local_at(1, '00:00')),
  'but never past midnight');
select ok(public.stay_door_open(pg_temp.local_at(0, '15:00'), pg_temp.local_at(2, '11:00'), 'America/Costa_Rica', pg_temp.local_at(0, '00:01')),
  'the code shows from the start of the check-in day');

-- Guest requests ----------------------------------------------------------------------------
select pg_temp.act_as_anon();
select throws_ok($$ select * from public.create_stay_request('aaaaaaaaaaaaaaaaaaa2', 'towels', null, '', repeat('a', 64)) $$,
  '42501', null, 'anonymous visitors cannot call create_stay_request directly');
reset role;
select pg_temp.act_as('00000000-0000-0000-0000-0000000000e1');
select throws_ok($$ select * from public.create_stay_request('aaaaaaaaaaaaaaaaaaa2', 'towels', null, '', repeat('a', 64)) $$,
  '42501', null, 'signed-in users cannot call create_stay_request directly');
reset role;

select ok(not exists (select 1 from pg_locks where locktype = 'advisory' and pid = pg_backend_pid()),
  'no request lock is held before the first request');
select is((select duplicate from public.create_stay_request('aaaaaaaaaaaaaaaaaaa2', 'early', '13:00', 'Llegamos en bus', repeat('a', 64))), false,
  'the guest asks for an early check-in');
select ok(exists (select 1 from pg_locks where locktype = 'advisory' and pid = pg_backend_pid() and granted),
  'creating a request holds a lock until the transaction ends, so concurrent requests wait');
select is((select duplicate from public.create_stay_request('aaaaaaaaaaaaaaaaaaa2', 'early', '12:00', '', repeat('a', 64))), true,
  'a second early check-in request returns the first one');
select throws_ok($$
  insert into public.stay_requests (stay_id, business_id, kind, requested_time, ip_hash)
  select id, business_id, 'early', '12:00', repeat('a', 64) from public.stays where token = 'aaaaaaaaaaaaaaaaaaa2'
$$, '23505', null, 'a stay cannot hold two open early check-in requests');
select throws_ok($$ select * from public.create_stay_request('aaaaaaaaaaaaaaaaaaa2', 'late', '13:00', '', repeat('a', 64)) $$,
  '22023', 'request not offered', 'late check-out cannot be asked when the guide does not offer it');
select throws_ok($$ select * from public.create_stay_request('aaaaaaaaaaaaaaaaaaa3', 'early', '16:00', '', repeat('a', 64)) $$,
  '22023', 'early check-in must be before the check-in time', 'an early check-in must be before the check-in time');
select throws_ok($$ select * from public.create_stay_request('aaaaaaaaaaaaaaaaaaa2', 'early', '1pm', '', repeat('a', 64)) $$,
  '22023', 'invalid time', 'the time must be HH:MM');
select is((select duplicate from public.create_stay_request('aaaaaaaaaaaaaaaaaaa2', 'towels', '09:00', ' Dos más ', repeat('a', 64))), false,
  'the guest asks for towels');
select ok((select requested_time is null from public.stay_requests where kind = 'towels'),
  'help requests carry no time');
select is((select note from public.stay_requests where kind = 'towels'), 'Dos más', 'the note is trimmed');
select throws_ok($$ select * from public.create_stay_request('aaaaaaaaaaaaaaaaaaa4', 'towels', null, '', repeat('a', 64)) $$,
  '22023', 'stay is over', 'nothing can be asked once the stay is over');
select throws_ok($$ select * from public.create_stay_request('aaaaaaaaaaaaaaaaaaaa', 'towels', null, '', repeat('a', 64)) $$,
  'P0002', 'stay not found', 'an unknown token is refused');
select throws_ok($$ select * from public.create_stay_request('aaaaaaaaaaaaaaaaaaa2', 'towels', null, '', 'nope') $$,
  '22023', 'invalid rate-limit identity', 'the rate-limit identity is required');

insert into public.stay_requests (stay_id, business_id, kind, ip_hash)
select s.id, s.business_id, 'other', repeat('b', 64)
from public.stays s, generate_series(1, 20)
where s.token = 'aaaaaaaaaaaaaaaaaaa3';
select throws_ok($$ select * from public.create_stay_request('aaaaaaaaaaaaaaaaaaa7', 'towels', null, '', repeat('b', 64)) $$,
  'P0001', 'rate limit exceeded', 'one IP cannot send more than 20 requests an hour');
select throws_ok($$ select * from public.create_stay_request('aaaaaaaaaaaaaaaaaaa3', 'towels', null, '', repeat('c', 64)) $$,
  'P0001', 'rate limit exceeded', 'one stay cannot send more than 10 requests an hour');
delete from public.stay_requests where ip_hash = repeat('b', 64);

select pg_temp.act_as_anon();
select is(jsonb_array_length(public.get_stay_guide('aaaaaaaaaaaaaaaaaaa2') -> 'requests'), 2, 'the guide lists the guest''s requests');
reset role;

-- Answering requests --------------------------------------------------------------------------
select pg_temp.act_as('00000000-0000-0000-0000-0000000000e1');
update public.stay_requests set status = 'approved' where kind = 'early';
select throws_ok($$ update public.stay_requests set kind = 'late' where kind = 'early' $$,
  '42501', null, 'a member cannot rewrite the request');
select throws_ok($$ update public.stay_requests set status = 'pending' where kind = 'early' $$,
  '22023', null, 'an answered request cannot go back to pending');
reset role;
select is((select status || '/' || (decided_by = '00000000-0000-0000-0000-0000000000e1')::text || '/' || (decided_at is not null)::text
           from public.stay_requests where kind = 'early'), 'approved/true/true', 'the answer and who gave it are recorded');
select pg_temp.act_as('00000000-0000-0000-0000-0000000000e3');
select is((select count(*)::integer from public.stay_requests), 0, 'a non-member sees no requests');
update public.stay_requests set status = 'declined' where kind = 'towels';
reset role;
select is((select status from public.stay_requests where kind = 'towels'), 'pending', 'a non-member cannot answer requests');

-- Downgrade to Free --------------------------------------------------------------------------
update public.subscriptions set plan = 'free', status = 'active', trial_ends_at = null
where user_id = '00000000-0000-0000-0000-0000000000e1';
select ok(not public.stays_enabled('81111111-1111-1111-1111-111111111111'), 'stays are off once the owner is on Free');
select pg_temp.act_as('00000000-0000-0000-0000-0000000000e1');
update public.stays set guest_name = 'Changed' where token = 'aaaaaaaaaaaaaaaaaaa2';
select lives_ok($$ delete from public.stays where token = 'aaaaaaaaaaaaaaaaaaa3' $$, 'the host can still delete a stay');
reset role;
select is((select count(*)::integer from public.stays where token = 'aaaaaaaaaaaaaaaaaaa3'), 0, 'the stay is gone');
select is((select guest_name from public.stays where token = 'aaaaaaaaaaaaaaaaaaa2'), 'Ana María Solís', 'stays cannot be edited on Free');
select pg_temp.act_as_anon();
select ok(public.get_stay_guide('aaaaaaaaaaaaaaaaaaa2') is not null, 'links already sent keep working on Free');
reset role;

-- Purge ----------------------------------------------------------------------------------------
insert into public.stay_requests (stay_id, business_id, kind, ip_hash)
select id, business_id, 'other', repeat('d', 64) from public.stays where token = 'aaaaaaaaaaaaaaaaaaa6';
select is(public.purge_expired_stays(), 1, 'stays 30 days past check-out are purged');
select is((select count(*)::integer from public.stay_requests where ip_hash = repeat('d', 64)), 0, 'their requests go with them');
select is((select count(*)::integer from public.stays where token = 'aaaaaaaaaaaaaaaaaaa5'), 1, 'younger past stays are kept');

select pg_temp.act_as('00000000-0000-0000-0000-0000000000e1');
select throws_ok($$ select public.purge_expired_stays() $$, '42501', null, 'clients cannot run the purge');
reset role;

select * from finish();
rollback;
