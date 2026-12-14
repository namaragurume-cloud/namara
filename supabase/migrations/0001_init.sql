-- SAPPORO LOCAL EATS 初期スキーマ
-- 「対応（yes）」「非対応（no）」「未確認（unknown）」を区別し、未確認を対応ありとして扱わない。
-- 公開側は anon キーで「公開済み」データのみ読み取り、書き込みはサーバー（service role）経由に限定する。

create extension if not exists "pgcrypto";

create type tri_state as enum ('yes', 'no', 'unknown');
create type translation_status as enum ('original', 'reviewed', 'unreviewed');
create type locale_code as enum ('ja', 'en', 'ko', 'zh-TW', 'zh-CN');
create type reservation_type as enum ('official', 'tabelog', 'hotpepper', 'tablecheck', 'other', 'phone', 'inquiry');
create type review_status as enum ('pending', 'approved', 'rejected', 'hidden');

-- 管理者 -------------------------------------------------------------------
create table admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'editor' check (role in ('owner', 'editor', 'viewer')),
  created_at timestamptz not null default now()
);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin_users where user_id = auth.uid() and role in ('owner', 'editor'));
$$;

-- 地域・エリア・ジャンル -----------------------------------------------------
create table regions (
  id text primary key,
  slug text unique not null,
  active boolean not null default false,
  center_lat double precision not null,
  center_lng double precision not null,
  zoom int not null default 13
);

create table areas (
  id text primary key,
  slug text unique not null,
  region_id text not null references regions (id),
  center_lat double precision not null,
  center_lng double precision not null,
  zoom int not null default 15,
  sort_order int not null default 0,
  published boolean not null default true
);

create table area_translations (
  area_id text references areas (id) on delete cascade,
  locale locale_code not null,
  name text not null,
  tagline text,
  summary text,
  status translation_status not null default 'unreviewed',
  primary key (area_id, locale)
);

create table cuisines (
  id text primary key,
  slug text unique not null,
  sort_order int not null default 0,
  published boolean not null default true
);

create table cuisine_translations (
  cuisine_id text references cuisines (id) on delete cascade,
  locale locale_code not null,
  name text not null,
  description text,
  status translation_status not null default 'unreviewed',
  primary key (cuisine_id, locale)
);

-- 店舗 -------------------------------------------------------------------
create table restaurants (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]+$'),
  region_id text not null references regions (id),
  area_id text not null references areas (id),
  cuisine_ids text[] not null default '{}',
  is_demo boolean not null default false,
  published boolean not null default false,
  lat double precision,
  lng double precision,
  phone text,
  website text,
  walk_minutes int,
  budget_min int,
  budget_max int,
  verified_at date,
  source text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- 実在店舗は確認日と出典がなければ公開できない
  constraint verified_before_publish check (is_demo or not published or (verified_at is not null and source <> ''))
);

create table restaurant_translations (
  restaurant_id uuid references restaurants (id) on delete cascade,
  locale locale_code not null,
  name text not null,
  catchphrase text,
  description text,
  address text,
  nearest_station text,
  access text,
  hours text,
  closed text,
  status translation_status not null default 'unreviewed',
  primary key (restaurant_id, locale)
);

create table restaurant_images (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants (id) on delete cascade,
  storage_path text not null,
  alt jsonb not null default '{}',
  credit text not null, -- 出典・利用許諾の記録（必須）
  permission_confirmed_at date not null,
  sort_order int not null default 0
);

create table restaurant_menus (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants (id) on delete cascade,
  name jsonb not null,
  description jsonb not null default '{}',
  price int, -- 未確認の場合は null
  price_unit text check (price_unit in ('person', 'dish')),
  is_group_course boolean not null default false,
  min_people int,
  all_you_can_drink tri_state not null default 'unknown',
  checked_at date,
  sort_order int not null default 0
);

create table restaurant_group_settings (
  restaurant_id uuid primary key references restaurants (id) on delete cascade,
  max_group int,
  max_same_table int,
  total_seats int,
  private_room tri_state not null default 'unknown',
  private_room_min int,
  private_room_max int,
  full_buyout tri_state not null default 'unknown',
  buyout_capacity int,
  group_course tri_state not null default 'unknown',
  -- 旅行者向け情報
  foreign_menu tri_state not null default 'unknown',
  photo_menu tri_state not null default 'unknown',
  credit_card tri_state not null default 'unknown',
  qr_payment tri_state not null default 'unknown',
  ic_card tri_state not null default 'unknown',
  kids_friendly tri_state not null default 'unknown',
  vegetarian tri_state not null default 'unknown',
  vegan tri_state not null default 'unknown',
  halal tri_state not null default 'unknown',
  allergy_consult tri_state not null default 'unknown'
);

create table restaurant_reservation_links (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants (id) on delete cascade,
  type reservation_type not null,
  url text check (url is null or url ~ '^https://'),
  phone text,
  label text,
  checked_at date not null,
  sort_order int not null default 0,
  constraint link_target check ((type = 'phone' and phone is not null) or (type <> 'phone' and url is not null))
);

