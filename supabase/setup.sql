-- ============================================================
-- ZOON — Supabase setup (schema + RLS + storage + seed data)
-- Generated from content.json — paste this whole file into
-- Supabase Dashboard → SQL Editor → New query → Run.
-- Safe to re-run: seed inserts use ON CONFLICT DO UPDATE.
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- tables ----------
create table if not exists hero_slides (
  id int primary key,
  kr jsonb not null default '{}'::jsonb,
  title jsonb not null default '{}'::jsonb,
  sub jsonb not null default '{}'::jsonb,
  image text
);

create table if not exists stats (
  id int primary key,
  value int not null,
  suffix text default '',
  label jsonb not null default '{}'::jsonb
);

create table if not exists products (
  id text primary key,
  name text not null,
  visc text not null,
  oil_type text not null,
  car_type text[] not null default '{}',
  liters text[] not null default '{}',
  hero boolean not null default false,
  images text[] not null default '{}',
  description jsonb not null default '{}'::jsonb,
  specs jsonb not null default '[]'::jsonb,
  seo_title jsonb not null default '{}'::jsonb,
  seo_description jsonb not null default '{}'::jsonb,
  seo_keywords jsonb not null default '{}'::jsonb,
  sort_order int not null default 0
);

create table if not exists news (
  id text primary key,
  kind text not null default 'article',
  date date not null,
  image text,
  youtube_id text,
  title jsonb not null default '{}'::jsonb,
  excerpt jsonb not null default '{}'::jsonb,
  body jsonb not null default '{}'::jsonb,
  seo_title jsonb not null default '{}'::jsonb,
  seo_description jsonb not null default '{}'::jsonb,
  seo_keywords jsonb not null default '{}'::jsonb
);

create table if not exists team_members (
  id int primary key,
  photo text,
  name jsonb not null default '{}'::jsonb,
  role jsonb not null default '{}'::jsonb,
  kr text
);

create table if not exists settings (
  id int primary key default 1,
  brand_film_id text,
  email text,
  phone text,
  partners_email text,
  address text,
  constraint settings_singleton check (id = 1)
);

create table if not exists cert_oem (
  id int primary key,
  name text not null,
  spec text not null
);
create table if not exists cert_specs (
  id int primary key,
  name text not null,
  description text not null,
  tag text not null
);
create table if not exists cert_cards (
  id int primary key,
  img text not null,
  title text not null,
  description text not null
);

create table if not exists seo_pages (
  page_key text primary key,
  title jsonb not null default '{}'::jsonb,
  description jsonb not null default '{}'::jsonb,
  keywords jsonb not null default '{}'::jsonb,
  noindex boolean not null default false
);

create table if not exists leads (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  name text not null,
  company text default '',
  email text not null,
  phone text default '',
  country text default '',
  message text default '',
  website text default '' -- honeypot field, checked client-side; kept for reference
);

-- ---------- row level security ----------
alter table hero_slides   enable row level security;
alter table stats         enable row level security;
alter table products      enable row level security;
alter table news          enable row level security;
alter table team_members  enable row level security;
alter table settings      enable row level security;
alter table cert_oem      enable row level security;
alter table cert_specs    enable row level security;
alter table cert_cards    enable row level security;
alter table seo_pages     enable row level security;
alter table leads         enable row level security;

drop policy if exists "public read hero_slides"  on hero_slides;
drop policy if exists "public read stats"        on stats;
drop policy if exists "public read products"     on products;
drop policy if exists "public read news"         on news;
drop policy if exists "public read team_members" on team_members;
drop policy if exists "public read settings"     on settings;
drop policy if exists "public read cert_oem"     on cert_oem;
drop policy if exists "public read cert_specs"   on cert_specs;
drop policy if exists "public read cert_cards"   on cert_cards;
drop policy if exists "public read seo_pages"    on seo_pages;
drop policy if exists "public insert leads"      on leads;

create policy "public read hero_slides"  on hero_slides  for select using (true);
create policy "public read stats"        on stats        for select using (true);
create policy "public read products"     on products     for select using (true);
create policy "public read news"         on news         for select using (true);
create policy "public read team_members" on team_members for select using (true);
create policy "public read settings"     on settings     for select using (true);
create policy "public read cert_oem"     on cert_oem     for select using (true);
create policy "public read cert_specs"   on cert_specs   for select using (true);
create policy "public read cert_cards"   on cert_cards   for select using (true);
create policy "public read seo_pages"    on seo_pages    for select using (true);
create policy "public insert leads"      on leads        for insert with check (true);

drop policy if exists "admin all hero_slides"  on hero_slides;
drop policy if exists "admin all stats"        on stats;
drop policy if exists "admin all products"     on products;
drop policy if exists "admin all news"         on news;
drop policy if exists "admin all team_members" on team_members;
drop policy if exists "admin all settings"     on settings;
drop policy if exists "admin all cert_oem"     on cert_oem;
drop policy if exists "admin all cert_specs"   on cert_specs;
drop policy if exists "admin all cert_cards"   on cert_cards;
drop policy if exists "admin all seo_pages"    on seo_pages;
drop policy if exists "admin all leads"        on leads;

create policy "admin all hero_slides"  on hero_slides  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin all stats"        on stats        for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin all products"     on products     for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin all news"         on news         for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin all team_members" on team_members for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin all settings"     on settings     for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin all cert_oem"     on cert_oem     for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin all cert_specs"   on cert_specs   for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin all cert_cards"   on cert_cards   for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin all seo_pages"    on seo_pages    for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "admin all leads"        on leads        for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- ---------- storage bucket for uploaded images ----------
insert into storage.buckets (id, name, public)
values ('zoon-images', 'zoon-images', true)
on conflict (id) do nothing;

drop policy if exists "public read zoon-images"   on storage.objects;
drop policy if exists "admin upload zoon-images"  on storage.objects;
drop policy if exists "admin update zoon-images"  on storage.objects;
drop policy if exists "admin delete zoon-images"  on storage.objects;

