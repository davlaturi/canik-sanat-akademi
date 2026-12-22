-- Canik Sanat Akademi — Supabase Production Migration (Schema + RLS + RPCs + Storage)
-- Run this entire script once in the Supabase SQL Editor.

create schema if not exists academy;
set search_path = academy, public;

create table if not exists academy.profiles(
  id uuid primary key default gen_random_uuid(),
  login text not null unique,
  name text not null,
  role text not null check(role in ('admin','teacher','family'))
);

create table if not exists academy.teachers(
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references academy.profiles,
  name text not null unique,
  bio text not null default '',
  media text not null default '',
  published boolean not null default false
);

create table if not exists academy.programs(
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  ages text not null,
  mode text not null check(mode in ('Birebir','Grup','Birebir ve grup')),
  minutes int not null check(minutes between 5 and 480)
);

create table if not exists academy.teacher_programs(
  teacher uuid references academy.teachers on delete cascade,
  program uuid references academy.programs on delete cascade,
  primary key(teacher, program)
);

create table if not exists academy.students(
  id uuid primary key default gen_random_uuid(),
  name text not null,
  program uuid not null references academy.programs,
  level text not null,
  phone text not null default '',
  email text not null default '',
  guardian_name text not null default '',
  photo_consent boolean not null default false,
  active boolean not null default true
);

create table if not exists academy.staff_students(
  teacher uuid references academy.teachers on delete cascade,
  student uuid references academy.students on delete cascade,
  primary key(teacher, student)
);

create table if not exists academy.student_access(
  profile uuid references academy.profiles on delete cascade,
  student uuid references academy.students on delete cascade,
  primary key(profile, student)
);

create table if not exists academy.rooms(
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  capacity int not null check(capacity between 1 and 100)
);

create table if not exists academy.settings(
  id int primary key check(id=1),
  wa text not null default '',
  address text not null default '',
  map_url text not null default '',
  notice text not null default '',
  notice_version int not null default 1,
  hours int not null default 24 check(hours between 0 and 720),
  memo text not null default ''
);
insert into academy.settings(id) values(1) on conflict(id) do nothing;

create table if not exists academy.content(
  id uuid primary key default gen_random_uuid(),
  kind text not null check(kind in ('event','gallery','faq')),
  title text not null,
  body text not null,
  media text not null default '',
  created timestamptz not null default now()
);
alter table academy.content add column if not exists created timestamptz not null default now();

create table if not exists academy.applications(
  id uuid primary key default gen_random_uuid(),
  created timestamptz not null default now(),
  name text not null,
  contact text not null,
  age int not null check(age between 1 and 110),
  program uuid not null references academy.programs,
  availability text not null,
  notice_version int not null,
  notice_text text not null,
  photo_consent boolean not null,
  status text not null default 'Yeni'
);

create table if not exists academy.series(
  id uuid primary key default gen_random_uuid(),
  frequency text not null,
  until_date date not null
);

create table if not exists academy.sessions(
  id uuid primary key default gen_random_uuid(),
  series uuid references academy.series,
  program uuid not null references academy.programs,
  teacher uuid not null references academy.teachers,
  room uuid not null references academy.rooms,
  starts timestamptz not null,
  ends timestamptz not null check(ends > starts),
  capacity int not null check(capacity > 0),
  topic text not null default '',
  cancelled boolean not null default false
);
create index if not exists sessions_period on academy.sessions(starts, ends);

create table if not exists academy.participants(
  session uuid references academy.sessions on delete cascade,
  student uuid references academy.students on delete cascade,
  cancelled_at timestamptz,
  attendance text check(attendance in ('Katıldı','Katılmadı','İzinli')),
  primary key(session, student)
);

create table if not exists academy.credits(
  id uuid primary key default gen_random_uuid(),
  source uuid not null,
  student uuid not null,
  issued timestamptz not null default now(),
  used_session uuid references academy.sessions,
  policy_hours int not null,
  unique(source, student),
  foreign key(source, student) references academy.participants(session, student)
);

create table if not exists academy.progress(
  id uuid primary key default gen_random_uuid(),
  student uuid not null references academy.students on delete cascade,
  author uuid references academy.teachers,
  kind text not null check(kind in ('Ödev','Ders özeti','Özel not','Repertuvar','Materyal')),
  title text not null,
  note text not null default '',
  due date,
  bpm int check(bpm between 20 and 400),
  stage text not null default '' check(stage in ('','Çalışılıyor','Prova','Sahneye Hazır','Tamamlandı')),
  done boolean not null default false,
  created timestamptz not null default now(),
  visible boolean not null default true,
  check(kind != 'Özel not' or not visible)
);

create table if not exists academy.materials(
  entry uuid primary key references academy.progress on delete cascade,
  filename text not null,
  mime text not null,
  bytes bytea,
  storage_path text not null default ''
);
alter table academy.materials alter column bytes drop not null;
alter table academy.materials add column if not exists storage_path text not null default '';

create table if not exists academy.annual_plans(
  id uuid primary key default gen_random_uuid(),
  student uuid not null references academy.students on delete cascade,
  title text not null,
  start_date date not null,
  end_date date not null check(end_date >= start_date)
);

