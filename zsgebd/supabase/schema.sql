-- Run once in the Supabase SQL editor.
create table user_roles (user_id uuid primary key references auth.users on delete cascade,
  role text not null check (role = 'owner'));
create table profiles (id uuid primary key references auth.users on delete cascade,
  name text, bio text, avatar_url text, is_public boolean not null default false);
create table upload_requests (id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users on delete cascade,
  status text not null default 'pending' check (status in ('pending','granted','revoked')));
create table uploads (id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  title text not null, description text, file_key text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reason text, created_at timestamptz not null default now());
create table registrations (id uuid primary key default gen_random_uuid(),
  name text not null, email text not null unique,
  status text not null default 'confirmed' check (status in ('confirmed','waitlist','cancelled')),
  created_at timestamptz not null default now());
create table social_links (id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade,
  platform text not null, url text not null check (url like 'https://%'), position int default 0);
create table speakers (id uuid primary key default gen_random_uuid(),
  name text not null, bio text, photo_url text);
create table sponsors (id uuid primary key default gen_random_uuid(),
  name text not null, logo_url text, url text);
create table schedule (id uuid primary key default gen_random_uuid(),
  title_en text not null, title_am text, starts_at timestamptz, ends_at timestamptz,
  speaker_id uuid references speakers on delete set null,
  stream_platform text, stream_url text, stream_embed_url text,
  stream_status text not null default 'scheduled' check (stream_status in ('scheduled','live','ended')),
  recording_url text);

create function is_owner() returns boolean language sql stable security definer set search_path = public
  as $$ select exists (select 1 from user_roles where user_id = auth.uid() and role = 'owner') $$;
create function new_profile() returns trigger language plpgsql security definer set search_path = public
  as $$ begin insert into profiles (id) values (new.id); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function new_profile();

do $$ declare x text; begin
  foreach x in array array['user_roles','profiles','upload_requests','uploads','registrations',
    'social_links','speakers','sponsors','schedule'] loop
    execute format('alter table %I enable row level security', x);
    if x <> 'user_roles' then
      execute format('create policy owner_all on %I for all using (is_owner()) with check (is_owner())', x);
    end if;
  end loop;
  foreach x in array array['speakers','sponsors','schedule'] loop
    execute format('create policy public_read on %I for select using (true)', x);
  end loop;
end $$;
-- user_roles has no policies: only you, in the SQL editor, can change it.

create policy read_profile on profiles for select using (is_public or id = auth.uid());
create policy edit_profile on profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy read_links on social_links for select
  using (user_id = auth.uid() or exists (select 1 from profiles p where p.id = user_id and p.is_public));
create policy own_links on social_links for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy read_request on upload_requests for select using (user_id = auth.uid());
create policy ask on upload_requests for insert with check (user_id = auth.uid() and status = 'pending');
create policy read_uploads on uploads for select using (status = 'approved' or user_id = auth.uid());
create policy add_upload on uploads for insert with check (user_id = auth.uid() and status = 'pending'
  and exists (select 1 from upload_requests r where r.user_id = auth.uid() and r.status = 'granted'));
create policy register on registrations for insert with check (status = 'confirmed');

insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true);
create policy avatar_add on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