create policy "public read zoon-images" on storage.objects for select using (bucket_id = 'zoon-images');
create policy "admin upload zoon-images" on storage.objects for insert with check (bucket_id = 'zoon-images' and auth.role() = 'authenticated');
create policy "admin update zoon-images" on storage.objects for update using (bucket_id = 'zoon-images' and auth.role() = 'authenticated');
create policy "admin delete zoon-images" on storage.objects for delete using (bucket_id = 'zoon-images' and auth.role() = 'authenticated');

-- ============================================================
-- seed data (from content.json)
-- ============================================================

-- hero slides
insert into hero_slides (id, kr, title, sub, image) values (1, $j${"en":"존 모터 오일","ko":"ZOON MOTOR OIL","ru":"존 모터 오일"}$j$::jsonb, $j${"en":"The **Gold Standard**\nof Engine Protection","ko":"엔진 보호의\n**골드 스탠다드**","ru":"**Золотой стандарт**\nзащиты двигателя"}$j$::jsonb, $j${"en":"Premium full-synthetic motor oils engineered in Korea for maximum performance and engine life.","ko":"최고의 성능과 엔진 수명을 위해 한국에서 설계된 프리미엄 합성 엔진오일.","ru":"Премиальные синтетические масла, разработанные в Корее для максимальной производительности и ресурса двигателя."}$j$::jsonb, 'assets/img/banner-1.svg')
  on conflict (id) do update set kr=excluded.kr, title=excluded.title, sub=excluded.sub, image=excluded.image;
insert into hero_slides (id, kr, title, sub, image) values (2, $j${"en":"대한민국 기술력","ko":"KOREAN TECHNOLOGY","ru":"대한민국 기술력"}$j$::jsonb, $j${"en":"Born in Korea.\n**Built for the World.**","ko":"대한민국에서 태어나\n**세계로 갑니다**","ru":"Рождено в Корее.\n**Создано для мира.**"}$j$::jsonb, $j${"en":"Advanced Korean lubricant technology trusted by drivers in 30+ countries.","ko":"30개국 이상의 드라이버가 신뢰하는 한국 윤활유 기술.","ru":"Передовые корейские технологии смазочных материалов, которым доверяют водители в 30+ странах."}$j$::jsonb, 'assets/img/banner-2.svg')
  on conflict (id) do update set kr=excluded.kr, title=excluded.title, sub=excluded.sub, image=excluded.image;
insert into hero_slides (id, kr, title, sub, image) values (3, $j${"en":"레이싱 스피릿","ko":"RACING SPIRIT","ru":"레이싱 스피릿"}$j$::jsonb, $j${"en":"**Race Proven.**\nRoad Perfected.","ko":"**레이스에서 검증**\n도로에서 완성","ru":"**Проверено гонками.**\nСоздано для дорог."}$j$::jsonb, $j${"en":"Formulas tested under extreme racing conditions, refined for your everyday drive.","ko":"극한의 레이싱 환경에서 테스트되고 일상 주행을 위해 완성된 포뮬러.","ru":"Формулы, испытанные в экстремальных гоночных условиях и доведённые до совершенства для повседневной езды."}$j$::jsonb, 'assets/img/banner-3.svg')
  on conflict (id) do update set kr=excluded.kr, title=excluded.title, sub=excluded.sub, image=excluded.image;

-- stats
insert into stats (id, value, suffix, label) values (1, 17, '+', $j${"en":"Years of Expertise","ko":"년의 전문성","ru":"Лет опыта"}$j$::jsonb)
  on conflict (id) do update set value=excluded.value, suffix=excluded.suffix, label=excluded.label;
insert into stats (id, value, suffix, label) values (2, 30, '+', $j${"en":"Export Countries","ko":"수출 국가","ru":"Стран экспорта"}$j$::jsonb)
  on conflict (id) do update set value=excluded.value, suffix=excluded.suffix, label=excluded.label;
insert into stats (id, value, suffix, label) values (3, 48, '', $j${"en":"Product Lines","ko":"제품 라인","ru":"Продуктовых линеек"}$j$::jsonb)
  on conflict (id) do update set value=excluded.value, suffix=excluded.suffix, label=excluded.label;
insert into stats (id, value, suffix, label) values (4, 120, '+', $j${"en":"Global Partners","ko":"글로벌 파트너","ru":"Партнёров в мире"}$j$::jsonb)
  on conflict (id) do update set value=excluded.value, suffix=excluded.suffix, label=excluded.label;

