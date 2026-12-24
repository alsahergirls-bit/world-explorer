create table if not exists public.comments (id bigint generated always as identity primary key, user_id uuid not null references auth.users(id), region text not null, display_name text not null, body text not null, created_at timestamptz default now());
alter table public.comments enable row level security;
create policy "read comments" on public.comments for select using (true);
create policy "users create own comments" on public.comments for insert to authenticated with check (auth.uid() = user_id and char_length(body) between 1 and 500);
