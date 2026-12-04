import {admin,one,word,demand} from './core.mjs';
import {schedule} from './scheduling.mjs';
export async function importLegacy(db,u,v){
 admin(u);
 const old=v.data;demand(Array.isArray(old?.students)&&Array.isArray(old.lessons)&&Array.isArray(old.plans),'Eski veri biçimi geçersiz.');
 const selected=new Set(v.ids||[]);demand(selected.size,'Aktarılacak öğrencileri seçin.');
 const count={students:0,lessons:0,plans:0};
 for(const s of old.students.filter(x=>selected.has(x.id))){
  const key='student:'+word(s.id);if(await one(db,'select 1 from imports where legacy_key=$1',[key]))continue;
  const program=await one(db,'select id from programs where name=$1',[s.inst]);demand(program,'Branş eşleşmedi: '+s.inst);
  const person=await one(db,'insert into students(name,program,level,phone) values($1,$2,$3,$4) returning id',[word(s.name),program.id,s.level||'Başlangıç',s.phone||'']);
  const id=person.id;await db.query('insert into imports values($1,$2)',[key,id]);count.students++;
  if(s.note)await db.query("insert into progress(student,kind,title,note,visible) values($1,'Özel not','Aktarılan not',$2,false)",[id,s.note]);
  for(const l of old.lessons.filter(x=>x.sid===s.id)){
   const teacher=await one(db,'insert into teachers(name) values($1) on conflict(name) do update set name=excluded.name returning id',[word(l.teacher)]);
   const room=await one(db,'insert into rooms(name,capacity) values($1,1) on conflict(name) do update set name=excluded.name returning id',['Aktarım / '+l.teacher]);
   await schedule(db,u,{teacher:teacher.id,room:room.id,students:[id],program:program.id,capacity:1,minutes:l.duration,date:l.date,time:l.time,frequency:'Tek',topic:l.topic});
   const lesson=await one(db,'select id from sessions where teacher=$1 and starts=$2',[teacher.id,l.date+'T'+l.time+':00+03:00']);
   if(l.status==='İptal'){await db.query('update sessions set cancelled=true where id=$1',[lesson.id]);await db.query('update participants set cancelled_at=now() where session=$1',[lesson.id]);await db.query('delete from notifications where session=$1',[lesson.id])}
   if(['Tamamlandı','Katılmadı'].includes(l.status))await db.query('update participants set attendance=$1 where session=$2',[l.status==='Tamamlandı'?'Katıldı':'Katılmadı',lesson.id]);
   if(l.note)await db.query("insert into progress(student,kind,title,note,visible) values($1,'Özel not',$2,$3,false)",[id,'Aktarılan ders / '+l.date,l.note]);count.lessons++
  }
  for(const p of old.plans.filter(x=>x.sid===s.id)){
   const plan=await one(db,'insert into annual_plans(student,title,start_date,end_date) values($1,$2,$3,$4) returning id',[id,p.title,p.start,p.end]);
   for(const g of p.goals)await db.query('insert into goals(plan,title,done) values($1,$2,$3)',[plan.id,g.name,!!g.done]);count.plans++
  }
 }
 if(v.memo&&old.memo)await db.query("update settings set memo=concat_ws(E'\n',nullif(memo,''),$1)",[old.memo]);return count
}

