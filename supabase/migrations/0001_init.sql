create extension if not exists pg_trgm;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.resources (
  id uuid primary key default gen_random_uuid (),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  url text not null,
  description text,
  domain text,
  resource_type text not null default 'website'
    check (
      resource_type in (
        'website', 'article', 'github_repo', 'youtube_video', 'documentation',
        'ai_tool', 'design_inspiration', 'tutorial', 'tool', 'other'
      )
    ),
  favicon_url text,
  thumbnail_url text,
  notes text,
  is_favorite boolean not null default false,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_opened_at timestamptz
);

create table public.tags (
  id uuid primary key default gen_random_uuid (),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 32),
  color_key text,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create table public.resource_tags (
  resource_id uuid not null references public.resources (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete cascade,
  primary key (resource_id, tag_id)
);

create table public.collections (
  id uuid primary key default gen_random_uuid (),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  description text,
  icon text not null default 'folder',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.collection_resources (
  collection_id uuid not null references public.collections (id) on delete cascade,
  resource_id uuid not null references public.resources (id) on delete cascade,
  primary key (collection_id, resource_id)
);

create table public.resource_views (
  id uuid primary key default gen_random_uuid (),
  resource_id uuid not null references public.resources (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  viewed_at timestamptz not null default now()
);

create index idx_resources_user_created on public.resources (user_id, created_at desc);
create index idx_resources_user_favorite on public.resources (user_id) where is_favorite;
create index idx_resources_user_archived on public.resources (user_id) where is_archived;
create index idx_resources_user_domain on public.resources (user_id, domain);
create index idx_resources_title_trgm on public.resources using gin (title gin_trgm_ops);
create index idx_resources_description_trgm on public.resources using gin (description gin_trgm_ops);
create index idx_tags_user on public.tags (user_id);
create index idx_resource_tags_tag on public.resource_tags (tag_id);
create index idx_collections_user on public.collections (user_id, created_at desc);
create index idx_collection_resources_collection on public.collection_resources (collection_id);
create index idx_collection_resources_resource on public.collection_resources (resource_id);
create index idx_resource_views_resource on public.resource_views (resource_id, viewed_at desc);
create index idx_resource_views_user on public.resource_views (user_id, viewed_at desc);

create or replace function public.set_updated_at ()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated
before update on public.profiles
for each row execute function public.set_updated_at ();

create trigger trg_resources_updated
before update on public.resources
for each row execute function public.set_updated_at ();

create trigger trg_collections_updated
before update on public.collections
for each row execute function public.set_updated_at ();

create or replace function public.handle_new_user ()
returns trigger
security definer
set search_path = public
language plpgsql
as $$
declare
  base text;
  candidate text;
begin
  base := lower(
    regexp_replace(
      split_part(coalesce(new.email, 'user'), '@', 1),
      '[^a-zA-Z0-9_]', '', 'g'
    )
  );
  if base is null or char_length(base) < 3 then
    base := base || '_user';
  end if;
  base := left(base, 20);
  candidate := base;
  while exists (select 1 from public.profiles where username = candidate) loop
    candidate := base || '_' || floor(random() * 100000)::int::text;
  end loop;
  insert into public.profiles (id, username, display_name, avatar_url)
  values (
    new.id,
    candidate,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', candidate),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user ();

alter table public.profiles enable row level security;
alter table public.resources enable row level security;
alter table public.tags enable row level security;
alter table public.resource_tags enable row level security;
alter table public.collections enable row level security;
alter table public.collection_resources enable row level security;
alter table public.resource_views enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (auth.uid () = id);

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid () = id) with check (auth.uid () = id);

create policy "resources_all_own" on public.resources
  for all using (auth.uid () = user_id) with check (auth.uid () = user_id);

create policy "tags_all_own" on public.tags
  for all using (auth.uid () = user_id) with check (auth.uid () = user_id);

create policy "collections_all_own" on public.collections
  for all using (auth.uid () = user_id) with check (auth.uid () = user_id);

create policy "resource_views_all_own" on public.resource_views
  for all using (auth.uid () = user_id) with check (auth.uid () = user_id);

create policy "resource_tags_select_own" on public.resource_tags
  for select using (
    exists (
      select 1 from public.resources r
      where r.id = resource_tags.resource_id and r.user_id = auth.uid ()
    )
  );

create policy "resource_tags_insert_own" on public.resource_tags
  for insert with check (
    exists (
      select 1 from public.resources r
      where r.id = resource_tags.resource_id and r.user_id = auth.uid ()
    )
    and exists (
      select 1 from public.tags t
      where t.id = resource_tags.tag_id and t.user_id = auth.uid ()
    )
  );

create policy "resource_tags_delete_own" on public.resource_tags
  for delete using (
    exists (
      select 1 from public.resources r
      where r.id = resource_tags.resource_id and r.user_id = auth.uid ()
    )
  );

create policy "collection_resources_select_own" on public.collection_resources
  for select using (
    exists (
      select 1 from public.collections c
      where c.id = collection_resources.collection_id and c.user_id = auth.uid ()
    )
  );

create policy "collection_resources_insert_own" on public.collection_resources
  for insert with check (
    exists (
      select 1 from public.collections c
      where c.id = collection_resources.collection_id and c.user_id = auth.uid ()
    )
    and exists (
      select 1 from public.resources r
      where r.id = collection_resources.resource_id and r.user_id = auth.uid ()
    )
  );

create policy "collection_resources_delete_own" on public.collection_resources
  for delete using (
    exists (
      select 1 from public.collections c
      where c.id = collection_resources.collection_id and c.user_id = auth.uid ()
    )
  );

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "avatars_public_read" on storage.objects
  for select using (bucket_id = 'avatars');

create policy "avatars_insert_own" on storage.objects
  for insert with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid ()::text
  );

create policy "avatars_update_own" on storage.objects
  for update using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid ()::text
  );

create policy "avatars_delete_own" on storage.objects
  for delete using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid ()::text
  );