-- products
insert into products (id, name, visc, oil_type, car_type, liters, hero, images, description, specs, seo_title, seo_description, seo_keywords, sort_order)
values ('x9000-0w20', 'ZOON X9000', '0W-20', 'fullsyn', ARRAY['passenger','suv']::text[], ARRAY['1L','4L','6L','200L']::text[], true, ARRAY['assets/img/p1-1.svg','assets/img/p1-2.svg','assets/img/p1-3.svg','assets/img/p1-4.svg']::text[], $j${"en":"Ultra-low viscosity full synthetic oil for modern gasoline and hybrid engines. Maximizes fuel economy while providing outstanding wear protection from cold start to highway speed.","ko":"최신 가솔린 및 하이브리드 엔진을 위한 초저점도 100% 합성유. 냉간 시동부터 고속 주행까지 뛰어난 마모 보호와 함께 연비를 극대화합니다.","ru":"Полностью синтетическое масло сверхнизкой вязкости для современных бензиновых и гибридных двигателей. Максимальная экономия топлива и превосходная защита от износа."}$j$::jsonb, $j$[["API","SP / RC"],["ILSAC","GF-6A"],["SAE","0W-20"],["Viscosity Index","224"],["Flash Point","228 °C"],["Pour Point","-45 °C"]]$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, 0)
on conflict (id) do update set name=excluded.name, visc=excluded.visc, oil_type=excluded.oil_type, car_type=excluded.car_type, liters=excluded.liters, hero=excluded.hero, images=excluded.images, description=excluded.description, specs=excluded.specs, seo_title=excluded.seo_title, seo_description=excluded.seo_description, seo_keywords=excluded.seo_keywords, sort_order=excluded.sort_order;
insert into products (id, name, visc, oil_type, car_type, liters, hero, images, description, specs, seo_title, seo_description, seo_keywords, sort_order)
values ('x9000-5w30', 'ZOON X9000', '5W-30', 'fullsyn', ARRAY['passenger','suv']::text[], ARRAY['1L','4L','6L','200L']::text[], true, ARRAY['assets/img/p2-1.svg','assets/img/p2-2.svg','assets/img/p2-3.svg','assets/img/p2-4.svg']::text[], $j${"en":"Our best-selling full synthetic formula. Advanced Korean additive technology keeps engines clean, quiet and protected under any driving condition.","ko":"가장 사랑받는 100% 합성 포뮬러. 첨단 한국 첨가제 기술이 어떤 주행 조건에서도 엔진을 깨끗하고 조용하게 보호합니다.","ru":"Наш бестселлер — полностью синтетическая формула. Передовые корейские присадки сохраняют двигатель чистым, тихим и защищённым в любых условиях."}$j$::jsonb, $j$[["API","SP"],["ACEA","C3"],["SAE","5W-30"],["Viscosity Index","172"],["Flash Point","232 °C"],["Pour Point","-42 °C"]]$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, 1)
on conflict (id) do update set name=excluded.name, visc=excluded.visc, oil_type=excluded.oil_type, car_type=excluded.car_type, liters=excluded.liters, hero=excluded.hero, images=excluded.images, description=excluded.description, specs=excluded.specs, seo_title=excluded.seo_title, seo_description=excluded.seo_description, seo_keywords=excluded.seo_keywords, sort_order=excluded.sort_order;
insert into products (id, name, visc, oil_type, car_type, liters, hero, images, description, specs, seo_title, seo_description, seo_keywords, sort_order)
values ('x7000-5w40', 'ZOON X7000', '5W-40', 'fullsyn', ARRAY['passenger','suv']::text[], ARRAY['1L','4L','200L']::text[], true, ARRAY['assets/img/p3-1.svg','assets/img/p3-2.svg','assets/img/p3-3.svg','assets/img/p3-4.svg']::text[], $j${"en":"High-performance synthetic oil for turbocharged and high-output engines. Exceptional thermal stability for spirited driving and demanding climates.","ko":"터보차저 및 고출력 엔진용 고성능 합성유. 뛰어난 열 안정성으로 격렬한 주행과 혹독한 기후에 대응합니다.","ru":"Высокоэффективное синтетическое масло для турбированных и мощных двигателей. Исключительная термостабильность для динамичной езды."}$j$::jsonb, $j$[["API","SP / CF"],["ACEA","A3/B4"],["SAE","5W-40"],["Viscosity Index","175"],["Flash Point","236 °C"],["Pour Point","-40 °C"]]$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, 2)
on conflict (id) do update set name=excluded.name, visc=excluded.visc, oil_type=excluded.oil_type, car_type=excluded.car_type, liters=excluded.liters, hero=excluded.hero, images=excluded.images, description=excluded.description, specs=excluded.specs, seo_title=excluded.seo_title, seo_description=excluded.seo_description, seo_keywords=excluded.seo_keywords, sort_order=excluded.sort_order;
insert into products (id, name, visc, oil_type, car_type, liters, hero, images, description, specs, seo_title, seo_description, seo_keywords, sort_order)
values ('x7000-10w40', 'ZOON X7000', '10W-40', 'semisyn', ARRAY['passenger','suv']::text[], ARRAY['1L','4L','5L','200L']::text[], false, ARRAY['assets/img/p4-1.svg','assets/img/p4-2.svg','assets/img/p4-3.svg','assets/img/p4-4.svg']::text[], $j${"en":"Reliable semi-synthetic oil for everyday driving. Balanced protection and value for gasoline, diesel and LPG passenger vehicles with higher mileage.","ko":"일상 주행을 위한 신뢰할 수 있는 부분 합성유. 주행거리가 많은 가솔린, 디젤, LPG 승용차를 위한 균형 잡힌 보호와 가치.","ru":"Надёжная полусинтетика для повседневной езды. Сбалансированная защита для бензиновых, дизельных и LPG авто с большим пробегом."}$j$::jsonb, $j$[["API","SN Plus"],["ACEA","A3/B4"],["SAE","10W-40"],["Viscosity Index","158"],["Flash Point","226 °C"],["Pour Point","-36 °C"]]$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, 3)
on conflict (id) do update set name=excluded.name, visc=excluded.visc, oil_type=excluded.oil_type, car_type=excluded.car_type, liters=excluded.liters, hero=excluded.hero, images=excluded.images, description=excluded.description, specs=excluded.specs, seo_title=excluded.seo_title, seo_description=excluded.seo_description, seo_keywords=excluded.seo_keywords, sort_order=excluded.sort_order;
insert into products (id, name, visc, oil_type, car_type, liters, hero, images, description, specs, seo_title, seo_description, seo_keywords, sort_order)
values ('truckd-15w40', 'ZOON TRUCK-D', '15W-40', 'mineral', ARRAY['commercial']::text[], ARRAY['4L','6L','20L','200L']::text[], true, ARRAY['assets/img/p5-1.svg','assets/img/p5-2.svg','assets/img/p5-3.svg','assets/img/p5-4.svg']::text[], $j${"en":"Heavy-duty diesel engine oil for trucks, buses and construction machinery. Superior soot control and extended drain intervals for hard-working fleets.","ko":"트럭, 버스, 건설기계용 대형 디젤 엔진오일. 뛰어난 그을음 제어와 연장된 교환 주기로 열심히 일하는 차량을 지원합니다.","ru":"Масло для тяжёлых дизельных двигателей грузовиков, автобусов и спецтехники. Превосходный контроль сажи и увеличенные интервалы замены."}$j$::jsonb, $j$[["API","CK-4 / SN"],["ACEA","E9"],["SAE","15W-40"],["Viscosity Index","138"],["Flash Point","230 °C"],["Pour Point","-30 °C"]]$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, 4)
on conflict (id) do update set name=excluded.name, visc=excluded.visc, oil_type=excluded.oil_type, car_type=excluded.car_type, liters=excluded.liters, hero=excluded.hero, images=excluded.images, description=excluded.description, specs=excluded.specs, seo_title=excluded.seo_title, seo_description=excluded.seo_description, seo_keywords=excluded.seo_keywords, sort_order=excluded.sort_order;
insert into products (id, name, visc, oil_type, car_type, liters, hero, images, description, specs, seo_title, seo_description, seo_keywords, sort_order)
values ('motor-10w50', 'ZOON MOTO-R', '10W-50 4T', 'fullsyn', ARRAY['moto']::text[], ARRAY['1L','4L']::text[], false, ARRAY['assets/img/p6-1.svg','assets/img/p6-2.svg','assets/img/p6-3.svg','assets/img/p6-4.svg']::text[], $j${"en":"Full synthetic 4T motorcycle oil with JASO MA2 certification. Crisp clutch engagement, smooth gearbox feel and protection at sustained high RPM.","ko":"JASO MA2 인증 100% 합성 4T 모터사이클 오일. 정확한 클러치 체결, 부드러운 기어박스 감각, 지속적인 고회전 보호.","ru":"Полностью синтетическое мотоциклетное масло 4T с сертификацией JASO MA2. Чёткое сцепление и защита на высоких оборотах."}$j$::jsonb, $j$[["API","SN"],["JASO","MA2"],["SAE","10W-50"],["Viscosity Index","168"],["Flash Point","234 °C"],["Pour Point","-38 °C"]]$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, 5)
on conflict (id) do update set name=excluded.name, visc=excluded.visc, oil_type=excluded.oil_type, car_type=excluded.car_type, liters=excluded.liters, hero=excluded.hero, images=excluded.images, description=excluded.description, specs=excluded.specs, seo_title=excluded.seo_title, seo_description=excluded.seo_description, seo_keywords=excluded.seo_keywords, sort_order=excluded.sort_order;
insert into products (id, name, visc, oil_type, car_type, liters, hero, images, description, specs, seo_title, seo_description, seo_keywords, sort_order)
values ('atf-z6', 'ZOON ATF-Z', 'ATF VI', 'atf', ARRAY['passenger','suv','commercial']::text[], ARRAY['1L','4L','20L']::text[], false, ARRAY['assets/img/p7-1.svg','assets/img/p7-2.svg','assets/img/p7-3.svg','assets/img/p7-4.svg']::text[], $j${"en":"Fully synthetic automatic transmission fluid for 6–10 speed gearboxes. Silky shifts, anti-shudder durability and long fluid life.","ko":"6~10단 변속기용 100% 합성 자동변속기유. 부드러운 변속, 셔더 방지 내구성, 긴 수명.","ru":"Полностью синтетическая жидкость для АКПП с 6–10 передачами. Плавные переключения и долгий срок службы."}$j$::jsonb, $j$[["Type","ATF Dexron VI"],["JASO","1A-LV"],["Viscosity @100°C","5.9 cSt"],["Viscosity Index","152"],["Flash Point","212 °C"],["Pour Point","-48 °C"]]$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, 6)
on conflict (id) do update set name=excluded.name, visc=excluded.visc, oil_type=excluded.oil_type, car_type=excluded.car_type, liters=excluded.liters, hero=excluded.hero, images=excluded.images, description=excluded.description, specs=excluded.specs, seo_title=excluded.seo_title, seo_description=excluded.seo_description, seo_keywords=excluded.seo_keywords, sort_order=excluded.sort_order;
insert into products (id, name, visc, oil_type, car_type, liters, hero, images, description, specs, seo_title, seo_description, seo_keywords, sort_order)
values ('ecoh-0w16', 'ZOON ECO-H', '0W-16', 'fullsyn', ARRAY['passenger']::text[], ARRAY['1L','4L']::text[], false, ARRAY['assets/img/p8-1.svg','assets/img/p8-2.svg','assets/img/p8-3.svg','assets/img/p8-4.svg']::text[], $j${"en":"Next-generation ultra-efficiency oil for the latest hybrid and downsized engines. Designed for maximum fuel savings without compromising protection.","ko":"최신 하이브리드 및 다운사이징 엔진을 위한 차세대 초고효율 오일. 보호 성능 저하 없이 최대 연비 절감을 위해 설계.","ru":"Сверхэффективное масло нового поколения для новейших гибридных двигателей. Максимальная экономия топлива без ущерба для защиты."}$j$::jsonb, $j$[["API","SP / RC"],["ILSAC","GF-6B"],["SAE","0W-16"],["Viscosity Index","230"],["Flash Point","224 °C"],["Pour Point","-46 °C"]]$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, 7)
on conflict (id) do update set name=excluded.name, visc=excluded.visc, oil_type=excluded.oil_type, car_type=excluded.car_type, liters=excluded.liters, hero=excluded.hero, images=excluded.images, description=excluded.description, specs=excluded.specs, seo_title=excluded.seo_title, seo_description=excluded.seo_description, seo_keywords=excluded.seo_keywords, sort_order=excluded.sort_order;

