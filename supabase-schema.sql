create table if not exists public.app_users (
  id text primary key,
  email text not null unique,
  access_name text not null,
  created_at text not null,
  password_hash text not null,
  password_salt text not null
);

create table if not exists public.app_sessions (
  token text primary key,
  user_id text not null references public.app_users(id) on delete cascade,
  created_at text not null
);

create table if not exists public.profile_settings (
  user_id text primary key references public.app_users(id) on delete cascade,
  display_name text not null,
  gemini_api_key text
);

create table if not exists public.finance_transactions (
  id text primary key,
  user_id text not null references public.app_users(id) on delete cascade,
  date text not null,
  type text not null check (type in ('income', 'expense')),
  category text not null,
  label text not null,
  amount numeric not null check (amount > 0),
  source_text text not null default '',
  created_at text not null
);

create table if not exists public.tasks (
  id text primary key,
  user_id text not null references public.app_users(id) on delete cascade,
  title text not null,
  due_date text,
  done boolean not null default false,
  source_text text not null default '',
  created_at text not null
);

create index if not exists app_sessions_user_id_idx
  on public.app_sessions(user_id);

create index if not exists finance_transactions_user_id_date_idx
  on public.finance_transactions(user_id, date desc);

create index if not exists tasks_user_id_done_due_date_idx
  on public.tasks(user_id, done, due_date);

alter table public.app_users enable row level security;
alter table public.app_sessions enable row level security;
alter table public.profile_settings enable row level security;
alter table public.finance_transactions enable row level security;
alter table public.tasks enable row level security;
