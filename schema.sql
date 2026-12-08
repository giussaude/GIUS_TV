-- Execute uma vez em um projeto novo.
create table public.organizations(id uuid primary key default gen_random_uuid(), name text not null);
create table public.memberships(org_id uuid references public.organizations on delete cascade,user_id uuid references auth.users on delete cascade,primary key(org_id,user_id));
create table public.channels(id uuid primary key default gen_random_uuid(),org_id uuid not null references public.organizations on delete cascade,name text not null,state jsonb not null default '{}'::jsonb,command jsonb not null default '{}'::jsonb,enabled boolean not null default true);
alter table public.organizations enable row level security;
alter table public.memberships enable row level security;
alter table public.channels enable row level security;
revoke all on public.organizations,public.memberships,public.channels from anon,authenticated;
grant select on public.memberships,public.channels to authenticated;
grant update(state,command) on public.channels to authenticated;
create policy own_membership on public.memberships for select to authenticated using(user_id=auth.uid());
create policy channel_read on public.channels for select to authenticated using(exists(select 1 from public.memberships m where m.org_id=channels.org_id and m.user_id=auth.uid()));
create policy channel_write on public.channels for update to authenticated using(exists(select 1 from public.memberships m where m.org_id=channels.org_id and m.user_id=auth.uid())) with check(exists(select 1 from public.memberships m where m.org_id=channels.org_id and m.user_id=auth.uid()));
create function public.read_tv_channel(channel_id uuid) returns jsonb language sql stable security definer set search_path='' as $$ select jsonb_build_object('state',c.state,'command',c.command) from public.channels c where c.id=channel_id and c.enabled $$;
revoke all on function public.read_tv_channel(uuid) from public;
grant execute on function public.read_tv_channel(uuid) to anon,authenticated;