create table if not exists academy.goals(
  id uuid primary key default gen_random_uuid(),
  plan uuid not null references academy.annual_plans on delete cascade,
  title text not null,
  done boolean not null default false
);

create table if not exists academy.notifications(
  id uuid primary key default gen_random_uuid(),
  student uuid not null references academy.students on delete cascade,
  dedupe text unique not null,
  kind text not null,
  message text not null,
  deliver_at timestamptz not null,
  session uuid references academy.sessions
);

create table if not exists academy.deliveries(
  event uuid references academy.notifications on delete cascade,
  recipient uuid references academy.profiles on delete cascade,
  channel text not null default 'panel',
  delivered_at timestamptz not null default now(),
  primary key(event, recipient, channel)
);

-- Helper Security Functions (Supabase auth.uid() backed)
create or replace function academy.viewer_id() returns uuid
language sql stable as $$ select auth.uid() $$;

create or replace function academy.is_admin() returns boolean
language sql stable security definer set search_path = academy, pg_catalog as $$
  select exists(select 1 from academy.profiles where id = auth.uid() and role = 'admin')
$$;

create or replace function academy.is_staff() returns boolean
language sql stable security definer set search_path = academy, pg_catalog as $$
  select exists(select 1 from academy.profiles where id = auth.uid() and role in ('admin','teacher'))
$$;

create or replace function academy.teaches(s uuid) returns boolean
language sql stable security definer set search_path = academy, pg_catalog as $$
  select exists(
    select 1 from academy.staff_students a
    join academy.teachers t on t.id = a.teacher
    where t.profile_id = auth.uid() and a.student = s
  )
$$;

create or replace function academy.can_view_student(s uuid) returns boolean
language sql stable security definer set search_path = academy, pg_catalog as $$
  select academy.is_admin()
    or academy.teaches(s)
    or exists(select 1 from academy.student_access where profile = auth.uid() and student = s)
$$;

-- Enable RLS on all academy tables
do $$
declare r record;
begin
  for r in select tablename from pg_tables where schemaname = 'academy' loop
    execute format('alter table academy.%I enable row level security', r.tablename);
  end loop;
end$$;

-- Seed Initial Production Data (Idempotent)
do $$
declare
  p_resim uuid;
begin
  insert into academy.programs(name, ages, mode, minutes) values
    ('Piyano',  '+6 yaş', 'Birebir', 60),
    ('Keman',   '+6 yaş', 'Birebir', 60),
    ('Gitar',   '+6 yaş', 'Birebir ve grup', 60),
    ('Bağlama', '+6 yaş', 'Birebir ve grup', 60),
    ('Şan',     '+6 yaş', 'Birebir', 60),
    ('Flüt',    '+6 yaş', 'Birebir', 60),
    ('Çello',   '+6 yaş', 'Birebir', 60),
    ('Davul',   '+6 yaş', 'Birebir', 60),
    ('Ney',     '+6 yaş', 'Birebir', 60),
    ('Kanun',   '+6 yaş', 'Birebir', 60),
    ('Ud',      '+6 yaş', 'Birebir', 60),
    ('Resim',   '+6 yaş', 'Birebir ve grup', 60)
  on conflict(name) do nothing;

  insert into academy.rooms(name, capacity) values
    ('Piyano Salonu', 2),
    ('Yaylılar Atölyesi', 4),
    ('Akustik Stüdyo', 5),
    ('Ritim & Nefesliler Odası', 3),
    ('Resim Atölyesi', 8)
  on conflict(name) do nothing;

  insert into academy.teachers(name, bio, published) values
    ('Suna Alan',            'Görsel Sanatlar',  true),
    ('Özgür Feryat Şenocak', 'Müzik Öğretmeni',  true),
    ('Kübra Koçyiğit',       'Müzik Öğretmeni',  true),
    ('Mehmet Ali Erdoğan',   'Müzik Öğretmeni',  true),
    ('Tuba Eroğlu',          'Görsel Sanatlar',  true)
  on conflict(name) do nothing;

  select id into p_resim from academy.programs where name = 'Resim';
  if p_resim is not null then
    insert into academy.teacher_programs(teacher, program)
    select t.id, p_resim from academy.teachers t where t.name in ('Suna Alan','Tuba Eroğlu')
    on conflict do nothing;
  end if;

  update academy.settings
  set wa = case when wa = '' then 'https://wa.me/message/RNFDSIGIQPIOC1' else wa end,
      address = case when address = '' then 'Canik Sanat Akademi C.S.A., Hasköy, 55080 Canik/Samsun' else address end,
      map_url = case when map_url = '' then 'https://maps.app.goo.gl/JCeW9DD81Q1VcMvL6?g_st=aw' else map_url end
  where id = 1;

  if not exists(select 1 from academy.content limit 1) then
    insert into academy.content(kind, title, body, media) values
      ('event', 'Yeni Dönem Müzik ve Resim Kayıtları', '+6 yaş tüm öğrencilerimiz için 60 dakikalık birebir ve grup müzik kursları ile resim atölyesi kayıtlarımız devam ediyor. Bilgi ve kayıt için WhatsApp hattımızdan bize ulaşabilirsiniz.', ''),
      ('event', 'Atölye ve Dinleti Paylaşımları', 'Kurs duyurularımız, öğrenci dinletileri, sergi tarihleri ve etkinlik fotoğraflarımız düzenli olarak bu alanda paylaşılacaktır.', 'prova.webp'),
      ('faq',   'Derslere nasıl kayıt olabilirim?', 'WhatsApp hattımız üzerinden doğrudan bilgi alıp kayıt oluşturabilirsiniz.', ''),
      ('faq',   'Yaş grubu ve ders süreleri nasıldır?', 'Tüm müzik ve resim kurslarımız +6 yaş için uygundur ve her ders 60 dakika sürer.', '');
  end if;
