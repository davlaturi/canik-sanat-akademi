import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createReadStream} from 'node:fs';
import {mkdir,stat} from 'node:fs/promises';
import {openDb,one,demand,digest,credentials,signin,scope,deliver} from './core.mjs';
import {showcase,snapshot,command,applyTrial} from './academy.mjs';
import {importLegacy} from './import.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),port=Number(process.env.PORT||8784);
const state=process.env.ACADEMY_DATA||path.join(root,'.local-data');
await mkdir(state,{recursive:true});const db=await openDb(state);
const types={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',ttf:'font/ttf',webp:'image/webp',png:'image/png',jpg:'image/jpeg',mp3:'audio/mpeg',mp4:'video/mp4'};
async function staticFile(req,res,url){
 const name=url==='/'?'index.html':url.slice(1),mime=types[name.split('.').pop()];
 demand(mime&&/^(?:src\/)?[a-zA-Z0-9_.-]+$/.test(name),'Bulunamadı.',404);
 const filename=path.join(root,name);let size;try{size=(await stat(filename)).size}catch{demand(false,'Bulunamadı.',404)}
 const h={'Content-Type':mime,'Cache-Control':'no-cache','Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff'};
 let start=0,end=size-1,status=200;
 if(req.headers.range){const m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range);demand(m,'Aralık geçersiz.',416);start=Number(m[1]);end=m[2]?Math.min(end,Number(m[2])):end;demand(start<=end,'Aralık geçersiz.',416);h['Content-Range']=`bytes ${start}-${end}/${size}`;status=206}
 res.writeHead(status,{...h,'Content-Length':end-start+1});if(req.method==='HEAD')res.end();else createReadStream(filename,{start,end}).pipe(res)
}
const attempts=new Map();
function limited(key,max){const t=Date.now();let a=attempts.get(key);if(!a||a.end<t){a={n:0,end:t+60000};attempts.set(key,a)}demand(++a.n<=max,'Bir dakika sonra tekrar deneyin.',429)}
async function body(req){let size=0;const data=[];for await(const b of req){size+=b.length;demand(size<17*1024*1024,'Dosya çok büyük.',413);data.push(b)}try{return JSON.parse(Buffer.concat(data).toString()||'{}')}catch{demand(false,'Geçersiz veri.')}}
const server=http.createServer(async(req,res)=>{
 try{
  const host=req.headers.host;demand(['127.0.0.1:'+port,'localhost:'+port].includes(host),'Yerel adres gerekli.',403);
  const url=new URL(req.url,'http://'+host).pathname;
  if(!url.startsWith('/api/')){demand(['GET','HEAD'].includes(req.method),'Yöntem desteklenmiyor.',405);return await staticFile(req,res,url)}
  const token=(req.headers.cookie||'').match(/(?:^|; )canik_session=([a-f0-9]{64})/)?.[1]||'';
  let user=token?await one(db,'select p.id,p.name,p.role from profiles p join local_identity.sessions s on p.id=s.profile where s.token=$1 and expires>now()',[digest(token)]):null;
  res.setHeader('Cache-Control','no-store');let result;
  if(req.method==='GET'){
   if(url==='/api/public')result=await showcase(db);
   else if(url==='/api/me')result={user,setup:!(await one(db,'select id from profiles limit 1'))};
   else if(url==='/api/panel')result=await db.transaction(tx=>snapshot(tx,user));
   else if(url.startsWith('/api/file/')){
    demand(user,'Oturum açın.',401);const id=url.slice(10);
    const e=await one(db,'select p.student,p.visible,t.profile_id from progress p left join teachers t on t.id=p.author where p.id=$1',[id]);demand(e,'Dosya bulunamadı.',404);await scope(db,user,e.student);demand(user.role==='admin'||e.visible||(user.role==='teacher'&&e.profile_id===user.id),'Erişim yok.',403);
    const f=await one(db,'select * from materials where entry=$1',[id]);demand(f,'Dosya bulunamadı.',404);
    res.writeHead(200,{'Content-Type':f.mime,'Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(f.filename),'X-Content-Type-Options':'nosniff'});return res.end(Buffer.from(f.bytes))
   }else demand(false,'Bulunamadı.',404)
  }else{
   demand(req.method==='POST'&&req.headers['content-type']?.startsWith('application/json'),'JSON POST gerekli.',415);
   demand(req.headers.origin==='http://'+host,'Aynı kaynak gerekli.',403);
   const v=await body(req);
   if(url==='/api/login'||url==='/api/setup'){
    limited('auth',25);const t=await db.transaction(async tx=>{
     if(url==='/api/setup'){demand(!await one(tx,'select id from profiles limit 1'),'Kurulum tamamlandı.',409);await credentials(tx,{...v,role:'admin'})}return signin(tx,v.login,v.password)
    });res.setHeader('Set-Cookie','canik_session='+t+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=43200')
   }else if(url==='/api/logout'){await db.query('delete from local_identity.sessions where token=$1',[digest(token)]);res.setHeader('Set-Cookie','canik_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0')}
   else if(url==='/api/trial'){limited('trial',10);await applyTrial(db,v)}
   else if(url.startsWith('/api/action/'))result=await db.transaction(tx=>url.endsWith('/import')?importLegacy(tx,user,v):command(tx,user,url.slice(12),v));
   else demand(false,'Bulunamadı.',404)
  }
  res.writeHead(200,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(result||{ok:true}))
 }catch(e){
 const message=e.status?e.message:({23505:'Aynı kayıt zaten var.',23514:'Değerleri ve tarih aralığını kontrol edin.',23503:'Bağlı kayıt bulunamadı.', '22P02':'Seçimleri kontrol edin.'}[e.code]||'İşlem tamamlanamadı. Girdiğiniz bilgileri kontrol edin.');
 if(!e.status&&!e.code)console.error(e.name,e.message);
 res.writeHead(e.status||400,{'Content-Type':'application/json'});res.end(JSON.stringify({error:message}))
 }
});
await new Promise((ok,bad)=>{server.once('error',bad);server.listen(port,'127.0.0.1',ok)});console.log('Akademi hazır: http://127.0.0.1:'+port);
setInterval(()=>deliver(db).catch(()=>{}),60000).unref();

