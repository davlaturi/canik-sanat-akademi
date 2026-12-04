import {one,rows,demand,word,number,scope,admin,staff,credentials,notice,deliver} from './core.mjs';
import {schedule,changeSession} from './scheduling.mjs';
export async function showcase(db){
 return {programs:await rows(db,'select * from programs order by name'),teachers:await rows(db,`select t.id,t.name,t.bio,t.media,array(select p.name from teacher_programs tp join programs p on p.id=tp.program where tp.teacher=t.id) programs from teachers t where t.published order by name`),content:await rows(db,'select * from content order by title'),settings:await one(db,'select wa,notice,notice_version from settings')};
}
export async function snapshot(db,u){
 demand(u,'Oturum açın.',401);await deliver(db);
 const args=[u.role,u.id];
 const students=await rows(db,`select s.* from students s where $1='admin' or exists(select 1 from staff_students a join teachers t on t.id=a.teacher where a.student=s.id and t.profile_id=$2) or exists(select 1 from student_access a where a.student=s.id and a.profile=$2) order by s.name`,args);
 const ids=students.map(s=>s.id);
 const sessions=await rows(db,`select s.*,t.name teacher_name,r.name room_name,p.name program_name from sessions s join teachers t on t.id=s.teacher join programs p on p.id=s.program join rooms r on r.id=s.room where $1='admin' or t.profile_id=$2 or ($1='family' and exists(select 1 from participants a where a.session=s.id and a.student=any($3::uuid[]))) order by starts`,[...args,ids]);
 const p=await rows(db,'select * from participants where session=any($1::uuid[]) and student=any($2::uuid[])',[sessions.map(s=>s.id),ids]);
 const plans=await rows(db,'select * from annual_plans where student=any($1::uuid[]) order by start_date desc',[ids]);
 const data={u,students,sessions,participants:p,plans,goals:await rows(db,'select * from goals where plan=any($1::uuid[]) order by id',[plans.map(p=>p.id)]),
 progress:await rows(db,`select e.*,m.filename from progress e left join materials m on e.id=m.entry where student=any($1::uuid[]) and ($2='admin' or visible or ($2='teacher' and author in(select id from teachers where profile_id=$3))) order by created desc`,[ids,u.role,u.id]),
 credits:await rows(db,'select c.*,s.program from credits c join sessions s on s.id=c.source where c.student=any($1::uuid[])',[ids]),
 notifications:await rows(db,`select n.* from notifications n where n.student=any($1::uuid[]) and n.deliver_at<=now() and ($2!='family' or exists(select 1 from deliveries d where d.event=n.id and d.recipient=$3)) order by deliver_at desc`,[ids,...args]),programs:await rows(db,'select * from programs order by name')};
 if(u.role!=='family'){
  data.teachers=await rows(db,"select t.*,array(select tp.program from teacher_programs tp where tp.teacher=t.id) program_ids from teachers t where $1='admin' or profile_id=$2 order by name",args);
  data.rooms=await rows(db,'select * from rooms order by name');
  data.settings=await one(db,'select * from settings');
 }
 if(u.role==='admin'){
  data.accounts=await rows(db,'select id,login,name,role from profiles order by name');data.applications=await rows(db,'select * from applications order by created desc');data.links=await rows(db,'select * from student_access');data.content=await rows(db,'select * from content order by title');
 }return data
}
function mediaUrl(v){if(!v)return '';const url=new URL(v);demand(url.protocol==='https:','Medya adresi HTTPS olmalı.');return url.href}
export async function command(db,u,op,v){
 demand(u,'Oturum açın.',401);
 if(op==='newMakeup'){
  staff(u);await scope(db,u,v.student);
  await db.exec('lock table sessions,participants,credits in share row exclusive mode');
  const credit=await one(db,'select c.id,s.program from credits c join sessions s on s.id=c.source where c.id=$1 and c.student=$2 and c.used_session is null',[v.credit,v.student]);
  demand(credit,'Hak kullanılmış veya bulunamadı.');
  demand(new Date(v.date+'T'+v.time+':00+03:00')>new Date(),'Gelecek bir saat seçin.');
  const result=await schedule(db,u,{...v,frequency:'Tek',capacity:1,program:credit.program,students:[v.student],topic:'Telafi dersi'});
  await db.query('update credits set used_session=$1 where id=$2',[result.ids[0],credit.id]);return result
 }
 if(op==='preview'||op==='schedule')return schedule(db,u,v,op==='preview');
 if(['move','attendance','cancel','makeup','join'].includes(op))return changeSession(db,u,op,v);
 if(['progress','plan','goal'].includes(op)){
  staff(u);
  if(op==='goal'){const g=await one(db,'select p.student from goals g join annual_plans p on g.plan=p.id where g.id=$1',[v.id]);demand(g,'Hedef bulunamadı.');await scope(db,u,g.student);await db.query('update goals set done=$1 where id=$2',[!!v.done,v.id]);return}
  await scope(db,u,v.student);
  if(op==='plan'){
   const goals=word(v.goals,'Hedefler',6000).split('\n').map(g=>g.trim()).filter(Boolean);
   const p=await one(db,'insert into annual_plans(student,title,start_date,end_date) values($1,$2,$3,$4) returning id',[v.student,word(v.title),v.start,v.end]);
   for(const g of goals)await db.query('insert into goals(plan,title) values($1,$2)',[p.id,g]);return
  }
  const visible=v.kind!=='Özel not'&&v.visible!==false;
  const author=await one(db,'select id from teachers where profile_id=$1',[u.id]);
  if(v.kind==='Ödev')demand(v.due,'Ödev için tarih seçin.');
  const entry=await one(db,'insert into progress(student,author,kind,title,note,due,bpm,visible) values($1,$2,$3,$4,$5,$6,$7,$8) returning id',[v.student,author?.id||null,v.kind,word(v.title),String(v.note||'').slice(0,5000),v.due||null,v.bpm?number(v.bpm,20,400):null,visible]);
  if(v.kind==='Materyal'){
   const bytes=Buffer.from(v.file||'','base64');demand(bytes.length>5&&bytes.length<=12*1024*1024,'Dosya en fazla 12 MB olabilir.');
   const signature=bytes.subarray(0,12).toString('latin1');
   const mime=signature.startsWith('%PDF-')?'application/pdf':signature.includes('ftyp')?'video/mp4':signature.startsWith('RIFF')&&signature.endsWith('WAVE')?'audio/wav':signature.startsWith('OggS')?'audio/ogg':signature.startsWith('ID3')||(bytes[0]===255&&(bytes[1]&224)===224)?'audio/mpeg':null;
   demand(mime,'PDF, MP3, WAV, OGG veya MP4 dosyası seçin.');
   await db.query('insert into materials values($1,$2,$3,$4)',[entry.id,word(v.filename,'Dosya adı'),mime,bytes])
  }
  if(visible&&['Ödev','Ders özeti'].includes(v.kind))await notice(db,v.student,entry.id,v.kind,v.title);return
 }
 admin(u);
 switch(op){
 case 'account':{
  const p=await credentials(db,v);
  if(v.role==='teacher'){if(v.teacher){const r=await one(db,'update teachers set profile_id=$1 where id=$2 and profile_id is null returning id',[p.id,v.teacher]);demand(r,'Eğitmen hesabı zaten bağlı.')}else await db.query('insert into teachers(profile_id,name) values($1,$2)',[p.id,p.name])}
  if(v.role==='family')for(const student of v.students||[])await db.query('insert into student_access values($1,$2)',[p.id,student]);return
 }
 case 'link':{const p=await one(db,"select id from profiles where id=$1 and role='family'",[v.profile]);demand(p,'Veli/öğrenci hesabı seçin.');
  if(v.remove)await db.query('delete from student_access where profile=$1 and student=$2',[v.profile,v.student]);else await db.query('insert into student_access values($1,$2) on conflict do nothing',[v.profile,v.student]);return}
 case 'assign':await db.query('insert into staff_students values($1,$2) on conflict do nothing',[v.teacher,v.student]);return;
 case 'student':{
  const args=[word(v.name),v.program,word(v.level),String(v.phone||'').slice(0,30)];
  const s=v.id?await one(db,'update students set name=$1,program=$2,level=$3,phone=$4 where id=$5 returning id',[...args,v.id]):await one(db,'insert into students(name,program,level,phone) values($1,$2,$3,$4) returning id',args);
  if(v.teacher)await db.query('insert into staff_students values($1,$2) on conflict do nothing',[v.teacher,s.id]);return}
 case 'room':await db.query('insert into rooms(name,capacity) values($1,$2)',[word(v.name),number(v.capacity,1,100)]);return;
 case 'settings':{const wa=String(v.wa||'').replace(/\D/g,'');demand(!wa||/^\d{10,15}$/.test(wa),'Ülke koduyla geçerli numara girin.');
  await db.query('update settings set wa=$1,hours=$2,notice_version=notice_version+case when notice<>$3 then 1 else 0 end,notice=$3,memo=$4',[wa,number(v.hours,0,720),String(v.notice||'').slice(0,15000),String(v.memo||'').slice(0,5000)]);return}
 case 'program':await db.query('update programs set ages=$1,mode=$2,minutes=$3 where id=$4',[word(v.ages),v.mode,number(v.minutes,5,480),v.id]);return;
 case 'teacher':{await db.query('update teachers set bio=$1,media=$2,published=$3 where id=$4',[String(v.bio||'').slice(0,5000),mediaUrl(v.media),!!v.published,v.id]);
 await db.query('delete from teacher_programs where teacher=$1',[v.id]);for(const p of v.programs||[])await db.query('insert into teacher_programs values($1,$2)',[v.id,p]);return}
 case 'content':{const args=[v.kind,word(v.title),String(v.body||'').slice(0,4000),mediaUrl(v.media)];
 if(v.id)await db.query('update content set kind=$1,title=$2,body=$3,media=$4 where id=$5',[...args,v.id]);else await db.query('insert into content(kind,title,body,media) values($1,$2,$3,$4)',args);return}
 case 'deleteContent':await db.query('delete from content where id=$1',[v.id]);return;
 case 'application':demand(['Yeni','Görüşüldü','Kapatıldı'].includes(v.status),'Durum geçersiz.');await db.query('update applications set status=$1 where id=$2',[v.status,v.id]);return;
 default:throw new Error('Bilinmeyen işlem')
 }
}
export async function applyTrial(db,v){
 const s=await one(db,'select notice,notice_version from settings');demand(v.ack===true&&s.notice&&v.version===s.notice_version,'Güncel aydınlatma metnini okuyup onaylayın.');
 await db.query('insert into applications(name,contact,age,program,availability,notice_version,notice_text,photo_consent) values($1,$2,$3,$4,$5,$6,$7,$8)',[word(v.name),word(v.contact,'İletişim',120),number(v.age,1,110),v.program,word(v.availability),s.notice_version,s.notice,!!v.photo])
}