-- news
insert into news (id, kind, date, image, youtube_id, title, excerpt, body, seo_title, seo_description, seo_keywords)
values ('seoul-motor-show-2026', 'article', '2026-06-18', 'assets/img/news-1.svg', null, $j${"en":"ZOON Shines at Seoul Mobility Show 2026","ko":"ZOON, 2026 서울모빌리티쇼에서 빛나다","ru":"ZOON блистает на Seoul Mobility Show 2026"}$j$::jsonb, $j${"en":"Our booth welcomed over 40,000 visitors and unveiled the next-generation X-Series lineup.","ko":"4만 명 이상의 방문객을 맞이하며 차세대 X-시리즈 라인업을 공개했습니다.","ru":"Наш стенд посетили более 40 000 гостей, мы представили линейку X-Series нового поколения."}$j$::jsonb, $j${"en":"ZOON Lubricants made a golden impression at the Seoul Mobility Show 2026, held at KINTEX. Over ten days, more than 40,000 visitors experienced our interactive engine-protection demo and the striking 'Liquid Gold' installation.\n\nThe highlight of the show was the unveiling of the next-generation X-Series — including the new X9000 0W-20 formulated specifically for hybrid powertrains. Journalists from 12 countries attended the launch presentation.\n\nWe thank every visitor, partner and team member who made this show our most successful exhibition to date.","ko":"ZOON 윤활유가 킨텍스에서 열린 2026 서울모빌리티쇼에서 골드 임팩트를 남겼습니다. 열흘 동안 4만 명 이상의 방문객이 인터랙티브 엔진 보호 데모와 '리퀴드 골드' 설치물을 경험했습니다.\n\n이번 쇼의 하이라이트는 하이브리드 파워트레인 전용으로 개발된 새로운 X9000 0W-20을 포함한 차세대 X-시리즈 공개였습니다. 12개국의 기자들이 런칭 발표회에 참석했습니다.\n\n역대 가장 성공적인 전시회를 만들어 주신 모든 방문객, 파트너, 팀원께 감사드립니다.","ru":"ZOON Lubricants произвела золотое впечатление на Seoul Mobility Show 2026 в выставочном центре KINTEX. За десять дней более 40 000 посетителей познакомились с нашей интерактивной демонстрацией защиты двигателя и инсталляцией «Жидкое золото».\n\nГлавным событием стала презентация X-Series нового поколения, включая новый X9000 0W-20, созданный специально для гибридных силовых установок. На презентации присутствовали журналисты из 12 стран.\n\nБлагодарим всех посетителей, партнёров и членов команды за самую успешную выставку в нашей истории."}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb)
on conflict (id) do update set kind=excluded.kind, date=excluded.date, image=excluded.image, youtube_id=excluded.youtube_id, title=excluded.title, excerpt=excluded.excerpt, body=excluded.body, seo_title=excluded.seo_title, seo_description=excluded.seo_description, seo_keywords=excluded.seo_keywords;
insert into news (id, kind, date, image, youtube_id, title, excerpt, body, seo_title, seo_description, seo_keywords)
values ('x9-series-launch', 'video', '2026-05-02', 'assets/img/news-2.svg', 'M7lc1UVf-VE', $j${"en":"New X9 Series — Official Launch Film","ko":"새로운 X9 시리즈 — 공식 런칭 필름","ru":"Новая серия X9 — официальный фильм о запуске"}$j$::jsonb, $j${"en":"Watch the official film introducing our most advanced motor oil formula ever created.","ko":"역대 가장 진보된 엔진오일 포뮬러를 소개하는 공식 필름을 만나보세요.","ru":"Смотрите официальный фильм о самой продвинутой формуле моторного масла в нашей истории."}$j$::jsonb, $j${"en":"The X9 Series represents five years of research at our Seoul R&D center. Every element — from the Group IV base stocks to the proprietary ZDDP-boron additive package — was engineered for one purpose: absolute engine protection.\n\nThe launch film, shot on location at Korea International Circuit, follows a single drop of oil through the heart of a turbocharged engine at 7,000 RPM.","ko":"X9 시리즈는 서울 R&D 센터에서 5년간의 연구 결과입니다. 그룹 IV 기유부터 독자적인 ZDDP-보론 첨가제 패키지까지 모든 요소가 단 하나의 목적, 완벽한 엔진 보호를 위해 설계되었습니다.\n\n코리아 인터내셔널 서킷에서 촬영된 런칭 필름은 7,000 RPM으로 회전하는 터보 엔진의 심장을 통과하는 오일 한 방울을 따라갑니다.","ru":"Серия X9 — результат пяти лет исследований в нашем центре R&D в Сеуле. Каждый элемент — от базовых масел группы IV до фирменного пакета присадок ZDDP-бор — создан с одной целью: абсолютная защита двигателя.\n\nФильм, снятый на трассе Korea International Circuit, следует за каплей масла сквозь сердце турбированного двигателя на 7 000 об/мин."}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb)
on conflict (id) do update set kind=excluded.kind, date=excluded.date, image=excluded.image, youtube_id=excluded.youtube_id, title=excluded.title, excerpt=excluded.excerpt, body=excluded.body, seo_title=excluded.seo_title, seo_description=excluded.seo_description, seo_keywords=excluded.seo_keywords;
insert into news (id, kind, date, image, youtube_id, title, excerpt, body, seo_title, seo_description, seo_keywords)
values ('global-expansion', 'article', '2026-03-21', 'assets/img/news-3.svg', null, $j${"en":"ZOON Expands to Central Asia and the Middle East","ko":"ZOON, 중앙아시아와 중동으로 확장","ru":"ZOON выходит на рынки Центральной Азии и Ближнего Востока"}$j$::jsonb, $j${"en":"New distribution partnerships bring ZOON products to 8 additional countries this year.","ko":"새로운 유통 파트너십으로 올해 8개국에 ZOON 제품이 추가로 공급됩니다.","ru":"Новые дистрибьюторские партнёрства принесут продукцию ZOON ещё в 8 стран в этом году."}$j$::jsonb, $j${"en":"ZOON Lubricants has signed distribution agreements covering Uzbekistan, Kazakhstan, the UAE, Saudi Arabia and four other markets, bringing our global footprint to more than 30 countries.\n\n\"Central Asia is one of the fastest-growing automotive markets in the world, and drivers there demand real quality,\" said our Export Director. \"Korean products have an outstanding reputation in the region — we intend to strengthen it.\"\n\nFirst shipments from Busan port are scheduled for Q3 2026, supported by regional marketing campaigns and technical training programs for partner teams.","ko":"ZOON 윤활유는 우즈베키스탄, 카자흐스탄, UAE, 사우디아라비아 등 8개 시장을 아우르는 유통 계약을 체결하여 글로벌 진출 국가를 30개국 이상으로 확대했습니다.\n\n수출 담당 이사는 \"중앙아시아는 세계에서 가장 빠르게 성장하는 자동차 시장 중 하나이며, 그곳의 운전자들은 진정한 품질을 요구합니다. 한국 제품은 이 지역에서 뛰어난 평판을 갖고 있으며, 우리는 이를 더욱 강화할 것입니다.\"라고 말했습니다.\n\n부산항에서의 첫 선적은 2026년 3분기로 예정되어 있으며, 지역 마케팅 캠페인과 파트너 팀을 위한 기술 교육 프로그램이 함께 지원됩니다.","ru":"ZOON Lubricants подписала дистрибьюторские соглашения, охватывающие Узбекистан, Казахстан, ОАЭ, Саудовскую Аравию и ещё четыре рынка — теперь наша география превышает 30 стран.\n\n«Центральная Азия — один из самых быстрорастущих автомобильных рынков мира, и водители там требуют настоящего качества, — отметил наш директор по экспорту. — Корейская продукция имеет отличную репутацию в регионе, и мы намерены её укрепить».\n\nПервые отгрузки из порта Пусан запланированы на третий квартал 2026 года при поддержке региональных маркетинговых кампаний и программ технического обучения для команд партнёров."}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb)
on conflict (id) do update set kind=excluded.kind, date=excluded.date, image=excluded.image, youtube_id=excluded.youtube_id, title=excluded.title, excerpt=excluded.excerpt, body=excluded.body, seo_title=excluded.seo_title, seo_description=excluded.seo_description, seo_keywords=excluded.seo_keywords;
insert into news (id, kind, date, image, youtube_id, title, excerpt, body, seo_title, seo_description, seo_keywords)
values ('api-sp-certification', 'article', '2026-01-15', 'assets/img/news-4.svg', null, $j${"en":"Full X-Series Line Earns API SP Certification","ko":"X-시리즈 전 라인, API SP 인증 획득","ru":"Вся линейка X-Series получила сертификацию API SP"}$j$::jsonb, $j${"en":"Independent testing confirms our formulas exceed the newest API SP performance standard.","ko":"독립 테스트 결과, 당사 포뮬러가 최신 API SP 성능 기준을 초과하는 것으로 확인되었습니다.","ru":"Независимые испытания подтвердили: наши формулы превосходят новейший стандарт API SP."}$j$::jsonb, $j${"en":"Every product in the ZOON X-Series has been officially licensed under API Service Category SP, the most demanding gasoline engine oil standard, following months of independent laboratory and engine-dynamometer testing.\n\nAPI SP addresses low-speed pre-ignition (LSPI), timing chain wear and turbocharger deposit control — critical protection areas for modern downsized engines.","ko":"ZOON X-시리즈의 모든 제품이 수개월간의 독립 실험실 및 엔진 다이나모미터 테스트를 거쳐 가장 까다로운 가솔린 엔진오일 기준인 API SP 서비스 카테고리 라이선스를 공식 취득했습니다.\n\nAPI SP는 저속 조기 점화(LSPI), 타이밍 체인 마모, 터보차저 침전물 제어 등 최신 다운사이징 엔진의 핵심 보호 영역을 다룹니다.","ru":"Каждый продукт серии ZOON X-Series официально лицензирован по категории API SP — самому строгому стандарту масел для бензиновых двигателей — после многомесячных независимых лабораторных и стендовых испытаний.\n\nAPI SP охватывает защиту от преждевременного зажигания на низких оборотах (LSPI), износа цепи ГРМ и отложений в турбокомпрессоре — критические зоны для современных двигателей."}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb)
on conflict (id) do update set kind=excluded.kind, date=excluded.date, image=excluded.image, youtube_id=excluded.youtube_id, title=excluded.title, excerpt=excluded.excerpt, body=excluded.body, seo_title=excluded.seo_title, seo_description=excluded.seo_description, seo_keywords=excluded.seo_keywords;
insert into news (id, kind, date, image, youtube_id, title, excerpt, body, seo_title, seo_description, seo_keywords)
values ('factory-tour', 'video', '2025-11-08', 'assets/img/news-5.svg', 'M7lc1UVf-VE', $j${"en":"Inside Our Blending Facility — Factory Tour","ko":"블렌딩 시설 내부 — 팩토리 투어","ru":"Внутри нашего завода — видеоэкскурсия"}$j$::jsonb, $j${"en":"Take a 4K tour through the automated production lines where every bottle of ZOON is born.","ko":"모든 ZOON 제품이 탄생하는 자동화 생산 라인을 4K 영상으로 둘러보세요.","ru":"Совершите 4K-тур по автоматизированным линиям, где рождается каждая бутылка ZOON."}$j$::jsonb, $j${"en":"From base-oil intake to the final holographic seal, our facility runs a fully automated, ISO 9001-certified production process with laboratory checks at seven stages.\n\nThis film shows the journey of a single batch: blending, quality control, bottling and palletizing — all in under six hours.","ko":"기유 입고부터 최종 홀로그램 씰까지, 당사 시설은 7단계 실험실 검사를 갖춘 완전 자동화된 ISO 9001 인증 생산 공정을 운영합니다.\n\n이 영상은 블렌딩, 품질 관리, 병입, 팔레타이징까지 단 6시간 만에 완료되는 하나의 배치 여정을 보여줍니다.","ru":"От приёмки базового масла до финальной голографической пломбы — наш завод работает по полностью автоматизированному процессу, сертифицированному по ISO 9001, с лабораторным контролем на семи этапах.\n\nЭтот фильм показывает путь одной партии: смешивание, контроль качества, розлив и паллетирование — всё менее чем за шесть часов."}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb)
on conflict (id) do update set kind=excluded.kind, date=excluded.date, image=excluded.image, youtube_id=excluded.youtube_id, title=excluded.title, excerpt=excluded.excerpt, body=excluded.body, seo_title=excluded.seo_title, seo_description=excluded.seo_description, seo_keywords=excluded.seo_keywords;

