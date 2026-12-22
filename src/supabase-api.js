import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL='https://gvzjystdafyjgbjazmvp.supabase.co';
const SUPABASE_KEY='sb_publishable_jpbAo0zA-u3d9KhPxFvt1Q_uALeQ4MD';
const DOMAIN='caniksanatakademi.com';

export const supabase=createClient(SUPABASE_URL,SUPABASE_KEY,{
 auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}
});

function toEmail(login){
 const tr={ç:'c',ğ:'g',ı:'i',İ:'i',ö:'o',ş:'s',ü:'u',Ç:'c',Ğ:'g',I:'i',Ö:'o',Ş:'s',Ü:'u'};
 const raw=String(login||'').trim().replace(/[çğıİöşüÇĞIOÖŞÜ]/g,ch=>tr[ch]||ch).toLowerCase();
 return raw.includes('@')?raw:`${raw}@${DOMAIN}`;
}

function b64ToBytes(b64){
 const bin=atob(b64);
 const bytes=new Uint8Array(bin.length);
 for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
 return bytes;
}

function guessMime(filename){
 const ext=String(filename||'').split('.').pop().toLowerCase();
 return {pdf:'application/pdf',mp3:'audio/mpeg',wav:'audio/wav',ogg:'audio/ogg',mp4:'video/mp4'}[ext]||'application/octet-stream';
}

export async function supabaseApi(path,body){
 if(path==='public'){
  const {data,error}=await supabase.rpc('csa_public');
  if(error)throw new Error(error.message||'Kurs bilgileri yüklenemedi.');
  return data;
 }
 if(path==='me'){
  const {data,error}=await supabase.rpc('csa_me');
  if(error)throw new Error(error.message||'Oturum kontrol edilemedi.');
  return data;
 }
 if(path==='panel'){
  const {data,error}=await supabase.rpc('csa_panel');
  if(error)throw new Error(error.message||'Panel verileri yüklenemedi.');
  return data;
 }
 if(path==='login'){
  const email=toEmail(body?.login);
  const {error}=await supabase.auth.signInWithPassword({email,password:String(body?.password||'')});
  if(error)throw new Error('Kullanıcı adı veya parola hatalı.');
  return {ok:true};
 }
 if(path==='logout'){
  await supabase.auth.signOut();
  return {ok:true};
 }
 if(path==='trial'){
  const {data,error}=await supabase.rpc('csa_trial',{v:body||{}});
  if(error)throw new Error(error.message||'Başvuru gönderilemedi.');
  return data||{ok:true};
 }
 if(path.startsWith('action/')){
  const op=path.slice(7);
  if(op==='changePassword'){
   const {data:uData}=await supabase.auth.getUser();
   const email=uData?.user?.email;
   if(!email)throw new Error('Oturum açın.');
   const {error:vErr}=await supabase.auth.signInWithPassword({email,password:String(body?.current||'')});
   if(vErr)throw new Error('Mevcut parola hatalı.');
   if(String(body?.next||'').length<10)throw new Error('Yeni parola en az 10 karakter olmalı.');
   const {error}=await supabase.auth.updateUser({password:String(body.next)});
   if(error)throw new Error(error.message||'Parola güncellenemedi.');
   return {ok:true};
  }
  if(op==='account'||op==='resetPassword'){
   throw new Error('Yeni kullanıcı ekleme ve parola sıfırlama işlemleri güvenlik gereği Supabase Auth panelinden yapılır.');
  }
  if(op==='import'){
   throw new Error('Eski yerel aktarım yalnızca yerel sunucu modunda kullanılır.');
  }
  let payload={...(body||{})};
  if(op==='progress'&&payload.kind==='Materyal'&&payload.file){
   const mime=guessMime(payload.filename);
   const bytes=b64ToBytes(payload.file);
   const safeName=String(payload.filename||'materyal').replace(/[^a-zA-Z0-9._-]+/g,'_').slice(0,80);
   const storagePath=`${payload.student}/${Date.now()}-${safeName}`;
   const {error:upErr}=await supabase.storage.from('materials').upload(storagePath,bytes,{contentType:mime,upsert:false});
   if(upErr)throw new Error('Materyal yüklenemedi: '+upErr.message);
   delete payload.file;
   payload.storage_path=storagePath;
   payload.mime=mime;
  }
  const {data,error}=await supabase.rpc('csa_command',{op,v:payload});
  if(error)throw new Error(error.message||'İşlem tamamlanamadı.');
  return data||{ok:true};
 }
 throw new Error('Bilinmeyen istek: '+path);
}

export async function supabaseMaterial(id){
 const {data,error}=await supabase.rpc('csa_material_info',{entry_id:id});
 if(error||!data?.storage_path)throw new Error(error?.message||'Materyal bulunamadı.');
 const {data:blob,error:dlErr}=await supabase.storage.from('materials').download(data.storage_path);
 if(dlErr||!blob)throw new Error('Materyal indirilemedi.');
 return {blob,filename:data.filename||'materyal'};
}
