begin;

create table if not exists public.shared_evenings (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 2 and 100),
  expires_at timestamptz not null default (now() + interval '30 days')
);

create table if not exists public.shared_evening_places (
  evening_id uuid not null references public.shared_evenings on delete cascade,
  place_id text not null check (char_length(place_id) between 1 and 100),
  name text not null check (char_length(btrim(name)) between 1 and 200),
  address text not null check (char_length(address) <= 350),
  added_at timestamptz not null default now(),
  primary key (evening_id, place_id)
);

create table if not exists public.shared_evening_votes (
  evening_id uuid not null,
  place_id text not null,
  voter_id uuid not null,
  primary key (evening_id, place_id, voter_id),
  foreign key (evening_id, place_id) references public.shared_evening_places on delete cascade
);

alter table public.shared_evenings enable row level security;
alter table public.shared_evening_places enable row level security;
alter table public.shared_evening_votes enable row level security;
revoke all on public.shared_evenings, public.shared_evening_places, public.shared_evening_votes
  from public, anon, authenticated;

create or replace function public.create_shared_evening(p_title text)
returns uuid
language sql security definer set search_path = ''
as $$
  insert into public.shared_evenings (title) values (btrim(p_title)) returning id;
$$;

create or replace function public.read_shared_evening(p_evening uuid, p_voter uuid)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'id', e.id,
    'title', e.title,
    'expiresAt', e.expires_at,
    'places', coalesce((
      select jsonb_agg(rows.data order by rows.votes desc, rows.added_at, rows.place_id)
      from (
        select p.place_id, p.added_at, count(v.voter_id) as votes,
          jsonb_build_object('id', p.place_id, 'name', p.name, 'address', p.address,
            'votes', count(v.voter_id), 'voted', coalesce(bool_or(v.voter_id = p_voter), false)) as data
        from public.shared_evening_places p
        left join public.shared_evening_votes v using (evening_id, place_id)
        where p.evening_id = e.id
        group by p.evening_id, p.place_id
      ) rows
    ), '[]'::jsonb)
  )
  from public.shared_evenings e
  where e.id = p_evening and e.expires_at > now();
$$;

create or replace function public.add_shared_evening_place(p_evening uuid, p_place text, p_name text, p_address text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform 1 from public.shared_evenings where id = p_evening and expires_at > now() for update;
  if not found then raise exception 'Evening unavailable'; end if;

  if exists (select 1 from public.shared_evening_places where evening_id = p_evening and place_id = p_place)
  then return; end if;

  if (select count(*) from public.shared_evening_places where evening_id = p_evening) >= 24
  then raise exception 'Too many places'; end if;

  insert into public.shared_evening_places (evening_id, place_id, name, address)
    values (p_evening, p_place, btrim(p_name), btrim(p_address));
end;
$$;

create or replace function public.vote_shared_evening_place(p_evening uuid, p_place text, p_voter uuid, p_vote boolean)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.shared_evenings where id = p_evening and expires_at > now())
  then raise exception 'Evening unavailable'; end if;

  if p_vote then
    insert into public.shared_evening_votes (evening_id, place_id, voter_id)
      values (p_evening, p_place, p_voter) on conflict do nothing;
  else
    delete from public.shared_evening_votes
      where evening_id = p_evening and place_id = p_place and voter_id = p_voter;
  end if;
end;
$$;

revoke all on function public.create_shared_evening(text), public.read_shared_evening(uuid, uuid),
  public.add_shared_evening_place(uuid, text, text, text), public.vote_shared_evening_place(uuid, text, uuid, boolean)
  from public;
grant execute on function public.create_shared_evening(text), public.read_shared_evening(uuid, uuid),
  public.add_shared_evening_place(uuid, text, text, text), public.vote_shared_evening_place(uuid, text, uuid, boolean)
  to anon, authenticated;

commit;
