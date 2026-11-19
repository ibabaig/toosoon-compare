-- DEMO DATA ONLY — seeds two fake archived text-first runs so the compare page
-- (/humor-flavor/<id>/ops-reverse2/compare) has something to show. The course
-- teaching-data snapshot ships ops_runs / ops_run_images empty.
--
-- Run in YOUR Supabase project's SQL editor. Uses flavor 1517 if it exists,
-- otherwise the lowest flavor id. Both runs are labeled "DEMO — …".
-- Remove with:  delete from public.ops_runs where label like 'DEMO — %';

do $$
declare
  fid bigint;
  fslug text;
  run_a uuid := gen_random_uuid();
  run_b uuid := gen_random_uuid();
begin
  select id, slug into fid, fslug from public.humor_flavors
   order by (id = 1517) desc, id limit 1;

  insert into public.ops_runs (id, humor_flavor_id, flavor_slug, label, status, image_count, caption_count, spec, started_datetime_utc, finished_datetime_utc)
  values
    (run_a, fid, fslug, 'DEMO — baseline', 'done', 8, 0, '{"surface":"ops-reverse"}', now() - interval '2 hours', now() - interval '110 minutes'),
    (run_b, fid, fslug, 'DEMO — after prompt tweak', 'done', 8, 0, '{"surface":"ops-reverse"}', now() - interval '20 minutes', now() - interval '10 minutes');

  -- helper shape: outputs = { momentInput, results: [{caption, rank, entity, emotionalAlignment, imageKey}] , noFit? }
  insert into public.ops_run_images (ops_run_id, "position", status, error, outputs) values
  -- RUN A
  (run_a, 0, 'done', null, jsonb_build_object('momentInput','When the 1 train stops between stations for no reason','results', jsonb_build_array(
     jsonb_build_object('imageKey','k1','caption','Me pretending this is a meditation retreat','rank',1,'entity','commuter','emotionalAlignment',0.81),
     jsonb_build_object('imageKey','k2','caption','Me when the conductor says "we are being held" for the 4th time','rank',2,'entity','commuter','emotionalAlignment',0.74)))),
  (run_a, 1, 'done', null, jsonb_build_object('momentInput','Butler Library at 2am during finals','results', jsonb_build_array(
     jsonb_build_object('imageKey','k3','caption','Me on my 6th cold brew explaining my thesis to a radiator','rank',1,'entity','student','emotionalAlignment',0.77)))),
  (run_a, 2, 'done', null, jsonb_build_object('momentInput','John Jay dining hall runs out of chicken tenders','results', jsonb_build_array(
     jsonb_build_object('imageKey','k4','caption','Me staring at the empty tray like it owes me money','rank',1,'entity','student','emotionalAlignment',0.69)))),
  (run_a, 3, 'done', null, jsonb_build_object('momentInput','Registering for classes and everything is waitlisted','noFit', true, 'results', '[]'::jsonb)),
  (run_a, 4, 'error', 'provider timeout after 60s', jsonb_build_object('momentInput','Roommate starts a 7am alarm and sleeps through it')),
  (run_a, 5, 'done', null, jsonb_build_object('momentInput','First snow on Low Steps','results', jsonb_build_array(
     jsonb_build_object('imageKey','k5','caption','Me slipping on Low Steps in front of a tour group','rank',1,'entity','student','emotionalAlignment',0.72)))),
  (run_a, 6, 'done', null, jsonb_build_object('momentInput','Professor says "this will be quick" at 9:58','results', jsonb_build_array(
     jsonb_build_object('imageKey','k6','caption','Me watching the clock like it''s a hostage negotiation','rank',1,'entity','student','emotionalAlignment',0.66)))),
  (run_a, 7, 'done', null, jsonb_build_object('momentInput','Group project partner finally replies at 11:59pm','results', jsonb_build_array(
     jsonb_build_object('imageKey','k7','caption','Me pretending I wasn''t about to report them','rank',1,'entity','student','emotionalAlignment',0.71)))),
  -- RUN B (same moments mostly; some captions changed, one moment dropped, one added)
  (run_b, 0, 'done', null, jsonb_build_object('momentInput','When the 1 train stops between stations for no reason','results', jsonb_build_array(
     jsonb_build_object('imageKey','k1','caption','Me pretending this is a meditation retreat','rank',1,'entity','commuter','emotionalAlignment',0.81),
     jsonb_build_object('imageKey','k2','caption','Me when the conductor says "we are being held" for the 4th time','rank',2,'entity','commuter','emotionalAlignment',0.74)))),
  (run_b, 1, 'done', null, jsonb_build_object('momentInput','Butler Library at 2am during finals','results', jsonb_build_array(
     jsonb_build_object('imageKey','k3','caption','Me negotiating with the vending machine for one more Red Bull','rank',1,'entity','student','emotionalAlignment',0.83),
     jsonb_build_object('imageKey','k8','caption','The radiator hearing my thesis for the 6th time tonight','rank',2,'entity','radiator','emotionalAlignment',0.79)))),
  (run_b, 2, 'done', null, jsonb_build_object('momentInput','John Jay dining hall runs out of chicken tenders','results', jsonb_build_array(
     jsonb_build_object('imageKey','k4','caption','Me staring at the empty tray like it owes me money','rank',1,'entity','student','emotionalAlignment',0.69)))),
  (run_b, 3, 'done', null, jsonb_build_object('momentInput','Registering for classes and everything is waitlisted','results', jsonb_build_array(
     jsonb_build_object('imageKey','k9','caption','Me refreshing SSOL like it''s a slot machine','rank',1,'entity','student','emotionalAlignment',0.76)))),
  (run_b, 4, 'done', null, jsonb_build_object('momentInput','Roommate starts a 7am alarm and sleeps through it','results', jsonb_build_array(
     jsonb_build_object('imageKey','k10','caption','Me at 7:14am reconsidering the housing lottery','rank',1,'entity','student','emotionalAlignment',0.73)))),
  (run_b, 5, 'done', null, jsonb_build_object('momentInput','First snow on Low Steps','results', jsonb_build_array(
     jsonb_build_object('imageKey','k5','caption','Me slipping on Low Steps in front of a tour group','rank',1,'entity','student','emotionalAlignment',0.72)))),
  (run_b, 6, 'done', null, jsonb_build_object('momentInput','Group project partner finally replies at 11:59pm','noFit', true, 'results', '[]'::jsonb)),
  (run_b, 7, 'done', null, jsonb_build_object('momentInput','Fire alarm in East Campus at 3am','results', jsonb_build_array(
     jsonb_build_object('imageKey','k11','caption','Me outside in a towel making eye contact with my TA','rank',1,'entity','student','emotionalAlignment',0.8))));

  update public.ops_runs r set caption_count = (
    select coalesce(sum(jsonb_array_length(coalesce(i.outputs->'results','[]'::jsonb))),0)
      from public.ops_run_images i where i.ops_run_id = r.id)
   where r.id in (run_a, run_b);

  raise notice 'Seeded demo runs for flavor % — open /humor-flavor/%/ops-reverse2/compare?a=%&b=%', fid, fid, run_a, run_b;
end $$;
