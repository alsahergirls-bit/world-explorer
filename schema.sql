-- Run in Supabase SQL Editor after creating your project.
create table if not exists public.reviews (
 id bigint generated always as identity primary key,
 user_id uuid not null references auth.users(id),
 place_key text not null check (char_length(place_key) between 1 and 160),
 display_name text not null check (char_length(display_name) between 1 and 50),
 rating integer not null check (rating between 1 and 5),
 body text not null check (char_length(body) between 1 and 1000),
 photo_path text,
 created_at timestamptz not null default now()
);
alter table public.reviews enable row level security;
revoke all on public.reviews from anon, authenticated;
grant select on public.reviews to anon, authenticated;
grant insert on public.reviews to authenticated;
grant usage, select on sequence public.reviews_id_seq to authenticated;
create policy "reviews public read" on public.reviews for select to anon, authenticated using (true);
create policy "reviews user insert" on public.reviews for insert to authenticated with check ((select auth.uid()) = user_id);
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types) values
 ('visitor-photos','visitor-photos',true,3145728,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set file_size_limit=excluded.file_size_limit, allowed_mime_types=excluded.allowed_mime_types;
create policy "visitor photo public read" on storage.objects for select to anon, authenticated using (bucket_id='visitor-photos');
create policy "visitor photo own folder upload" on storage.objects for insert to authenticated with check
 (bucket_id='visitor-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