create table restaurant_languages (
  restaurant_id uuid references restaurants (id) on delete cascade,
  locale locale_code not null,
  kind text not null check (kind in ('menu', 'staff')),
  primary key (restaurant_id, locale, kind)
);

-- 発信者・特集 -------------------------------------------------------------
create table creators (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  avatar_path text,
  sns jsonb not null default '[]',
  is_partner boolean not null default false,
  is_demo boolean not null default false,
  consent_confirmed_at date, -- 本人の掲載承諾日（未承諾は公開しない）
  published boolean not null default false,
  constraint creator_consent check (is_demo or not published or consent_confirmed_at is not null)
);

create table creator_translations (
  creator_id uuid references creators (id) on delete cascade,
  locale locale_code not null,
  name text not null,
  bio text,
  status translation_status not null default 'unreviewed',
  primary key (creator_id, locale)
);

create table creator_recommendations (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references creators (id) on delete cascade,
  restaurant_id uuid not null references restaurants (id) on delete cascade,
  comment jsonb not null default '{}',
  video_url text,
  video_permission text not null default 'pending' check (video_permission in ('granted', 'pending')),
  sponsored boolean not null default false, -- PR 案件は必ず表示
  published boolean not null default false
);

create table articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  is_demo boolean not null default false,
  search_query jsonb,
  published_at date,
  published boolean not null default false
);

create table article_translations (
  article_id uuid references articles (id) on delete cascade,
  locale locale_code not null,
  title text not null,
  lead text,
  body jsonb not null default '[]',
  status translation_status not null default 'unreviewed',
  primary key (article_id, locale)
);

create table article_restaurants (
  article_id uuid references articles (id) on delete cascade,
  restaurant_id uuid references restaurants (id) on delete cascade,
  sort_order int not null default 0,
  primary key (article_id, restaurant_id)
);

-- 口コミ・問い合わせ・計測 ---------------------------------------------------
create table reviews (
  id uuid primary key default gen_random_uuid(),
  restaurant_id text not null,
  rating int not null check (rating between 1 and 5),
  comment text not null check (char_length(comment) <= 200),
  nickname text not null check (char_length(nickname) <= 30),
  party_size int not null check (party_size between 1 and 500),
  lang locale_code not null,
  status review_status not null default 'pending',
  created_at timestamptz not null default now()
);

create table review_reports (
  id uuid primary key default gen_random_uuid(),
  review_id text not null,
  reason text not null check (reason in ('spam', 'offensive', 'false', 'other')),
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);

create table inquiries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('listing', 'partner', 'contact')),
  company_name text,
  store_name text,
  contact_name text not null,
  email text not null,
  phone text,
  payload jsonb not null,
  status text not null default 'new' check (status in ('new', 'in_progress', 'done')),
  created_at timestamptz not null default now()
);

-- 個人を特定する情報（IP・氏名・正確な位置）は保存しない
create table analytics_events (
  id bigint generated always as identity primary key,
  name text not null,
  props jsonb not null default '{}',
  path text not null,
  session_id text not null,
  lang text,
  created_at timestamptz not null default now()
);
create index analytics_events_name_created on analytics_events (name, created_at);

-- Row Level Security ------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'admin_users','regions','areas','area_translations','cuisines','cuisine_translations','restaurants','restaurant_translations',
    'restaurant_images','restaurant_menus','restaurant_group_settings','restaurant_reservation_links','restaurant_languages',
    'creators','creator_translations','creator_recommendations','articles','article_translations','article_restaurants',
    'reviews','review_reports','inquiries','analytics_events'
  ] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy admin_all on %I for all to authenticated using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;

-- 公開データの読み取り（anon / authenticated）
create policy public_read on regions for select using (true);
create policy public_read on areas for select using (published);
create policy public_read on area_translations for select using (true);
create policy public_read on cuisines for select using (published);
create policy public_read on cuisine_translations for select using (true);
create policy public_read on restaurants for select using (published);
create policy public_read on restaurant_translations for select using (exists (select 1 from restaurants r where r.id = restaurant_id and r.published));
create policy public_read on restaurant_images for select using (exists (select 1 from restaurants r where r.id = restaurant_id and r.published));
create policy public_read on restaurant_menus for select using (exists (select 1 from restaurants r where r.id = restaurant_id and r.published));
create policy public_read on restaurant_group_settings for select using (exists (select 1 from restaurants r where r.id = restaurant_id and r.published));
create policy public_read on restaurant_reservation_links for select using (exists (select 1 from restaurants r where r.id = restaurant_id and r.published));
create policy public_read on restaurant_languages for select using (exists (select 1 from restaurants r where r.id = restaurant_id and r.published));
create policy public_read on creators for select using (published);
create policy public_read on creator_translations for select using (exists (select 1 from creators c where c.id = creator_id and c.published));
create policy public_read on creator_recommendations for select using (published);
create policy public_read on articles for select using (published);
create policy public_read on article_translations for select using (exists (select 1 from articles a where a.id = article_id and a.published));
create policy public_read on article_restaurants for select using (true);
create policy public_read on reviews for select using (status = 'approved');
-- reviews / review_reports / inquiries / analytics_events への書き込みは、
-- 入力検証を行うサーバー（service role、RLS をバイパス）からのみ行う。anon からの insert は許可しない。