-- team
insert into team_members (id, photo, name, role, kr) values (1, 'assets/img/team-1.svg', $j${"en":"Kim Joon-ho","ko":"김준호","ru":"Ким Джун-хо"}$j$::jsonb, $j${"en":"Chief Executive Officer","ko":"대표이사","ru":"Генеральный директор"}$j$::jsonb, '대표이사')
  on conflict (id) do update set photo=excluded.photo, name=excluded.name, role=excluded.role, kr=excluded.kr;
insert into team_members (id, photo, name, role, kr) values (2, 'assets/img/team-2.svg', $j${"en":"Song Min-ji","ko":"송민지","ru":"Сон Мин-джи"}$j$::jsonb, $j${"en":"Head of R&D","ko":"연구개발 총괄","ru":"Руководитель R&D"}$j$::jsonb, '연구개발 총괄')
  on conflict (id) do update set photo=excluded.photo, name=excluded.name, role=excluded.role, kr=excluded.kr;
insert into team_members (id, photo, name, role, kr) values (3, 'assets/img/team-3.svg', $j${"en":"Han Li-na","ko":"한리나","ru":"Хан Ли-на"}$j$::jsonb, $j${"en":"Export Director","ko":"수출 이사","ru":"Директор по экспорту"}$j$::jsonb, '수출 이사')
  on conflict (id) do update set photo=excluded.photo, name=excluded.name, role=excluded.role, kr=excluded.kr;
