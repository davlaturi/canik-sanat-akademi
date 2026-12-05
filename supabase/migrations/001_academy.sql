create schema if not exists academy;
set search_path=academy,public;
create table profiles(id uuid primary key default gen_random_uuid(), login text not null unique, name text not null, role text not null check(role in ('admin','teacher','family')));
create table teachers(id uuid primary key default gen_random_uuid(), profile_id uuid unique references profiles, name text not null unique, bio text not null default '', media text not null default '', published boolean not null default false);
create table programs(id uuid primary key default gen_random_uuid(), name text not null unique, ages text not null, mode text not null check(mode in ('Birebir','Grup','Birebir ve grup')), minutes int not null check(minutes between 5 and 480));
create table teacher_programs(teacher uuid references teachers,program uuid references programs, primary key(teacher,program));
create table students(id uuid primary key default gen_random_uuid(), name text not null, program uuid not null references programs, level text not null, phone text not null default '', email text not null default '', guardian_name text not null default '', photo_consent boolean not null default false, active boolean not null default true);
create table staff_students(teacher uuid references teachers,student uuid references students,primary key(teacher,student));
create table student_access(profile uuid references profiles,student uuid references students,primary key(profile,student));
create table rooms(id uuid primary key default gen_random_uuid(),name text not null unique,capacity int not null check(capacity between 1 and 100));
create table settings(id int primary key check(id=1),wa text not null default '', address text not null default '', map_url text not null default '', notice text not null default '',notice_version int not null default 1,hours int not null default 24 check(hours between 0 and 720),memo text not null default '');
insert into settings(id) values(1);
create table content(id uuid primary key default gen_random_uuid(),kind text not null check(kind in ('gallery','faq')), title text not null,body text not null,media text not null default '');
create table applications(id uuid primary key default gen_random_uuid(), created timestamptz not null default now(),name text not null,contact text not null,age int not null check(age between 1 and 110),program uuid not null references programs,availability text not null,notice_version int not null,notice_text text not null,photo_consent boolean not null, status text not null default 'Yeni');
create table series(id uuid primary key default gen_random_uuid(),frequency text not null,until_date date not null);
create table sessions(id uuid primary key default gen_random_uuid(),series uuid references series,program uuid not null references programs,teacher uuid not null references teachers,room uuid not null references rooms, starts timestamptz not null,ends timestamptz not null check(ends>starts), capacity int not null check(capacity>0), topic text not null default '',cancelled boolean not null default false);
create index sessions_period on sessions(starts,ends);
create table participants(session uuid references sessions,student uuid references students,cancelled_at timestamptz, attendance text check(attendance in ('Katıldı','Katılmadı','İzinli')),primary key(session,student));
create table credits(id uuid primary key default gen_random_uuid(), source uuid not null,student uuid not null,issued timestamptz not null default now(),used_session uuid references sessions,policy_hours int not null, unique(source,student),foreign key(source,student) references participants(session,student));
create table progress(id uuid primary key default gen_random_uuid(),student uuid not null references students,author uuid references teachers,kind text not null check(kind in ('Ödev','Ders özeti','Özel not','Repertuvar','Materyal')),title text not null,note text not null default '',due date,bpm int check(bpm between 20 and 400),stage text not null default '' check(stage in ('','Çalışılıyor','Prova','Sahneye Hazır','Tamamlandı')),done boolean not null default false,created timestamptz not null default now(),visible boolean not null default true,check(kind!='Özel not' or not visible));
create table materials(entry uuid primary key references progress, filename text not null,mime text not null,bytes bytea not null);
create table annual_plans(id uuid primary key default gen_random_uuid(), student uuid not null references students,title text not null,start_date date not null,end_date date not null check(end_date>=start_date));
create table goals(id uuid primary key default gen_random_uuid(),plan uuid not null references annual_plans,title text not null,done boolean not null default false);
create table notifications(id uuid primary key default gen_random_uuid(),student uuid not null references students,dedupe text unique not null,kind text not null,message text not null,deliver_at timestamptz not null,session uuid references sessions);
create table deliveries(event uuid references notifications on delete cascade,recipient uuid references profiles,channel text not null default 'panel',delivered_at timestamptz not null default now(),primary key(event,recipient,channel));
create table imports(legacy_key text primary key,new_id uuid not null);
-- Local credentials and sessions are never placed in an API-exposed schema.
create schema if not exists local_identity;
create table local_identity.credentials(profile uuid primary key references profiles,hash text not null);
create table local_identity.sessions(token text primary key,profile uuid references profiles,expires timestamptz not null);
-- Supabase deployments use profiles.id equal to the authenticated user UUID.
create function viewer_id() returns uuid language sql stable as $$
select nullif(coalesce(nullif(current_setting('request.jwt.claim.sub',true),''),nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub'),'')::uuid $$;
create function is_admin() returns boolean language sql stable security definer set search_path=academy,pg_catalog as $$select exists(select 1 from profiles where id=viewer_id() and role='admin')$$;
create function teaches(s uuid) returns boolean language sql stable security definer set search_path=academy,pg_catalog as $$select exists(select 1 from staff_students a join teachers t on t.id=a.teacher where t.profile_id=viewer_id() and a.student=s)$$;
create function can_view_student(s uuid) returns boolean language sql stable security definer set search_path=academy,pg_catalog as $$select is_admin() or teaches(s) or exists(select 1 from student_access where profile=viewer_id() and student=s)$$;
do $$declare r record;begin for r in select tablename from pg_tables where schemaname='academy' loop execute format('alter table academy.%I enable row level security',r.tablename);end loop;end$$;
create policy student_scope on students for select using(can_view_student(id));
create policy progress_scope on progress for select using(can_view_student(student) and (visible or is_admin() or teaches(student)));
create policy participant_scope on participants for select using(can_view_student(student));
create policy plan_scope on annual_plans for select using(can_view_student(student));
create policy goal_scope on goals for select using(exists(select 1 from annual_plans p where p.id=plan));
create policy material_scope on materials for select using(exists(select 1 from progress p where p.id=entry));
create policy notice_scope on notifications for select using(can_view_student(student) and deliver_at<=now());
create policy delivery_scope on deliveries for select using(recipient=viewer_id());
create policy self_profile on profiles for select using(id=viewer_id() or is_admin());
create policy family_links on student_access for select using(profile=viewer_id() or is_admin());