end$$;

-- =====================================================================
-- PUBLIC RPC API (called from frontend via supabase.rpc(...))
-- =====================================================================

create or replace function public.csa_public() returns jsonb
language sql stable security definer set search_path = academy, public, pg_catalog as $$
  select jsonb_build_object(
    'programs', coalesce((select jsonb_agg(p order by p.name) from academy.programs p), '[]'::jsonb),
    'teachers', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', t.id, 'name', t.name, 'bio', t.bio, 'media', t.media,
        'programs', coalesce(array(select pr.name from academy.teacher_programs tp join academy.programs pr on pr.id = tp.program where tp.teacher = t.id order by pr.name), array[]::text[])
      ) order by t.name)
      from academy.teachers t where t.published
    ), '[]'::jsonb),
    'content', coalesce((select jsonb_agg(c order by c.created desc, c.title) from academy.content c), '[]'::jsonb),
    'settings', (select jsonb_build_object('wa', s.wa, 'address', s.address, 'map_url', s.map_url, 'notice', s.notice, 'notice_version', s.notice_version) from academy.settings s where s.id = 1)
  )
$$;

create or replace function public.csa_me() returns jsonb
language plpgsql stable security definer set search_path = academy, public, pg_catalog as $$
declare
  u record;
begin
  if auth.uid() is null then
    return jsonb_build_object('user', null, 'setup', false);
  end if;
  select id, name, role, login into u from academy.profiles where id = auth.uid();
  if not found then
    return jsonb_build_object('user', null, 'setup', false);
  end if;
  return jsonb_build_object('user', to_jsonb(u), 'setup', false);
end
$$;

create or replace function public.csa_panel() returns jsonb
language plpgsql security definer set search_path = academy, public, pg_catalog as $$
declare
  u record;
  s_ids uuid[];
  sess_ids uuid[];
  plan_ids uuid[];
  res jsonb;
