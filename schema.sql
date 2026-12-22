begin;
create table public.attempts (owner uuid not null default auth.uid() references auth.users(id) on delete cascade, stamp bigint not null, result jsonb not null check(jsonb_typeof(result)='object' and octet_length(result::text)<6000), primary key(owner,stamp));
alter table public.attempts enable row level security;
revoke all on public.attempts from public, anon, authenticated;
grant select, insert, delete on public.attempts to authenticated;
create policy own_attempts on public.attempts for all to authenticated using (owner=(select auth.uid())) with check (owner=(select auth.uid()));
commit;
