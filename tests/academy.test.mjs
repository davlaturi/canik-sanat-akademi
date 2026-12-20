import test from 'node:test';
import assert from 'node:assert/strict';
import {openDb,one,rows,credentials,signin,scope} from '../server/core.mjs';
import {command,snapshot,applyTrial,showcase} from '../server/academy.mjs';
import {occurrences} from '../server/scheduling.mjs';
import {importLegacy} from '../server/import.mjs';
test('Yerel akademi kabul senaryoları',async t=>{
 const db=await openDb();t.after(()=>db.close());
 const tx=fn=>db.transaction(fn);
 const person=async(name,role)=>credentials(db,{name,login:name,password:'Test-akademi-4589',role});
 const admin=await person('Yönetici','admin'),ta=await person('E1','teacher'),tb=await person('E2','teacher'),fa=await person('V1','family'),fb=await person('V2','family');
 const teacher=async p=>(await one(db,'insert into teachers(name,profile_id) values($1,$2) returning id',[p.name,p.id])).id;
 const teacher1=await teacher(ta),teacher2=await teacher(tb),prog=(await one(db,'select id from programs limit 1')).id;
 const room=(await one(db,'select id from rooms')).id,room2=(await one(db,"insert into rooms(name,capacity) values('Salon B',4) returning id")).id;
 const student=async n=>(await one(db,"insert into students(name,program,level) values($1,$2,'Orta') returning id",[n,prog])).id;
 const a=await student('Öğrenci A'),b=await student('Öğrenci B'),c=await student('Öğrenci C');
 await db.query('insert into student_access values($1,$2),($3,$4)',[fa.id,a,fb.id,b]);
 const cmd=(u,op,v)=>tx(x=>command(x,u,op,v));
 const start={date:'2035-05-01',time:'10:00',frequency:'Tek',program:prog,teacher:teacher1,room,minutes:45,capacity:2,students:[a]};
 let first,src,credit;
 await t.test('Oturum ve yönetici sınırı',async()=>{assert.equal((await signin(db,fa.name,'Test-akademi-4589')).length,64);await assert.rejects(signin(db,fa.name,'yanlış'));await assert.rejects(cmd(fa,'settings',{}));await assert.rejects(snapshot(db,null))});
 await t.test('Önizleme, aylık tarih ve atomik seri',async()=>{
  assert.equal(occurrences({...start,date:'2036-01-31',frequency:'Aylık',until:'2036-03-31'})[1].toISOString().slice(0,10),'2036-02-29');
  await cmd(admin,'preview',start);assert.equal((await rows(db,'select * from sessions')).length,0);
  first=(await cmd(admin,'schedule',start)).ids[0];await assert.rejects(cmd(admin,'schedule',{...start,date:'2035-04-24',frequency:'Haftalık',until:'2035-05-01'}));assert.equal((await rows(db,'select * from sessions')).length,1)
 });
 await t.test('Oda, eğitmen, öğrenci çakışmaları ve son koltuk',async()=>{
  for(const patch of [{teacher:teacher2,students:[b]},{room:room2,students:[b]},{room:room2,teacher:teacher2}])await assert.rejects(cmd(admin,'schedule',{...start,...patch}));
  const result=await Promise.allSettled([cmd(admin,'join',{session:first,student:b}),cmd(admin,'join',{session:first,student:c})]);assert.equal(result.filter(x=>x.status==='fulfilled').length,1);
  assert.equal((await rows(db,'select * from participants where session=$1',[first])).length,2)
 });
 await t.test('Aileler ve eğitmen arasında satır ve dosya gizliliği',async()=>{
  await assert.rejects(scope(db,fb,a));await assert.rejects(scope(db,tb,a));await assert.rejects(cmd(ta,'settings',{}));
  for(const kind of ['Özel not','Ders özeti','Ödev','Repertuvar','Materyal'])await cmd(ta,'progress',{student:a,kind,title:kind,due:'2035-05-10',bpm:70,file:Buffer.from('%PDF-1.4 test').toString('base64'),filename:'etut.pdf'});
  await assert.rejects(cmd(fa,'progress',{student:a}));const family=await snapshot(db,fa);
  assert.deepEqual(family.students.map(x=>x.id),[a]);assert(family.participants.every(x=>x.student===a));assert(!family.progress.some(x=>x.kind==='Özel not'));assert(family.progress.some(x=>x.filename==='etut.pdf'));
  const other=await snapshot(db,fb);assert.equal(other.progress.length,0);
 });
 await t.test('Yoklama, bildirim tekrarı ve düzeltme',async()=>{
  for(let i=0;i<2;i++)await cmd(ta,'attendance',{session:first,student:a,status:'Katılmadı'});
  const f=await snapshot(db,fa);assert.equal(f.notifications.filter(x=>x.kind==='Devamsızlık').length,1);await snapshot(db,fa);
  await cmd(ta,'attendance',{session:first,student:a,status:'İzinli'});assert(!(await snapshot(db,fa)).notifications.some(x=>x.kind==='Devamsızlık'))
 });
 await t.test('Kısmi iptal, telafi ve çift kullanma',async()=>{
  const res=await cmd(ta,'cancel',{session:first,student:a});assert(res.eligible);assert.equal((await one(db,'select cancelled from sessions where id=$1',[first])).cancelled,false);
  await assert.rejects(cmd(ta,'cancel',{session:first,student:a}));credit=(await one(db,'select id from credits')).id;
  const r=await cmd(ta,'newMakeup',{...start,date:'2035-05-10',student:a,credit});src=r.ids[0];await assert.rejects(cmd(ta,'newMakeup',{...start,date:'2035-05-12',student:a,credit}));
  assert.equal((await one(db,'select used_session from credits where id=$1',[credit])).used_session,src)
 });
 await t.test('24 saatten az kala iptal hakkı üretmez',async()=>{
  const at=new Date(Date.now()+2*3600000);await db.query("update sessions set starts=$1,ends=$1::timestamptz+interval '45 minutes' where id=$2",[at,src]);
  assert.equal((await cmd(ta,'cancel',{session:src,student:a})).eligible,false)
 });
 await t.test('Özel ve herkese açık vitrin; onay sürümü',async()=>{
  await cmd(admin,'settings',{wa:'905550000000',hours:24,notice:'Yerel kabul testi için örnek metin.'});
  const pub=await showcase(db);assert(!('applications' in pub));await applyTrial(db,{name:'Test',contact:'test@example.invalid',age:18,program:prog,availability:'Cuma',ack:true,version:pub.settings.notice_version,photo:false});
  const adm=await snapshot(db,admin);assert.equal(adm.applications[0].photo_consent,false);assert(!('applications' in await snapshot(db,fa)));await assert.rejects(applyTrial(db,{version:0,ack:true}))
 });
 await t.test('Eski veri seçimi ve yeniden aktarım',async()=>{
  const v={ids:['s1'],data:{students:[{id:'s1',name:'Eski kayıt',inst:'Piyano'}],lessons:[],plans:[{sid:'s1',title:'Çalışma',start:'2030-01-01',end:'2031-01-01',goals:[{name:'Hedef',done:true}]}]}};
  assert.equal((await tx(x=>importLegacy(x,admin,v))).plans,1);assert.equal((await tx(x=>importLegacy(x,admin,v))).students,0)
 });
 await t.test('Faz 1: Parola, başvuru dönüşümü, arşivleme ve çalışma kaydı düzenleme',async()=>{
  // Parola değiştirme ve sıfırlama
  await assert.rejects(cmd(fa,'changePassword',{current:'yanlış-parola',next:'Yeni-parola-1234'}));
  await cmd(fa,'changePassword',{current:'Test-akademi-4589',next:'Yeni-parola-1234'});
  await assert.rejects(signin(db,fa.name,'Test-akademi-4589'));
  assert.equal((await signin(db,fa.name,'Yeni-parola-1234')).length,64);
  await assert.rejects(cmd(ta,'resetPassword',{profile:fa.id,password:'Sifirlanan-9876'}));
  await cmd(admin,'resetPassword',{profile:fa.id,password:'Sifirlanan-9876'});
  assert.equal((await signin(db,fa.name,'Sifirlanan-9876')).length,64);
  // Başvuruyu öğrenciye dönüştürme ve öğrenci arşivleme
  const appId=(await snapshot(db,admin)).applications[0].id;
  const conv=await cmd(admin,'convertApplication',{id:appId,level:'Başlangıç',guardian_name:'Veli Test',teacher:teacher1});
  assert(conv.student);
  assert.equal((await snapshot(db,admin)).applications.find(x=>x.id===appId).status,'Kayıt oldu');
  await cmd(admin,'student',{id:conv.student,name:'Test Arşiv',program:prog,level:'Orta',phone:'05551112233',guardian_name:'Veli Test',photo_consent:true,active:false});
  const archived=(await snapshot(db,admin)).students.find(x=>x.id===conv.student);
  assert.equal(archived.active,false);assert.equal(archived.guardian_name,'Veli Test');assert.equal(archived.photo_consent,true);
  // Çalışma kaydı düzenleme, aşama/tamamlama ve silme (yetki sınırıyla)
  await cmd(ta,'progress',{student:a,kind:'Repertuvar',title:'Sonat No.1',stage:'Çalışılıyor',bpm:72});
  const rep=(await snapshot(db,ta)).progress.find(x=>x.title==='Sonat No.1');
  assert.equal(rep.stage,'Çalışılıyor');
  await assert.rejects(cmd(tb,'editProgress',{id:rep.id,title:'Yetkisiz',stage:'Prova'}));
  await assert.rejects(cmd(fa,'toggleProgress',{id:rep.id,stage:'Tamamlandı'}));
  await cmd(ta,'toggleProgress',{id:rep.id,stage:'Sahneye Hazır'});
  await cmd(ta,'editProgress',{id:rep.id,title:'Sonat No.1 (Rev)',stage:'Tamamlandı',bpm:96,note:'Sahneye hazır'});
  const updated=(await snapshot(db,ta)).progress.find(x=>x.id===rep.id);
  assert.equal(updated.title,'Sonat No.1 (Rev)');assert.equal(updated.stage,'Tamamlandı');assert.equal(updated.done,true);assert.equal(updated.bpm,96);
  await cmd(ta,'deleteProgress',{id:rep.id});
  assert(!(await snapshot(db,ta)).progress.some(x=>x.id===rep.id));
  // Eğitici atama ve kaldırma bilgisi (karne için) ve adres/harita ayarları
  await cmd(admin,'assign',{teacher:teacher1,student:a});
  const famSnap=await snapshot(db,fa);
  assert(famSnap.assignments.some(x=>x.student===a&&x.teacher_name===ta.name));
  await cmd(admin,'assign',{teacher:teacher2,student:b});
  assert((await snapshot(db,admin)).assignments.some(x=>x.student===b&&x.teacher_id===teacher2));
  await cmd(admin,'assign',{teacher:teacher2,student:b,remove:true});
  assert(!(await snapshot(db,admin)).assignments.some(x=>x.student===b&&x.teacher_id===teacher2));
  await cmd(admin,'settings',{wa:'905550000000',address:'Belediye Evleri Mah. Canik / Samsun',map_url:'<iframe src="https://www.google.com/maps/embed?pb=!1m18"></iframe>',hours:24,notice:'Aydınlatma metni'});
  const pub2=await showcase(db);
  assert.equal(pub2.settings.address,'Belediye Evleri Mah. Canik / Samsun');
  assert.equal(pub2.settings.map_url,'https://www.google.com/maps/embed?pb=!1m18');
 });
});