begin
  if auth.uid() is null then
    raise exception 'Oturum açın.';
  end if;
  select id, name, role, login into u from academy.profiles where id = auth.uid();
  if not found then
    raise exception 'Profil bulunamadı. Yöneticiye başvurun.';
  end if;

  -- Deliver due notifications
  insert into academy.deliveries(event, recipient)
  select n.id, a.profile
  from academy.notifications n
  join academy.student_access a on a.student = n.student
  where n.deliver_at <= now()
  on conflict do nothing;

  select coalesce(array_agg(s.id order by s.name), array[]::uuid[]) into s_ids
  from academy.students s
  where u.role = 'admin'
     or exists(select 1 from academy.staff_students a join academy.teachers t on t.id = a.teacher where a.student = s.id and t.profile_id = u.id)
     or exists(select 1 from academy.student_access a where a.student = s.id and a.profile = u.id);

  select coalesce(array_agg(s.id order by s.starts), array[]::uuid[]) into sess_ids
  from academy.sessions s
  join academy.teachers t on t.id = s.teacher
  where u.role = 'admin'
     or t.profile_id = u.id
     or (u.role = 'family' and exists(select 1 from academy.participants a where a.session = s.id and a.student = any(s_ids)));

  select coalesce(array_agg(p.id), array[]::uuid[]) into plan_ids
  from academy.annual_plans p where p.student = any(s_ids);

  res := jsonb_build_object(
    'u', to_jsonb(u),
    'students', coalesce((select jsonb_agg(s order by s.name) from academy.students s where s.id = any(s_ids)), '[]'::jsonb),
    'sessions', coalesce((
      select jsonb_agg(to_jsonb(s) || jsonb_build_object('teacher_name', t.name, 'room_name', r.name, 'program_name', p.name) order by s.starts)
      from academy.sessions s
      join academy.teachers t on t.id = s.teacher
      join academy.programs p on p.id = s.program
      join academy.rooms r on r.id = s.room
      where s.id = any(sess_ids)
    ), '[]'::jsonb),
    'participants', coalesce((select jsonb_agg(p) from academy.participants p where p.session = any(sess_ids) and p.student = any(s_ids)), '[]'::jsonb),
    'plans', coalesce((select jsonb_agg(p order by p.start_date desc) from academy.annual_plans p where p.id = any(plan_ids)), '[]'::jsonb),
    'goals', coalesce((select jsonb_agg(g order by g.id) from academy.goals g where g.plan = any(plan_ids)), '[]'::jsonb),
    'progress', coalesce((
      select jsonb_agg(to_jsonb(e) || jsonb_build_object('filename', m.filename) order by e.created desc)
      from academy.progress e
      left join academy.materials m on m.entry = e.id
      where e.student = any(s_ids)
        and (u.role = 'admin' or e.visible or (u.role = 'teacher' and e.author in (select id from academy.teachers where profile_id = u.id)))
    ), '[]'::jsonb),
    'credits', coalesce((
      select jsonb_agg(to_jsonb(c) || jsonb_build_object('program', s.program))
      from academy.credits c join academy.sessions s on s.id = c.source
      where c.student = any(s_ids)
    ), '[]'::jsonb),
    'notifications', coalesce((
      select jsonb_agg(n order by n.deliver_at desc)
      from academy.notifications n
      where n.student = any(s_ids) and n.deliver_at <= now()
        and (u.role != 'family' or exists(select 1 from academy.deliveries d where d.event = n.id and d.recipient = u.id))
    ), '[]'::jsonb),
    'programs', coalesce((select jsonb_agg(p order by p.name) from academy.programs p), '[]'::jsonb),
    'assignments', coalesce((
      select jsonb_agg(jsonb_build_object(
        'student', a.student, 'teacher_id', t.id, 'teacher_name', t.name, 'teacher_bio', t.bio,
        'teacher_programs', coalesce(array(select pr.name from academy.teacher_programs tp join academy.programs pr on pr.id = tp.program where tp.teacher = t.id), array[]::text[])
      ) order by t.name)
      from academy.staff_students a join academy.teachers t on t.id = a.teacher
      where a.student = any(s_ids)
    ), '[]'::jsonb)
  );

  if u.role != 'family' then
    res := res || jsonb_build_object(
      'teachers', coalesce((
        select jsonb_agg(to_jsonb(t) || jsonb_build_object('program_ids', coalesce(array(select tp.program from academy.teacher_programs tp where tp.teacher = t.id), array[]::uuid[])) order by t.name)
        from academy.teachers t where u.role = 'admin' or t.profile_id = u.id
      ), '[]'::jsonb),
      'rooms', coalesce((select jsonb_agg(r order by r.name) from academy.rooms r), '[]'::jsonb),
      'settings', (select to_jsonb(s) from academy.settings s where s.id = 1),
      'content', coalesce((select jsonb_agg(c order by c.created desc, c.title) from academy.content c), '[]'::jsonb)
    );
  end if;

  if u.role = 'admin' then
    res := res || jsonb_build_object(
      'accounts', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'login', p.login, 'name', p.name, 'role', p.role) order by p.name) from academy.profiles p), '[]'::jsonb),
      'applications', coalesce((select jsonb_agg(a order by a.created desc) from academy.applications a), '[]'::jsonb),
      'links', coalesce((select jsonb_agg(l) from academy.student_access l), '[]'::jsonb)
    );
  end if;

  return res;
end
$$;

create or replace function public.csa_trial(v jsonb) returns jsonb
language plpgsql security definer set search_path = academy, public, pg_catalog as $$
declare
  s record;
begin
  select notice, notice_version into s from academy.settings where id = 1;
  if coalesce((v->>'ack')::boolean, false) is not true or s.notice = '' or coalesce((v->>'version')::int, -1) != s.notice_version then
    raise exception 'Güncel aydınlatma metnini okuyup onaylayın.';
  end if;
  insert into academy.applications(name, contact, age, program, availability, notice_version, notice_text, photo_consent)
  values(
    trim(v->>'name'), trim(v->>'contact'), (v->>'age')::int, (v->>'program')::uuid,
    trim(v->>'availability'), s.notice_version, s.notice, coalesce((v->>'photo')::boolean, false)
  );
  return jsonb_build_object('ok', true);
end
$$;

create or replace function public.csa_material_info(entry_id uuid) returns jsonb
language plpgsql stable security definer set search_path = academy, public, pg_catalog as $$
declare
  u record;
  e_rec record;
  m_rec record;
begin
  if auth.uid() is null then raise exception 'Oturum açın.'; end if;
  select id, role into u from academy.profiles where id = auth.uid();
  if not found then raise exception 'Yetkisiz.'; end if;
  select p.student, p.visible, t.profile_id into e_rec
  from academy.progress p left join academy.teachers t on t.id = p.author where p.id = entry_id;
  if not found then raise exception 'Dosya bulunamadı.'; end if;
  if not academy.can_view_student(e_rec.student) then raise exception 'Öğrenciye erişim yok.'; end if;
  if not (u.role = 'admin' or e_rec.visible or (u.role = 'teacher' and e_rec.profile_id = u.id)) then
    raise exception 'Erişim yok.';
  end if;
  select filename, mime, storage_path into m_rec from academy.materials where entry = entry_id;
  if not found then raise exception 'Dosya bulunamadı.'; end if;
  return jsonb_build_object('filename', m_rec.filename, 'mime', m_rec.mime, 'storage_path', m_rec.storage_path);
end
$$;

