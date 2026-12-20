import {PGlite} from '@electric-sql/pglite';
import {readFile} from 'node:fs/promises';
import {randomBytes,scrypt as derive,timingSafeEqual,createHash} from 'node:crypto';
import {promisify} from 'node:util';
const scrypt=promisify(derive);
export const rows=async(db,sql,params=[]) => (await db.query(sql,params)).rows;
export const one=async(db,sql,params=[]) => (await rows(db,sql,params))[0];
export function demand(condition,message,status=400){if(!condition)throw Object.assign(new Error(message),{status})}
export function word(value,label='Alan',max=250){demand(typeof value==='string'&&value.trim()&&value.trim().length<=max,label+' geçersiz.');return value.trim()}
export function number(v,min,max){const n=Number(v);demand(Number.isInteger(n)&&n>=min&&n<=max,'Sayı aralık dışında.');return n}
export function admin(u){demand(u?.role==='admin','Yönetici yetkisi gerekiyor.',403)}
export function staff(u){demand(['teacher','admin'].includes(u?.role),'Eğitmen yetkisi gerekiyor.',403)}
export async function scope(db,u,id){
 demand(u,'Oturum açın.',401);
 const s=await one(db,`select s.* from students s where s.id=$1 and ($2='admin' or exists(select 1 from staff_students a join teachers t on a.teacher=t.id where t.profile_id=$3 and a.student=s.id) or exists(select 1 from student_access a where a.profile=$3 and a.student=s.id))`,[id,u.role,u.id]);
 demand(s,'Öğrenciye erişim yok.',403);return s
}
export async function credentials(db,v){
 const login=word(v.login,'Kullanıcı adı',100).toLowerCase(),name=word(v.name,'Ad');
 demand(v.password?.length>=10&&v.password.length<=150,'Parola 10–150 karakter olmalı.');
 demand(['admin','teacher','family'].includes(v.role),'Rol geçersiz.');
 const salt=randomBytes(16).toString('hex'),hash=(await scrypt(v.password,salt,64)).toString('hex');
 const user=await one(db,'insert into profiles(login,name,role) values($1,$2,$3) returning id,name,role',[login,name,v.role]);
 await db.query('insert into local_identity.credentials values($1,$2)',[user.id,salt+':'+hash]);return user
}
export async function signin(db,login,password){
 const found=await one(db,'select p.*,c.hash from profiles p join local_identity.credentials c on c.profile=p.id where login=$1',[String(login).toLowerCase()]);
 const [salt,expected]=(found?.hash||'dummy:'+('00'.repeat(64))).split(':');
 const actual=await scrypt(String(password).slice(0,150),salt,64);
 demand(timingSafeEqual(actual,Buffer.from(expected,'hex'))&&found,'Kullanıcı adı veya parola hatalı.',401);
 const token=randomBytes(32).toString('hex');await db.query("insert into local_identity.sessions values($1,$2,now()+interval '12 hours')",[digest(token),found.id]);return token
}
export async function updatePassword(db,profileId,newPassword){
 demand(typeof newPassword==='string'&&newPassword.length>=10&&newPassword.length<=150,'Parola 10–150 karakter olmalı.');
 const salt=randomBytes(16).toString('hex'),hash=(await scrypt(newPassword,salt,64)).toString('hex');
 await db.query('update local_identity.credentials set hash=$1 where profile=$2',[salt+':'+hash,profileId]);
}
export async function verifyPassword(db,profileId,password){
 const found=await one(db,'select hash from local_identity.credentials where profile=$1',[profileId]);
 const [salt,expected]=(found?.hash||'dummy:'+('00'.repeat(64))).split(':');
 const actual=await scrypt(String(password||'').slice(0,150),salt,64);
 demand(timingSafeEqual(actual,Buffer.from(expected,'hex'))&&found,'Mevcut parola hatalı.',401);
}
export const digest=v=>createHash('sha256').update(v).digest('hex');
export async function openDb(path){
 const db=new PGlite(path);await db.waitReady;
 if(!(await one(db,"select to_regclass('academy.profiles') as existing")).existing){
  await db.transaction(async tx=>{
   await tx.exec(await readFile(new URL('../supabase/migrations/001_academy.sql',import.meta.url),'utf8'));
   for(const name of ['Piyano','Keman','Gitar','Bağlama','Şan','Flüt','Çello','Davul','Ney','Kanun','Ud','Resim'])await tx.query("insert into programs(name,ages,mode,minutes) values($1,'+6 yaş','Birebir ve grup',60)",[name]);
   await tx.query("update settings set wa=$1,address=$2,map_url=$3 where id=1",['https://wa.me/message/RNFDSIGIQPIOC1','Canik Sanat Akademi C.S.A., Hasköy, 55080 Canik/Samsun','https://maps.app.goo.gl/JCeW9DD81Q1VcMvL6?g_st=aw']);
   for(const [name,bio] of [['Suna Alan','Görsel Sanatlar'],['Özgür Feryat Şenocak','Müzik Öğretmeni'],['Kübra Koçyiğit','Müzik Öğretmeni'],['Mehmet Ali Erdoğan','Müzik Öğretmeni'],['Tuba Eroğlu','Görsel Sanatlar']]){
    await tx.query("insert into teachers(name,bio,published) values($1,$2,true) on conflict(name) do nothing",[name,bio]);
   }
   await tx.exec("insert into rooms(name,capacity) values('Derslik 1',4);insert into content(kind,title,body,media) values('event','Yeni Dönem Müzik ve Resim Kayıtları','+6 yaş tüm öğrencilerimiz için 60 dakikalık birebir ve grup müzik kursları ile resim atölyesi kayıtlarımız devam ediyor. Bilgi ve kayıt için 0551 875 86 56 numaralı telefondan veya WhatsApp hattımızdan ulaşabilirsiniz.',''),('event','Atölye ve Dinleti Paylaşımları','Kurs duyurularımız, öğrenci dinletileri, sergi tarihleri ve etkinlik fotoğraflarımız düzenli olarak bu alanda paylaşılacaktır.','prova.webp'),('faq','Derslere nasıl kayıt olabilirim?','0551 875 86 56 numaralı telefondan veya WhatsApp hattımız üzerinden doğrudan bilgi alıp kayıt oluşturabilirsiniz.',''),('faq','Yaş grubu ve ders süreleri nasıldır?','Tüm müzik ve resim kurslarımız +6 yaş için uygundur ve ders süreleri 60 dakikadır.','');");
  });
 }else{
  await db.exec("alter table academy.students add column if not exists email text not null default '', add column if not exists guardian_name text not null default '', add column if not exists photo_consent boolean not null default false, add column if not exists active boolean not null default true; alter table academy.progress add column if not exists stage text not null default '', add column if not exists done boolean not null default false; alter table academy.settings add column if not exists address text not null default '', add column if not exists map_url text not null default '';");
 }
 await db.exec('set search_path=academy,public');return db
}
export async function notice(db,student,key,kind,message,at=new Date(),session=null){
 await db.query('insert into notifications(student,dedupe,kind,message,deliver_at,session) values($1,$2,$3,$4,$5,$6) on conflict(dedupe) do update set message=excluded.message,deliver_at=excluded.deliver_at',[student,key,kind,message,at,session])
}
export async function deliver(db){
 await db.exec("insert into deliveries(event,recipient) select n.id,a.profile from notifications n join student_access a on a.student=n.student where n.deliver_at<=now() on conflict do nothing")
}