insert into team_members (id, photo, name, role, kr) values (4, 'assets/img/team-4.svg', $j${"en":"David Park","ko":"박다윗","ru":"Дэвид Пак"}$j$::jsonb, $j${"en":"Marketing Director","ko":"마케팅 이사","ru":"Директор по маркетингу"}$j$::jsonb, '마케팅 이사')
  on conflict (id) do update set photo=excluded.photo, name=excluded.name, role=excluded.role, kr=excluded.kr;

-- settings (single row)
insert into settings (id, brand_film_id, email, phone, partners_email, address)
values (1, 'M7lc1UVf-VE', 'info@zoonoil.kr', '+82 2 555 0142', 'partners@zoonoil.kr', '42 Teheran-ro, Gangnam-gu,
Seoul, South Korea')
on conflict (id) do update set brand_film_id=excluded.brand_film_id, email=excluded.email, phone=excluded.phone, partners_email=excluded.partners_email, address=excluded.address;

-- certifications: OEM approvals
insert into cert_oem (id, name, spec) values (1, 'MERCEDES-BENZ', 'MB 229.5')
  on conflict (id) do update set name=excluded.name, spec=excluded.spec;
insert into cert_oem (id, name, spec) values (2, 'VOLKSWAGEN', 'VW 502.00 / 505.00')
  on conflict (id) do update set name=excluded.name, spec=excluded.spec;
insert into cert_oem (id, name, spec) values (3, 'BMW', 'Longlife-01')
  on conflict (id) do update set name=excluded.name, spec=excluded.spec;
insert into cert_oem (id, name, spec) values (4, 'RENAULT', 'RN 0700 / 0710')
  on conflict (id) do update set name=excluded.name, spec=excluded.spec;
insert into cert_oem (id, name, spec) values (5, 'GM', 'dexos1™ Gen 3')
  on conflict (id) do update set name=excluded.name, spec=excluded.spec;

-- certifications: specs
insert into cert_specs (id, name, description, tag) values (1, 'API SP / SN Plus', 'American Petroleum Institute — latest gasoline engine oil category with LSPI protection.', 'Gasoline')
  on conflict (id) do update set name=excluded.name, description=excluded.description, tag=excluded.tag;
insert into cert_specs (id, name, description, tag) values (2, 'API CK-4', 'Heavy-duty diesel engine oil category for on- and off-highway applications.', 'Diesel')
  on conflict (id) do update set name=excluded.name, description=excluded.description, tag=excluded.tag;
insert into cert_specs (id, name, description, tag) values (3, 'ACEA A3/B4, C3', 'European performance sequences for high-performance and catalyst-compatible oils.', 'Europe')
  on conflict (id) do update set name=excluded.name, description=excluded.description, tag=excluded.tag;
insert into cert_specs (id, name, description, tag) values (4, 'ILSAC GF-6A / GF-6B', 'Fuel-economy focused standard for modern gasoline and hybrid engines.', 'Fuel Economy')
  on conflict (id) do update set name=excluded.name, description=excluded.description, tag=excluded.tag;
insert into cert_specs (id, name, description, tag) values (5, 'JASO MA2 / 1A-LV', 'Japanese standards for 4T motorcycle oils and low-viscosity ATFs.', 'Moto / ATF')
  on conflict (id) do update set name=excluded.name, description=excluded.description, tag=excluded.tag;

-- certifications: cards
insert into cert_cards (id, img, title, description) values (1, 'assets/img/cert-api.svg', 'API Licensed', 'Engine Oil Licensing & Certification System (EOLCS)')
  on conflict (id) do update set img=excluded.img, title=excluded.title, description=excluded.description;
insert into cert_cards (id, img, title, description) values (2, 'assets/img/cert-acea.svg', 'ACEA Compliant', 'European Automobile Manufacturers'' Association sequences')
  on conflict (id) do update set img=excluded.img, title=excluded.title, description=excluded.description;
insert into cert_cards (id, img, title, description) values (3, 'assets/img/cert-ilsac.svg', 'ILSAC Certified', 'International Lubricant Standardization and Approval Committee')
  on conflict (id) do update set img=excluded.img, title=excluded.title, description=excluded.description;
insert into cert_cards (id, img, title, description) values (4, 'assets/img/cert-iso.svg', 'ISO 9001:2015', 'Certified quality management system for production')
  on conflict (id) do update set img=excluded.img, title=excluded.title, description=excluded.description;
insert into cert_cards (id, img, title, description) values (5, 'assets/img/cert-jaso.svg', 'JASO Registered', 'Japanese Automotive Standards Organization — MA2 list')
  on conflict (id) do update set img=excluded.img, title=excluded.title, description=excluded.description;
insert into cert_cards (id, img, title, description) values (6, 'assets/img/cert-kolas.svg', 'KOLAS Tested', 'Korea Laboratory Accreditation Scheme — KS M 2121')
  on conflict (id) do update set img=excluded.img, title=excluded.title, description=excluded.description;

-- per-page SEO
insert into seo_pages (page_key, title, description, keywords, noindex) values ('home', $j${"en":"ZOON Motor Oil — Premium Korean Lubricants | 존 모터 오일","ko":"ZOON 모터 오일 — 프리미엄 한국 윤활유 | 존 모터 오일","ru":"ZOON Motor Oil — Премиальные корейские масла | 존 모터 오일"}$j$::jsonb, $j${"en":"ZOON — premium Korean motor oil brand. Full synthetic engine oils engineered in Seoul, trusted in 30+ countries.","ko":"ZOON — 프리미엄 한국 엔진오일 브랜드. 서울에서 설계되어 30개국 이상에서 신뢰받는 100% 합성 엔진오일.","ru":"ZOON — премиальный корейский бренд моторных масел. Полностью синтетические масла из Сеула, которым доверяют в 30+ странах."}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, false)
  on conflict (page_key) do update set title=excluded.title, description=excluded.description, keywords=excluded.keywords, noindex=excluded.noindex;
insert into seo_pages (page_key, title, description, keywords, noindex) values ('about', $j${"en":"About ZOON — Korean Motor Oil Company | 회사소개","ko":"ZOON 소개 — 한국 윤활유 기업 | 회사소개","ru":"О компании ZOON — корейский производитель масел | 회사소개"}$j$::jsonb, $j${"en":"A Korean lubricant house obsessed with purity, precision and performance since 2009.","ko":"2009년부터 순도, 정밀함, 성능에 집착해온 한국 윤활유 하우스.","ru":"Корейский производитель смазочных материалов, одержимый чистотой, точностью и производительностью с 2009 года."}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, false)
  on conflict (page_key) do update set title=excluded.title, description=excluded.description, keywords=excluded.keywords, noindex=excluded.noindex;
insert into seo_pages (page_key, title, description, keywords, noindex) values ('catalogue', $j${"en":"Product Catalogue — ZOON Motor Oil | 제품 카탈로그","ko":"제품 카탈로그 — ZOON 모터 오일","ru":"Каталог продукции — ZOON Motor Oil | 제품 카탈로그"}$j$::jsonb, $j${"en":"Our complete range of Korean premium lubricants. Click any product for full specifications.","ko":"한국 프리미엄 윤활유 전체 라인업. 제품을 클릭하면 상세 규격을 볼 수 있습니다.","ru":"Полная линейка корейских премиальных масел. Нажмите на продукт для просмотра характеристик."}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, false)
  on conflict (page_key) do update set title=excluded.title, description=excluded.description, keywords=excluded.keywords, noindex=excluded.noindex;
insert into seo_pages (page_key, title, description, keywords, noindex) values ('news', $j${"en":"News — ZOON Motor Oil | 뉴스","ko":"뉴스 — ZOON 모터 오일","ru":"Новости — ZOON Motor Oil | 뉴스"}$j$::jsonb, $j${"en":"Product launches, events and stories from the world of ZOON.","ko":"ZOON의 제품 출시, 이벤트, 스토리.","ru":"Запуски продуктов, события и истории из мира ZOON."}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, false)
  on conflict (page_key) do update set title=excluded.title, description=excluded.description, keywords=excluded.keywords, noindex=excluded.noindex;
insert into seo_pages (page_key, title, description, keywords, noindex) values ('partnership', $j${"en":"Become a Partner — ZOON Motor Oil | 파트너십","ko":"파트너 되기 — ZOON 모터 오일","ru":"Станьте партнёром — ZOON Motor Oil | 파트너십"}$j$::jsonb, $j${"en":"Distribute a premium Korean brand with strong margins, full marketing support and a dedicated export team.","ko":"높은 마진, 풀 마케팅 지원, 전담 수출팀과 함께 프리미엄 한국 브랜드를 유통하세요.","ru":"Дистрибуция премиального корейского бренда: высокая маржа, полная маркетинговая поддержка и выделенная экспортная команда."}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, false)
  on conflict (page_key) do update set title=excluded.title, description=excluded.description, keywords=excluded.keywords, noindex=excluded.noindex;
insert into seo_pages (page_key, title, description, keywords, noindex) values ('certifications', $j${"en":"Certifications — ZOON Motor Oil | 인증","ko":"인증 — ZOON 모터 오일","ru":"Сертификаты — ZOON Motor Oil | 인증"}$j$::jsonb, $j${"en":"Every ZOON product is tested and certified against the world's most demanding standards.","ko":"모든 ZOON 제품은 세계에서 가장 엄격한 기준으로 테스트되고 인증됩니다.","ru":"Каждый продукт ZOON протестирован и сертифицирован по самым строгим мировым стандартам."}$j$::jsonb, $j${"en":"","ko":"","ru":""}$j$::jsonb, false)
  on conflict (page_key) do update set title=excluded.title, description=excluded.description, keywords=excluded.keywords, noindex=excluded.noindex;
