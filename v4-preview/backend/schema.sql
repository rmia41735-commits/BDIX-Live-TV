begin;
create table public.v4_reports (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 channel text not null check (length(trim(channel)) between 1 and 100),
 issue text not null check (issue in ('Playback failure','Buffering','Incorrect channel details','Other')),
 details text not null default '' check (length(details)<=1000),
 status text not null default 'Open' check (status in ('Open','Resolved')),
 created_at timestamptz not null default now()
);
create unique index v4_open_report_unique on public.v4_reports(owner_id,lower(trim(channel)),issue) where status='Open';
alter table public.v4_reports enable row level security;
revoke all on public.v4_reports from public,anon,authenticated;
grant select on public.v4_reports to authenticated;
grant insert(channel,issue,details) on public.v4_reports to authenticated;
grant update(status) on public.v4_reports to authenticated;
create policy v4_read on public.v4_reports for select to authenticated using (owner_id=(select auth.uid()) or (select auth.jwt()->'app_metadata'->>'v4_admin')='true');
create policy v4_insert on public.v4_reports for insert to authenticated with check (owner_id=(select auth.uid()) and status='Open');
create policy v4_admin_update on public.v4_reports for update to authenticated using ((select auth.jwt()->'app_metadata'->>'v4_admin')='true') with check ((select auth.jwt()->'app_metadata'->>'v4_admin')='true');
commit;