create or replace function public.csa_command(op text, v jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = academy, public, pg_catalog as $$
declare
  u record;
  my_teacher_id uuid;
  rec record;
  sid uuid;
  pid uuid;
  eid uuid;
  arr_students uuid[];
  dates timestamptz[];
  d_base date;
  d_until date;
  d_cur date;
  t_str text;
  st timestamptz;
  en timestamptz;
  mins int;
  cap int;
  series_id uuid;
  created_ids uuid[] := array[]::uuid[];
  n int;
  g_line text;
  eligible boolean;
  hrs int;
  wa_raw text;
  wa_clean text;
  map_raw text;
  map_clean text;
  media_clean text;
begin
  if auth.uid() is null then raise exception 'Oturum açın.'; end if;
  select id, name, role, login into u from academy.profiles where id = auth.uid();
  if not found then raise exception 'Hesap bulunamadı.'; end if;
  select id into my_teacher_id from academy.teachers where profile_id = u.id;

  -- Staff-only operations
  if op in ('preview','schedule','move','attendance','cancel','join','makeup','newMakeup','progress','editProgress','toggleProgress','deleteProgress','plan','goal') then
    if u.role not in ('admin','teacher') then raise exception 'Eğitmen yetkisi gerekiyor.'; end if;
  end if;

  if op = 'goal' then
    select p.student into sid from academy.goals g join academy.annual_plans p on g.plan = p.id where g.id = (v->>'id')::uuid;
    if sid is null or not academy.can_view_student(sid) then raise exception 'Hedef bulunamadı.'; end if;
    update academy.goals set done = coalesce((v->>'done')::boolean, false) where id = (v->>'id')::uuid;
    return jsonb_build_object('ok', true);
  end if;

  if op in ('editProgress','toggleProgress','deleteProgress') then
    select p.*, t.profile_id as author_profile into rec
    from academy.progress p left join academy.teachers t on t.id = p.author where p.id = (v->>'id')::uuid;
    if not found then raise exception 'Kayıt bulunamadı.'; end if;
    if not academy.can_view_student(rec.student) then raise exception 'Öğrenciye erişim yok.'; end if;
    if not (u.role = 'admin' or rec.visible or rec.author_profile = u.id) then raise exception 'Bu kaydı düzenleyemezsiniz.'; end if;
    if op = 'deleteProgress' then
      delete from academy.materials where entry = rec.id;
      delete from academy.progress where id = rec.id;
      return jsonb_build_object('ok', true);
    end if;
    if op = 'toggleProgress' then
      if v ? 'stage' then
        update academy.progress set stage = coalesce(v->>'stage',''), done = (coalesce(v->>'stage','') = 'Tamamlandı') where id = rec.id;
      else
        update academy.progress set done = coalesce((v->>'done')::boolean, false) where id = rec.id;
      end if;
      return jsonb_build_object('ok', true);
    end if;
    update academy.progress set
      title = trim(v->>'title'),
      note = left(coalesce(v->>'note',''), 5000),
      due = nullif(v->>'due','')::date,
      bpm = nullif(v->>'bpm','')::int,
      stage = case when rec.kind = 'Repertuvar' then coalesce(v->>'stage','') else '' end,
      done = case when rec.kind = 'Repertuvar' then coalesce(v->>'stage','') = 'Tamamlandı' else coalesce((v->>'done')::boolean, rec.done) end,
      visible = (rec.kind != 'Özel not' and coalesce((v->>'visible')::boolean, true))
    where id = rec.id;
    return jsonb_build_object('ok', true);
  end if;

  if op = 'plan' then
    sid := (v->>'student')::uuid;
    if not academy.can_view_student(sid) then raise exception 'Öğrenciye erişim yok.'; end if;
    insert into academy.annual_plans(student, title, start_date, end_date)
    values(sid, trim(v->>'title'), (v->>'start')::date, (v->>'end')::date) returning id into pid;
    for g_line in select trim(x) from regexp_split_to_table(coalesce(v->>'goals',''), E'\r?\n') x where trim(x) != '' loop
      insert into academy.goals(plan, title) values(pid, g_line);
    end loop;
    return jsonb_build_object('ok', true);
  end if;

  if op = 'progress' then
    sid := (v->>'student')::uuid;
    if not academy.can_view_student(sid) then raise exception 'Öğrenciye erişim yok.'; end if;
    insert into academy.progress(student, author, kind, title, note, due, bpm, stage, done, visible)
    values(
      sid, my_teacher_id, v->>'kind', trim(v->>'title'), left(coalesce(v->>'note',''), 5000),
      nullif(v->>'due','')::date, nullif(v->>'bpm','')::int,
      case when v->>'kind' = 'Repertuvar' then coalesce(nullif(v->>'stage',''), 'Çalışılıyor') else '' end,
      (v->>'kind' = 'Repertuvar' and coalesce(v->>'stage','') = 'Tamamlandı') or coalesce((v->>'done')::boolean, false),
      (v->>'kind' != 'Özel not' and coalesce((v->>'visible')::boolean, true))
    ) returning id into eid;
    if v->>'kind' = 'Materyal' and coalesce(v->>'storage_path','') != '' then
      insert into academy.materials(entry, filename, mime, storage_path)
      values(eid, trim(v->>'filename'), coalesce(nullif(v->>'mime',''), 'application/octet-stream'), v->>'storage_path');
    end if;
    if v->>'kind' in ('Ödev','Ders özeti') and coalesce((v->>'visible')::boolean, true) then
      insert into academy.notifications(student, dedupe, kind, message, deliver_at)
      values(sid, eid::text, v->>'kind', trim(v->>'title'), now())
      on conflict(dedupe) do update set message = excluded.message, deliver_at = excluded.deliver_at;
    end if;
    return jsonb_build_object('ok', true, 'id', eid);
  end if;

  if op in ('preview','schedule','newMakeup') then
    lock table academy.sessions, academy.participants, academy.credits in share row exclusive mode;
    if op = 'newMakeup' then
      sid := (v->>'student')::uuid;
      if not academy.can_view_student(sid) then raise exception 'Öğrenciye erişim yok.'; end if;
      select c.id, s.program into rec from academy.credits c join academy.sessions s on s.id = c.source
      where c.id = (v->>'credit')::uuid and c.student = sid and c.used_session is null;
      if not found then raise exception 'Telafi hakkı kullanılmış veya bulunamadı.'; end if;
      v := v || jsonb_build_object('frequency', 'Tek', 'capacity', 1, 'program', rec.program, 'students', jsonb_build_array(sid), 'topic', 'Telafi dersi');
    end if;

    -- Teacher access check
    if not (u.role = 'admin' or exists(select 1 from academy.teachers where id = (v->>'teacher')::uuid and profile_id = u.id)) then
      raise exception 'Bu eğitmenin takvimini yönetemezsiniz.';
    end if;

    select capacity into cap from academy.rooms where id = (v->>'room')::uuid;
    if not found then raise exception 'Derslik bulunamadı.'; end if;
    if (v->>'capacity')::int < 1 or (v->>'capacity')::int > cap then raise exception 'Kontenjan derslik kapasitesini aşıyor.'; end if;
    cap := (v->>'capacity')::int;
    mins := (v->>'minutes')::int;

    select coalesce(array_agg(distinct x::uuid), array[]::uuid[]) into arr_students
    from jsonb_array_elements_text(coalesce(v->'students','[]'::jsonb)) x;
    if array_length(arr_students, 1) is null or array_length(arr_students, 1) > cap then
      raise exception 'Öğrenci sayısı kontenjana uymuyor.';
    end if;
    foreach sid in array arr_students loop
      if not academy.can_view_student(sid) then raise exception 'Öğrenciye erişim yok.'; end if;
    end loop;

    d_base := (v->>'date')::date;
    d_until := case when coalesce(v->>'frequency','Tek') = 'Tek' then d_base else (v->>'until')::date end;
    t_str := v->>'time';
    if d_until < d_base or d_until - d_base > 366 then raise exception 'Seri en fazla bir yıllık olmalı.'; end if;

    dates := array[]::timestamptz[];
    for n in 0..53 loop
      if coalesce(v->>'frequency','Tek') = 'Haftalık' then d_cur := d_base + (7 * n);
      elsif v->>'frequency' = 'Aylık' then d_cur := (d_base + (n || ' months')::interval)::date;
      else d_cur := d_base;
      end if;
      exit when d_cur > d_until;
      st := ((d_cur::text || ' ' || t_str || ':00+03:00'))::timestamptz;
      en := st + (mins || ' minutes')::interval;
      if exists(
        select 1 from academy.sessions s
        where not s.cancelled and s.starts < en and s.ends > st
          and (s.teacher = (v->>'teacher')::uuid or s.room = (v->>'room')::uuid
               or exists(select 1 from academy.participants p where p.session = s.id and p.cancelled_at is null and p.student = any(arr_students)))
      ) then
        raise exception 'Çakışan eğitmen, derslik veya öğrenci var.';
      end if;
      dates := array_append(dates, st);
      exit when coalesce(v->>'frequency','Tek') = 'Tek';
    end loop;

    if op = 'preview' then
      return jsonb_build_object('dates', to_jsonb(dates));
    end if;

    if array_length(dates, 1) > 1 then
      insert into academy.series(frequency, until_date) values(v->>'frequency', d_until) returning id into series_id;
    end if;
    foreach st in array dates loop
      en := st + (mins || ' minutes')::interval;
      insert into academy.sessions(series, program, teacher, room, starts, ends, capacity, topic)
      values(series_id, (v->>'program')::uuid, (v->>'teacher')::uuid, (v->>'room')::uuid, st, en, cap, left(coalesce(v->>'topic',''), 250))
      returning id into eid;
      created_ids := array_append(created_ids, eid);
      foreach sid in array arr_students loop
        insert into academy.participants(session, student) values(eid, sid);
        insert into academy.staff_students(teacher, student) values((v->>'teacher')::uuid, sid) on conflict do nothing;
      end loop;
    end loop;

    if op = 'newMakeup' then
      update academy.credits set used_session = created_ids[1] where id = (v->>'credit')::uuid;
    end if;
    return jsonb_build_object('count', array_length(created_ids, 1), 'ids', to_jsonb(created_ids));
  end if;

  if op in ('move','attendance','cancel','join','makeup') then
    lock table academy.sessions, academy.participants, academy.credits in share row exclusive mode;
    select * into rec from academy.sessions where id = (v->>'session')::uuid and not cancelled;
    if not found then raise exception 'Aktif ders bulunamadı.'; end if;
    if not (u.role = 'admin' or exists(select 1 from academy.teachers where id = rec.teacher and profile_id = u.id)) then
      raise exception 'Bu eğitmenin takvimini yönetemezsiniz.';
    end if;
    if op = 'move' then
      st := ((v->>'date' || ' ' || v->>'time' || ':00+03:00'))::timestamptz;
      en := st + (rec.ends - rec.starts);
      update academy.sessions set starts = st, ends = en, room = coalesce(nullif(v->>'room','')::uuid, room) where id = rec.id;
      return jsonb_build_object('ok', true);
    end if;
    sid := (v->>'student')::uuid;
    if not academy.can_view_student(sid) then raise exception 'Öğrenciye erişim yok.'; end if;
    if op in ('join','makeup') then
      if op = 'makeup' then
        update academy.credits set used_session = rec.id where id = (v->>'credit')::uuid and student = sid and used_session is null;
        if not found then raise exception 'Uygun telafi hakkı bulunamadı.'; end if;
      end if;
      insert into academy.participants(session, student) values(rec.id, sid);
      insert into academy.staff_students(teacher, student) values(rec.teacher, sid) on conflict do nothing;
      return jsonb_build_object('ok', true);
    end if;
    if op = 'attendance' then
      update academy.participants set attendance = v->>'status' where session = rec.id and student = sid and cancelled_at is null;
      return jsonb_build_object('ok', true);
    end if;
    if op = 'cancel' then
      select hours into hrs from academy.settings where id = 1;
      eligible := extract(epoch from (rec.starts - now())) >= (hrs * 3600);
      update academy.participants set cancelled_at = now(), attendance = null where session = rec.id and student = sid and cancelled_at is null;
      if eligible then
        insert into academy.credits(source, student, policy_hours) values(rec.id, sid, hrs) on conflict do nothing;
      end if;
      update academy.sessions set cancelled = true where id = rec.id and not exists(select 1 from academy.participants where session = rec.id and cancelled_at is null);
      return jsonb_build_object('eligible', eligible);
    end if;
  end if;

  -- Admin-only operations below
  if u.role != 'admin' then raise exception 'Yönetici yetkisi gerekiyor.'; end if;

  if op = 'link' then
    if coalesce((v->>'remove')::boolean, false) then
      delete from academy.student_access where profile = (v->>'profile')::uuid and student = (v->>'student')::uuid;
    else
      insert into academy.student_access(profile, student) values((v->>'profile')::uuid, (v->>'student')::uuid) on conflict do nothing;
    end if;
    return jsonb_build_object('ok', true);
  end if;

  if op = 'assign' then
    if coalesce((v->>'remove')::boolean, false) then
      delete from academy.staff_students where teacher = (v->>'teacher')::uuid and student = (v->>'student')::uuid;
    else
      insert into academy.staff_students(teacher, student) values((v->>'teacher')::uuid, (v->>'student')::uuid) on conflict do nothing;
    end if;
    return jsonb_build_object('ok', true);
  end if;

  if op = 'student' then
    if coalesce(v->>'id','') != '' then
      update academy.students set
        name = trim(v->>'name'), program = (v->>'program')::uuid, level = trim(v->>'level'),
        phone = left(coalesce(v->>'phone',''), 30), email = left(trim(coalesce(v->>'email','')), 120),
        guardian_name = left(coalesce(v->>'guardian_name',''), 120),
        photo_consent = coalesce((v->>'photo_consent')::boolean, false),
        active = coalesce((v->>'active')::boolean, true)
      where id = (v->>'id')::uuid returning id into sid;
    else
      insert into academy.students(name, program, level, phone, email, guardian_name, photo_consent, active)
      values(
        trim(v->>'name'), (v->>'program')::uuid, trim(v->>'level'),
        left(coalesce(v->>'phone',''), 30), left(trim(coalesce(v->>'email','')), 120),
        left(coalesce(v->>'guardian_name',''), 120),
        coalesce((v->>'photo_consent')::boolean, false), true
      ) returning id into sid;
    end if;
    if coalesce(v->>'teacher','') != '' then
      insert into academy.staff_students(teacher, student) values((v->>'teacher')::uuid, sid) on conflict do nothing;
    end if;
    return jsonb_build_object('ok', true, 'id', sid);
  end if;

  if op = 'convertApplication' then
    select * into rec from academy.applications where id = (v->>'id')::uuid;
    if not found then raise exception 'Başvuru bulunamadı.'; end if;
    insert into academy.students(name, program, level, phone, email, guardian_name, photo_consent, active)
    values(
      coalesce(nullif(trim(v->>'name'),''), rec.name),
      coalesce(nullif(v->>'program','')::uuid, rec.program),
      coalesce(nullif(trim(v->>'level'),''), 'Başlangıç'),
      left(coalesce(v->>'phone',''), 30), left(trim(coalesce(v->>'email','')), 120),
      left(coalesce(v->>'guardian_name',''), 120), rec.photo_consent, true
    ) returning id into sid;
    if coalesce(v->>'teacher','') != '' then
      insert into academy.staff_students(teacher, student) values((v->>'teacher')::uuid, sid) on conflict do nothing;
    end if;
    update academy.applications set status = 'Kayıt oldu' where id = rec.id;
    return jsonb_build_object('student', sid);
  end if;

  if op = 'application' then
    update academy.applications set status = v->>'status' where id = (v->>'id')::uuid;
    return jsonb_build_object('ok', true);
  end if;

  if op = 'room' then
    insert into academy.rooms(name, capacity) values(trim(v->>'name'), (v->>'capacity')::int);
    return jsonb_build_object('ok', true);
  end if;

  if op = 'settings' then
    wa_raw := trim(coalesce(v->>'wa',''));
    wa_clean := case when wa_raw ~* '^https://wa\.me/' then wa_raw else regexp_replace(wa_raw, '\D', '', 'g') end;
    map_raw := trim(coalesce(v->>'map_url',''));
    map_clean := coalesce((regexp_match(map_raw, 'src=["'']([^"'']+)["'']', 'i'))[1], map_raw);
    if map_clean != '' and map_clean !~* '^https://' then raise exception 'Harita adresi HTTPS olmalı.'; end if;
    update academy.settings set
      wa = wa_clean,
      address = left(trim(coalesce(v->>'address','')), 1000),
      map_url = map_clean,
      hours = (v->>'hours')::int,
      notice_version = notice_version + case when notice <> coalesce(v->>'notice','') then 1 else 0 end,
      notice = left(coalesce(v->>'notice',''), 15000),
      memo = left(coalesce(v->>'memo',''), 5000)
    where id = 1;
    return jsonb_build_object('ok', true);
  end if;

  if op = 'program' then
    update academy.programs set ages = trim(v->>'ages'), mode = v->>'mode', minutes = (v->>'minutes')::int where id = (v->>'id')::uuid;
    return jsonb_build_object('ok', true);
  end if;

  if op = 'teacher' then
    media_clean := trim(coalesce(v->>'media',''));
    if media_clean != '' and media_clean !~* '^https://' then raise exception 'Medya adresi HTTPS olmalı.'; end if;
    update academy.teachers set bio = left(coalesce(v->>'bio',''), 5000), media = media_clean, published = coalesce((v->>'published')::boolean, false)
    where id = (v->>'id')::uuid;
    delete from academy.teacher_programs where teacher = (v->>'id')::uuid;
    insert into academy.teacher_programs(teacher, program)
    select (v->>'id')::uuid, x::uuid from jsonb_array_elements_text(coalesce(v->'programs','[]'::jsonb)) x;
    return jsonb_build_object('ok', true);
  end if;

  if op = 'content' then
    media_clean := trim(coalesce(v->>'media',''));
    if media_clean != '' and media_clean !~* '^https://' and media_clean not in ('prova.webp','piano.jpg') then
      raise exception 'Medya adresi HTTPS olmalı.';
    end if;
    if coalesce(v->>'id','') != '' then
      update academy.content set kind = v->>'kind', title = trim(v->>'title'), body = left(coalesce(v->>'body',''), 4000), media = media_clean
      where id = (v->>'id')::uuid;
    else
      insert into academy.content(kind, title, body, media) values(v->>'kind', trim(v->>'title'), left(coalesce(v->>'body',''), 4000), media_clean);
    end if;
    return jsonb_build_object('ok', true);
  end if;

  if op = 'deleteContent' then
    delete from academy.content where id = (v->>'id')::uuid;
    return jsonb_build_object('ok', true);
  end if;

  raise exception 'Bilinmeyen işlem: %', op;
end
$$;

-- Grants for Supabase anon & authenticated roles
grant execute on function public.csa_public() to anon, authenticated;
grant execute on function public.csa_me() to anon, authenticated;
grant execute on function public.csa_trial(jsonb) to anon, authenticated;
grant execute on function public.csa_panel() to authenticated;
grant execute on function public.csa_command(text, jsonb) to authenticated;
grant execute on function public.csa_material_info(uuid) to authenticated;

-- Storage Buckets (private materials + public event media)
insert into storage.buckets(id, name, public) values
  ('materials', 'materials', false),
  ('public-media', 'public-media', true)
on conflict(id) do nothing;

drop policy if exists "staff_upload_materials" on storage.objects;
create policy "staff_upload_materials" on storage.objects for insert to authenticated
  with check (bucket_id = 'materials' and academy.is_staff());

drop policy if exists "scoped_read_materials" on storage.objects;
create policy "scoped_read_materials" on storage.objects for select to authenticated
  using (bucket_id = 'materials' and (academy.is_staff() or exists(
    select 1 from academy.materials m join academy.progress p on p.id = m.entry
    where m.storage_path = name and p.visible and academy.can_view_student(p.student)
  )));

drop policy if exists "admin_upload_public_media" on storage.objects;
create policy "admin_upload_public_media" on storage.objects for insert to authenticated
  with check (bucket_id = 'public-media' and academy.is_admin());

drop policy if exists "anyone_read_public_media" on storage.objects;
create policy "anyone_read_public_media" on storage.objects for select to anon, authenticated
  using (bucket_id = 'public-media');
