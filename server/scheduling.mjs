import {one,rows,demand,number,scope,staff,notice} from './core.mjs';
export async function teacherAccess(db,u,id){
 staff(u);const t=await one(db,'select * from teachers where id=$1',[id]);
 demand(t&&(u.role==='admin'||t.profile_id===u.id),'Bu eğitmenin takvimini yönetemezsiniz.',403);return t
}
export function occurrences(v){
 const first=new Date(v.date+'T'+v.time+':00+03:00'),base=new Date(v.date+'T12:00:00Z');
 demand(Number.isFinite(+first)&&/^\d{4}-\d{2}-\d{2}$/.test(v.date)&&base.toISOString().slice(0,10)===v.date,'Başlangıç geçersiz.');
 demand(['Tek','Haftalık','Aylık'].includes(v.frequency),'Tekrar türü geçersiz.');
 const end=v.frequency==='Tek'?v.date:v.until;
 demand(typeof end==='string'&&end>=v.date&&new Date(end)-base<367*86400000,'Seri en fazla bir yıllık olmalı.');
 const dates=[];
 for(let n=0;n<54;n++){
  const d=new Date(base);
  if(v.frequency==='Haftalık')d.setUTCDate(base.getUTCDate()+7*n);
  if(v.frequency==='Aylık'){d.setUTCDate(1);d.setUTCMonth(base.getUTCMonth()+n);const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(last,base.getUTCDate()))}
  const day=d.toISOString().slice(0,10);if(day>end)break;
  dates.push(new Date(day+'T'+v.time+':00+03:00'));if(v.frequency==='Tek')break
 }
 demand(dates.length,'Seri tarihi geçersiz.');return dates
}
async function available(db,{teacher,room,students,start,end,except=null}){
 const conflict=await one(db,`select 1 from sessions s where not s.cancelled and s.id is distinct from $1 and s.starts<$2 and s.ends>$3 and
 (s.teacher=$4 or s.room=$5 or exists(select 1 from participants p where p.session=s.id and p.cancelled_at is null and p.student=any($6::uuid[]))) limit 1`,[except,end,start,teacher,room,students]);
 demand(!conflict,'Çakışan eğitmen, derslik veya öğrenci var: '+start.toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'}),409)
}
export async function schedule(db,u,v,preview=false){
 await teacherAccess(db,u,v.teacher);
 await db.exec('lock table sessions,participants in share row exclusive mode');
 const room=await one(db,'select * from rooms where id=$1',[v.room]);
 demand(room,'Derslik bulunamadı.');const cap=number(v.capacity,1,room.capacity),minutes=number(v.minutes,5,480);
 const students=[...new Set(v.students||[])];demand(students.length>=1&&students.length<=cap,'Öğrenci sayısı kontenjana uymuyor.');
 for(const id of students)await scope(db,u,id);
 const dates=occurrences(v);for(const start of dates)await available(db,{...v,students,start,end:new Date(+start+minutes*60000)});
 if(preview)return {dates};
 let series=null;if(dates.length>1)series=(await one(db,'insert into series(frequency,until_date) values($1,$2) returning id',[v.frequency,v.until])).id;
 const created=[];
 for(const start of dates){
  const s=await one(db,'insert into sessions(series,program,teacher,room,starts,ends,capacity,topic) values($1,$2,$3,$4,$5,$6,$7,$8) returning id',[series,v.program,v.teacher,v.room,start,new Date(+start+minutes*60000),cap,String(v.topic||'').slice(0,250)]);
  created.push(s.id);
  for(const id of students){
   await db.query('insert into participants(session,student) values($1,$2)',[s.id,id]);
   await db.query('insert into staff_students values($1,$2) on conflict do nothing',[v.teacher,id]);
   if(+start>Date.now())await notice(db,id,'hatirlat:'+s.id+id,'Ders hatırlatma','Yaklaşan dersiniz: '+start.toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'}),new Date(+start-86400000),s.id)
  }
 }return {count:dates.length,ids:created}
}
export async function changeSession(db,u,op,v){
 staff(u);await db.exec('lock table sessions,participants,credits in share row exclusive mode');
 const s=await one(db,'select * from sessions where id=$1',[v.session]);demand(s&&!s.cancelled,'Aktif ders bulunamadı.');
 await teacherAccess(db,u,s.teacher);
 if(op==='move'){
  const newStart=occurrences({...v,frequency:'Tek'})[0],shift=+newStart-new Date(s.starts).getTime();
  const list=v.future&&s.series?await rows(db,'select * from sessions where series=$1 and starts>=$2 and not cancelled order by starts',[s.series,s.starts]):[s];
  // Temporarily exclude all moving occurrences from conflicts with their old times.
  for(const l of list)await db.query('update sessions set cancelled=true where id=$1',[l.id]);
  for(const l of list){
   await teacherAccess(db,u,l.teacher);const members=await rows(db,'select student from participants where session=$1 and cancelled_at is null',[l.id]);
   const start=new Date(+new Date(l.starts)+shift),end=new Date(+new Date(l.ends)+shift);
   const room=await one(db,'select capacity from rooms where id=$1',[v.room||l.room]);demand(room&&room.capacity>=l.capacity,'Derslik kapasitesi yetersiz.');
   await available(db,{teacher:l.teacher,room:v.room||l.room,students:members.map(p=>p.student),start,end,except:l.id});
   await db.query('update sessions set cancelled=false,starts=$1,ends=$2,room=$3 where id=$4',[start,end,v.room||l.room,l.id]);
   await db.query("delete from notifications where session=$1 and kind='Ders hatırlatma'",[l.id]);
   if(+start>Date.now())for(const p of members)await notice(db,p.student,'hatirlat:'+l.id+p.student,'Ders hatırlatma','Dersiniz: '+start.toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'}),new Date(+start-86400000),l.id)
  }return
 }
 await scope(db,u,v.student);
 const participant=await one(db,'select * from participants where session=$1 and student=$2',[s.id,v.student]);
 if(op==='makeup'||op==='join'){
  demand(new Date(s.starts)>new Date(),'Geçmiş derse kayıt alınamaz.');
  demand(!participant,'Öğrencinin bu oturumda kaydı var.');
  const count=await one(db,'select count(*)::int n from participants where session=$1 and cancelled_at is null',[s.id]);demand(count.n<s.capacity,'Oturum dolu.',409);
  if(op==='makeup'){
   const credit=await one(db,'select c.*,src.program from credits c join sessions src on src.id=c.source where c.id=$1 and c.student=$2 and c.used_session is null',[v.credit,v.student]);
   demand(credit&&credit.program===s.program,'Uygun telafi hakkı bulunamadı.');await db.query('update credits set used_session=$1 where id=$2',[s.id,credit.id])
  }
  await available(db,{...s,students:[v.student],start:new Date(s.starts),end:new Date(s.ends),except:s.id});
  await db.query('insert into participants(session,student) values($1,$2)',[s.id,v.student]);
  await db.query('insert into staff_students values($1,$2) on conflict do nothing',[s.teacher,v.student]);
  await notice(db,v.student,'hatirlat:'+s.id+v.student,'Ders hatırlatma','Dersiniz: '+new Date(s.starts).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'}),new Date(+new Date(s.starts)-86400000),s.id);return
 }
 demand(participant&&!participant.cancelled_at,'Öğrenci bu derste aktif değil.');
 if(op==='attendance'){
  demand(['Katıldı','Katılmadı','İzinli'].includes(v.status),'Yoklama geçersiz.');
  await db.query('update participants set attendance=$1 where session=$2 and student=$3',[v.status,s.id,v.student]);
  if(v.status==='Katılmadı')await notice(db,v.student,'yoklama:'+s.id+v.student,'Devamsızlık','Ders yoklaması: Katılmadı',new Date(),s.id);
  else await db.query('delete from notifications where dedupe=$1',['yoklama:'+s.id+v.student]);return
 }
 demand(op==='cancel','İşlem geçersiz.');
 const {hours}=await one(db,'select hours from settings');
 const eligible=new Date(s.starts).getTime()-Date.now()>=hours*3600000;
 await db.query('update participants set cancelled_at=now(),attendance=null where session=$1 and student=$2',[s.id,v.student]);
 await db.query('delete from notifications where session=$1 and student=$2',[s.id,v.student]);
 if(eligible)await db.query('insert into credits(source,student,policy_hours) values($1,$2,$3) on conflict do nothing',[s.id,v.student,hours]);
 await db.query('update sessions set cancelled=true where id=$1 and not exists(select 1 from participants where session=$1 and cancelled_at is null)',[s.id]);
 return {eligible}
}

