-- Read-only helpers for /humor-flavor/[id]/ops-reverse2/compare (source=batches).
-- A "caption batch" is one flavor's captions inside one study. Two batches are
-- compared image by image, with the real student votes (caption_votes) totalled
-- in the database so the page never downloads raw vote rows.
-- SECURITY INVOKER: every read runs as the signed-in user, under that user's
-- RLS (images is row-secured; the other tables are readable to authenticated).

-- One row per (study, flavor) batch, with size and vote totals.
-- p_flavor_id set → that flavor's batches. p_study_id + p_partner_flavor_id set
-- → every batch sharing at least one image with that batch (shared_images > 0),
-- the batch itself excluded.
create or replace function public.compare_caption_batches(
  p_flavor_id bigint default null,
  p_study_id bigint default null,
  p_partner_flavor_id bigint default null
)
returns table (
  study_id bigint,
  study_slug text,
  study_date timestamptz,
  flavor_id bigint,
  flavor_slug text,
  images bigint,
  captions bigint,
  votes bigint,
  shared_images bigint
)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  with b as (
    select m.study_id, c.humor_flavor_id as flavor_id, c.id as caption_id, c.image_id
    from public.study_caption_mappings m
    join public.captions c on c.id = m.caption_id
    where c.humor_flavor_id is not null
  ),
  anchor as (
    select distinct image_id from b
    where p_study_id is not null and b.study_id = p_study_id and b.flavor_id = p_partner_flavor_id
  ),
  sized as (
    select b.study_id, b.flavor_id,
      count(distinct b.image_id) as images,
      count(distinct b.caption_id) as captions,
      count(distinct b.image_id) filter (where b.image_id in (select image_id from anchor)) as shared_images
    from b
    group by b.study_id, b.flavor_id
  )
  select s.study_id::bigint, st.slug::text, coalesce(st.start_datetime_utc, st.created_datetime_utc),
    s.flavor_id::bigint, f.slug::text, s.images, s.captions,
    (select count(*) from public.caption_votes v
      where v.caption_id in (select caption_id from b where b.study_id = s.study_id and b.flavor_id = s.flavor_id)),
    s.shared_images
  from sized s
  join public.studies st on st.id = s.study_id
  left join public.humor_flavors f on f.id = s.flavor_id
  where (p_flavor_id is null or s.flavor_id = p_flavor_id)
    and (p_study_id is null or (s.shared_images > 0 and not (s.study_id = p_study_id and s.flavor_id = p_partner_flavor_id)))
  order by (case when p_study_id is null then 0 else s.shared_images end) desc,
    coalesce(st.start_datetime_utc, st.created_datetime_utc) desc
  limit 60;
$$;

-- Every caption in one batch, with its image and student vote totals.
create or replace function public.compare_batch_captions(p_study_id bigint, p_flavor_id bigint)
returns table (
  caption_id uuid,
  image_id uuid,
  image_url text,
  image_description text,
  content text,
  up bigint,
  down bigint
)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select c.id, c.image_id, i.url::text, i.image_description,
    c.content::text,
    count(v.id) filter (where v.vote_value > 0),
    count(v.id) filter (where v.vote_value < 0)
  from public.study_caption_mappings m
  join public.captions c on c.id = m.caption_id
  left join public.images i on i.id = c.image_id
  left join public.caption_votes v on v.caption_id = c.id
  where m.study_id = p_study_id and c.humor_flavor_id = p_flavor_id
  group by c.id, c.image_id, i.url, i.image_description, c.content;
$$;

revoke execute on function public.compare_caption_batches(bigint, bigint, bigint) from public, anon;
revoke execute on function public.compare_batch_captions(bigint, bigint) from public, anon;
grant execute on function public.compare_caption_batches(bigint, bigint, bigint) to authenticated;
grant execute on function public.compare_batch_captions(bigint, bigint) to authenticated;
