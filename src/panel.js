import {api,e,day,time,input,area,select,check,choices,options,act,empty,dialog,message,formData} from './ui.js';
let state,route,selectedStudent='',selectedDay=day(new Date()),teacherFilter='',roomFilter='',query='',refresh;
const names={'admin':'Yönetici','teacher':'Eğitmen','family':'Veli / Öğrenci'};
const headings={defter:'Akademi Defteri',takvim:'Ders takvimi',ogrenciler:'Öğrenci dosyaları',planlar:'Yıllık planlar',yonetim:'Akademi yönetimi'};
const byId=(list,id)=>list.find(x=>x.id===id);
const label=(list,id)=>byId(list,id)?.name||'—';
const link=(id,title)=>'<a href="#'+id+'">'+title+'</a>';
const block=(title,content)=>'<section class="panel-block"><h2>'+title+'</h2>'+content+'</section>';
const bar=(...s)=>'<div class="toolrow">'+s.join('')+'</div>';
const list=(a,fn,t='Henüz kayıt yok.')=>a.length?a.map(fn).join(''):empty(t);
function line(title,sub='',actions=''){return '<article class="record"><div><strong>'+e(title)+'</strong><p>'+e(sub)+'</p></div>'+actions+'</article>'}
const admin=()=>state.u.role==='admin',family=()=>state.u.role==='family';
function studentSelect(){return select('focus','Öğrenci',options(state.students),selectedStudent)}
function people(s){return state.participants.filter(p=>p.session===s.id)}
function lessonRow(s){
 const members=people(s).filter(p=>!family()||p.student===selectedStudent),text=members.map(p=>label(state.students,p.student)+(p.cancelled_at?' (iptal)':p.attendance?' ('+p.attendance+')':'')).join(', ');
 return line(time(s.starts)+' · '+s.program_name,(s.cancelled?'İptal · ':'')+s.teacher_name+' · '+s.room_name+' · '+text+(family()?'':' · '+members.filter(p=>!p.cancelled_at).length+'/'+s.capacity),family()?'':act('session','Dersi aç',s.id,true))
}
function familyLessons(){const ids=new Set(state.participants.filter(p=>p.student===selectedStudent).map(p=>p.session));return state.sessions.filter(s=>ids.has(s.id))}
function progressRows(data){return list(data,x=>line(x.title,[x.kind,x.due&&String(x.due).slice(0,10),x.bpm&&x.bpm+' BPM',x.note].filter(Boolean).join(' · '),x.filename?bar(act('viewMaterial','Materyali aç',x.id,true),'<a class="secondary" href="/api/file/'+x.id+'">İndir</a>'):''))}
function plansView(){
 const data=state.plans.filter(p=>p.student===selectedStudent);return list(data,p=>{const goals=state.goals.filter(g=>g.plan===p.id);return '<section class="plan-detail"><h3>'+e(p.title)+'</h3><p>'+e(String(p.start_date).slice(0,10))+' – '+e(String(p.end_date).slice(0,10))+' · '+goals.filter(g=>g.done).length+'/'+goals.length+' hedef</p>'+goals.map(g=>'<label class="tick"><input type="checkbox" data-goal="'+g.id+'" '+(g.done?'checked':'')+' '+(family()?'disabled':'')+'>'+e(g.title)+'</label>').join('')+'</section>'})
}
function studentFile(){
 const s=byId(state.students,selectedStudent);if(!s)return empty('Bu hesaba henüz öğrenci bağlanmadı.');
 const records=state.progress.filter(x=>x.student===s.id),attendance=state.participants.filter(p=>p.student===s.id&&!p.cancelled_at);
 const next=familyLessons().filter(l=>!l.cancelled&&new Date(l.starts)>=new Date()&&people(l).some(p=>p.student===s.id&&!p.cancelled_at));
 return bar(studentSelect(),family()?'':act('progress','Çalışma kaydı ekle'),admin()?act('student','Profili düzenle',s.id,true):'',family()?'':act('share','WhatsApp özeti',s.id,true))+
 line(s.name,label(state.programs,s.program)+' · '+s.level)+
 block('Sıradaki ders',next.length?lessonRow(next[0]):empty('Planlanmış yeni ders yok.'))+
 block('Haftalık ödevler',progressRows(records.filter(x=>x.kind==='Ödev')))+
 block('Eğitmen notları',progressRows(records.filter(x=>['Ders özeti','Özel not'].includes(x.kind))))+
 block('Yoklama',line('Katılmadı: '+attendance.filter(p=>p.attendance==='Katılmadı').length,'Katıldı: '+attendance.filter(p=>p.attendance==='Katıldı').length+' · İzinli: '+attendance.filter(p=>p.attendance==='İzinli').length)+list(attendance.filter(p=>p.attendance),p=>line(time(byId(state.sessions,p.session).starts),p.attendance)))+
 block('Ders programı',list(familyLessons(),lessonRow))+block('Nota ve kayıtlar',progressRows(records.filter(x=>x.kind==='Materyal')))+block('Tamamlanan repertuvar',progressRows(records.filter(x=>x.kind==='Repertuvar')))+block('Telafi hakları',list(state.credits.filter(c=>c.student===s.id),c=>line(c.used_session?'Kullanıldı':'Kullanılabilir',label(state.programs,c.program),family()||c.used_session?'':act('makeup','Boş yer seç',c.id,true))))+
 block('Bildirimler',list(state.notifications.filter(n=>n.student===s.id),n=>line(n.kind,n.message)))+(family()?block('Yıllık plan',plansView()):'')
}
function calendar(){
 const data=state.sessions.filter(s=>day(new Date(s.starts))===selectedDay&&(!teacherFilter||s.teacher===teacherFilter)&&(!roomFilter||s.room===roomFilter));
 return bar(input('day','Gün','date',selectedDay),select('tf','Eğitmen',[['','Tümü'],...options(state.teachers)],teacherFilter,''),select('rf','Derslik',[['','Tümü'],...options(state.rooms)],roomFilter,''),act('schedule','Ders planla'))+list(data,lessonRow,'Bu gün için ders bulunmuyor.')
}
function management(){return block('Hesaplar ve derslikler',bar(act('account','Hesap oluştur'),act('link','Veli bağlantısı', '',true),act('assign','Eğitmene öğrenci ata','',true),act('room','Derslik ekle','',true),act('settings','Kurum ayarları','',true),act('import','Eski kayıtları aktar','',true))+list(state.rooms,r=>line(r.name,'Kapasite: '+r.capacity)))+
 block('Deneme dersi başvuruları',list(state.applications,a=>line(a.name,a.contact+' · '+a.age+' yaş · '+label(state.programs,a.program)+' · '+a.availability+' · '+a.status+' · Görsel izni: '+(a.photo_consent?'Evet':'Hayır'),act('application','Durum',a.id,true))))+
 block('Programlar ve eğitmenler',state.programs.map(p=>line(p.name,p.mode+' · '+p.minutes+' dk',act('program','Düzenle',p.id,true))).join('')+state.teachers.map(t=>line(t.name,t.published?'Vitrinde':'Taslak',act('teacher','Profil ve medya',t.id,true))).join(''))+
 block('Galeri ve SSS',act('content','İçerik ekle')+state.content.map(c=>line(c.title,c.kind==='faq'?'SSS':'Galeri',act('content','Düzenle',c.id,true))).join(''))}
function html(){
 const nav=family()?[]:[['defter','Özet'],['takvim','Takvim'],['ogrenciler','Öğrenciler'],['planlar','Planlar'],...(admin()?[['yonetim','Yönetim']]:[])];
 document.getElementById('tabs').innerHTML=nav.map(([id,text])=>'<a class="'+(route===id?'on':'')+'" href="#'+id+'">'+text+'</a>').join('');
 let body;
 if(family())body=studentFile();
 else if(route==='yonetim'&&admin())body=management();
 else if(route==='takvim')body=calendar();
 else if(route==='planlar')body=bar(studentSelect(),act('plan','Yıllık plan ata'))+plansView();
 else if(route==='ogrenciler')body=bar(admin()?act('student','Öğrenci ekle'):'')+studentFile();
 else body=bar(act('schedule','Ders planla'),admin()?act('student','Öğrenci ekle','',true):'',link('ogrenciler','Öğrenci dosyaları'))+block('Bugünün dersleri',list(state.sessions.filter(s=>day(new Date(s.starts))===day(new Date())),lessonRow,'Bugün için planlanmış ders yok.'))+block('Eğitmen notu',line(state.settings.memo||'Kurum notu henüz eklenmedi.'))+block('Kullanılabilir telafi hakları',list(state.credits.filter(c=>!c.used_session),c=>line(label(state.students,c.student),label(state.programs,c.program),act('makeup','Boş yer seç',c.id,true))));
 return '<section class="desk-shell"><div class="desk-title"><div class="desk-identity"><img class="desk-seal" src="logo-crest.webp" alt="" aria-hidden="true" width="74" height="74" decoding="async"><div><p>'+e(state.u.name)+' · '+names[state.u.role]+'</p><h1>'+(family()?'Öğrenci paneli':headings[route]||headings.defter)+'</h1></div></div>'+act('logout','Çıkış','',true)+'</div>'+body+'</section>'
}
function paint(){document.getElementById('page').innerHTML=html()}
export function showPanel(data,current,reload){
 state=data;route=current;refresh=reload;if(!byId(state.students,selectedStudent))selectedStudent=state.students[0]?.id||'';paint()
}
const call=async(op,v)=>{const result=await api('action/'+op,v);await refresh();message('Kaydedildi');return result};
const generic=(op,title,fields,defaults={})=>dialog(title,fields,v=>call(op,{...defaults,...v}));
const stud=()=>select('student','Öğrenci',options(state.students),selectedStudent);
const teach=()=>select('teacher','Eğitmen',options(state.teachers));
function lessonDialog(id){
 const s=byId(state.sessions,id);dialog(time(s.starts),line(s.program_name,s.teacher_name+' · '+s.room_name+' · '+s.topic)+people(s).map(p=>line(label(state.students,p.student),p.cancelled_at?'İptal':p.attendance||'Yoklama bekliyor',p.cancelled_at?'':bar(act('attendance','Yoklama',s.id+'/'+p.student,true),act('cancel','İptal',s.id+'/'+p.student,true)))).join('')+(s.cancelled?'':bar(act('move','Tarihi değiştir',id,true),act('join','Öğrenci ekle',id,true))))
}
async function action(op,id){
 if(op==='viewMaterial'){
  const entry=byId(state.progress,id),response=await fetch('/api/file/'+id,{cache:'no-store'});
  if(!response.ok)throw new Error('Materyal açılamadı. Oturumu ve dosya erişimini kontrol edin.');
  const blob=await response.blob(),url=URL.createObjectURL(blob),mime=blob.type;
  const player=mime==='application/pdf'?'<iframe sandbox title="PDF nota" src="'+url+'"></iframe>':mime.startsWith('video/')?'<video controls playsinline src="'+url+'"></video>':'<audio controls src="'+url+'"></audio>';
  dialog(entry.title,'<div class="material-preview">'+player+'</div><a class="secondary" href="/api/file/'+id+'">Dosyayı indir</a>');
  document.getElementById('dialog').addEventListener('close',()=>{URL.revokeObjectURL(url);document.querySelector('.material-preview')?.replaceChildren()},{once:true});return
 }
 if(op==='logout'){await api('logout',{});return refresh()}
 if(op==='session')return lessonDialog(id);
 if(op==='student'){
  const s=byId(state.students,id)||{};return generic(op,id?'Öğrenciyi düzenle':'Öğrenci ekle',input('name','Ad soyad','text',s.name)+select('program','Branş',options(state.programs),s.program)+select('level','Seviye',['Başlangıç','Orta','İleri'],s.level)+input('phone','WhatsApp telefonu','tel',s.phone,'')+select('teacher','Eğitmen',[['','Daha sonra'],...options(state.teachers)],'',''),{id})
 }
 if(op==='plan')return generic(op,'Yıllık plan ata',stud()+input('title','Plan adı')+input('start','Başlangıç','date',day(new Date()))+input('end','Bitiş','date')+area('goals','Her satıra bir hedef','','required'));
 if(op==='schedule'){
  if(!state.students.length||!state.teachers.length||!state.rooms.length)return dialog('Ders planla','<p>Önce bir eğitmen hesabı, öğrenci ve derslik oluşturun. Eğitmen hesabıyla giriş yaptıysanız yöneticinin size öğrenci ataması gerekir.</p>');
  const fields=teach()+select('room','Derslik',options(state.rooms))+select('program','Branş',options(state.programs))+choices('students','Katılacak öğrenciler',state.students)+input('capacity','Kontenjan (birebir için 1)','number',1,'required min="1" max="100"')+input('date','İlk ders','date',selectedDay)+input('time','Başlangıç saati','time','10:00')+input('minutes','Süre (dakika)','number',45,'min="5" max="480" required')+select('frequency','Tekrar',['Tek','Haftalık','Aylık'])+input('until','Serinin son günü','date','','')+input('topic','Ders konusu','text','','');
  return dialog('Ders planla',fields,async v=>{const p=await api('action/preview',v);dialog('Programı onayla','<p>'+p.dates.length+' oturum · '+e(label(state.rooms,v.room))+'</p><ul>'+p.dates.map(d=>'<li>'+e(time(d))+'</li>').join('')+'</ul>',()=>call('schedule',v),'Oturumları oluştur');return false},'Tarihleri kontrol et')
 }
 if(op==='move'){const s=byId(state.sessions,id);return generic(op,'Dersi taşı',input('date','Yeni tarih','date',day(new Date(s.starts)))+input('time','Saat','time',new Date(s.starts).toLocaleTimeString('en-GB',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit'}))+select('room','Derslik',options(state.rooms),s.room)+(s.series?check('future','Bu oturum ve sonraki oturumlara uygula'):''),{session:id})}
 if(op==='join')return generic(op,'Gruba öğrenci ekle',stud(),{session:id});
 if(op==='attendance'||op==='cancel'){
  const [session,student]=id.split('/');return generic(op,op==='cancel'?'Öğrencinin dersini iptal et':'Yoklama',line(label(state.students,student),time(byId(state.sessions,session).starts))+(op==='attendance'?select('status','Durum',['Katıldı','Katılmadı','İzinli']):'<p>Derse en az '+state.settings.hours+' saat varsa telafi hakkı tanımlanır.</p>'),{session,student})
 }
 if(op==='makeup'){
  const c=byId(state.credits,id),candidates=state.sessions.filter(s=>!s.cancelled&&new Date(s.starts)>new Date()&&s.program===c.program&&people(s).filter(p=>!p.cancelled_at).length<s.capacity&&!people(s).some(p=>p.student===c.student));
  const occupied=state.sessions.filter(s=>!s.cancelled&&people(s).some(p=>p.student===c.student&&!p.cancelled_at));
  const slots=candidates.filter(s=>!occupied.some(o=>o.starts<s.ends&&o.ends>s.starts));
  const create=act('newMakeup','Birebir telafi planla',id,true);
  return slots.length?generic(op,'Telafi için boş yer seç',select('session','Uygun oturumlar',slots.map(s=>[s.id,time(s.starts)+' · '+s.teacher_name+' · '+s.room_name]))+create,{student:c.student,credit:id}):dialog('Telafi','<p>Boş grup yeri bulunmuyor. Uygun bir saat seçerek yeni bir telafi dersi oluşturabilirsiniz.</p>'+create)
 }
 if(op==='newMakeup'){const c=byId(state.credits,id);return generic('newMakeup','Telafi oturumu oluştur',teach()+select('room','Derslik',options(state.rooms))+input('date','Tarih','date',selectedDay)+input('time','Saat','time','10:00')+input('minutes','Süre','number',45),{credit:id,student:c.student})}
 if(op==='progress'){
  return dialog('Öğrenci çalışma kaydı',stud()+select('kind','Kayıt türü',['Ödev','Ders özeti','Özel not','Repertuvar','Materyal'])+input('title','Parça, etüt veya başlık')+area('note','Eğitmen notu')+input('due','Ödevin teslim tarihi','date',day(new Date()),'')+input('bpm','Metronom (BPM)','number','','min="20" max="400"')+input('upload','Materyal dosyası (en fazla 12 MB)','file','','accept=".pdf,.mp3,.wav,.ogg,.mp4"')+check('visible','Veli ve öğrenci görebilir',true),async(v,f)=>{
   if(v.kind==='Materyal'){const file=f.elements.upload.files[0];if(!file||file.size>12*1024*1024)throw Error('En fazla 12 MB dosya seçin.');v.filename=file.name;v.file=await new Promise((ok,bad)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=bad;r.readAsDataURL(file)})}delete v.upload;await call(op,v)
  })
 }
 if(op==='share'){
  const s=byId(state.students,id);const plans=state.plans.filter(p=>p.student===id).map(p=>{const g=state.goals.filter(x=>x.plan===p.id);return p.title+' · '+g.filter(x=>x.done).length+'/'+g.length+' hedef'});
  const latest=state.progress.find(x=>x.student===id&&x.kind==='Ders özeti'&&x.visible);
  const report=[s.name+' · '+label(state.programs,s.program)+' · '+s.level,'Katıldığı ders: '+state.participants.filter(p=>p.student===id&&p.attendance==='Katıldı').length,...plans,latest?.note].filter(Boolean).join('\n');
  let phone=s.phone.replace(/\D/g,'');if(phone.length===11&&phone[0]==='0')phone='90'+phone.slice(1);else if(phone.length===10)phone='90'+phone;
  return window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(report),'_blank','noopener,noreferrer')
 }
 await manageAction(op,id)
}

async function manageAction(op,id){
 if(!admin())return;
 if(op==='account')return generic(op,'Kullanıcı hesabı oluştur',input('name','Ad soyad')+input('login','Kullanıcı adı')+input('password','İlk parola','password','','minlength="10" maxlength="150" required')+select('role','Rol',[['family','Veli / Öğrenci'],['teacher','Eğitmen'],['admin','Yönetici']])+choices('students','Veli / Öğrenci rolü için bağlı öğrenciler',state.students)+select('teacher','Eğitmen rolü için mevcut eğitmen',[['','Yeni eğitmen'],...options(state.teachers.filter(t=>!t.profile_id))],'',''));
 if(op==='link')return generic(op,'Veli–öğrenci bağlantısı',select('profile','Veli / öğrenci hesabı',options(state.accounts.filter(a=>a.role==='family')))+stud()+check('remove','Bu bağlantıyı kaldır')+list(state.links,l=>line(label(state.accounts,l.profile),label(state.students,l.student))));
 if(op==='assign')return generic(op,'Öğrenci ata',teach()+stud());
 if(op==='room')return generic(op,'Derslik ekle',input('name','Derslik adı')+input('capacity','Kapasite','number',1,'required min="1" max="100"'));
 if(op==='settings'){const s=state.settings;return generic(op,'Kurum ayarları',input('wa','Kurumsal WhatsApp (ülke koduyla)','tel',s.wa,'')+input('hours','Telafi için asgari bildirim (saat)','number',s.hours,'min="0" max="720" required')+area('notice','Başvuru aydınlatma metni · metin yayımlandığında başvurular açılır',s.notice)+area('memo','Eğitmenlerle paylaşılacak kurum notu',s.memo))}
 if(op==='program'){const p=byId(state.programs,id);return generic(op,p.name,input('ages','Yaş grubu','text',p.ages)+select('mode','Biçim',['Birebir','Grup','Birebir ve grup'],p.mode)+input('minutes','Ders süresi','number',p.minutes),{id})}
 if(op==='teacher'){const t=byId(state.teachers,id);const current=await api('public');const published=current.teachers.find(x=>x.id===id);
 const boxes=state.programs.map(p=>'<label class="tick"><input type="checkbox" name="programs" value="'+p.id+'" '+((t.program_ids||[]).includes(p.id)||published?.programs.includes(p.name)?'checked':'')+'>'+e(p.name)+'</label>').join('');
 return generic(op,t.name,area('bio','Biyografi',t.bio)+input('media','Performans ses/video bağlantısı','url',t.media,'')+'<fieldset><legend>Branşlar</legend>'+boxes+'</fieldset>'+check('published','Vitrinde yayımla',t.published),{id})}
 if(op==='content'){const c=byId(state.content,id)||{};return generic(op,'Vitrin içeriği',select('kind','Tür',[['gallery','Dinleti / konser'],['faq','Sık sorulan soru']],c.kind)+input('title','Başlık / soru','text',c.title)+area('body','Açıklama / yanıt',c.body)+input('media','Galeri görseli veya video bağlantısı','url',c.media,'')+(id?act('removeContent','İçeriği kaldır',id,true):''),{id})}
 if(op==='removeContent')return dialog('Vitrin içeriğini kaldır',line(byId(state.content,id).title,'Bu içerik vitrinden kaldırılacak.'),()=>call('deleteContent',{id}),'Kaldır');
 if(op==='application')return generic(op,'Başvuru durumu',select('status','Durum',['Yeni','Görüşüldü','Kapatıldı'],byId(state.applications,id).status),{id});
 if(op==='import'){
  let old;try{old=JSON.parse(localStorage.getItem('canik-akademi-defteri-v1'))}catch{}
  if(!old?.students?.length)return dialog('Yerel kayıt aktarımı','<p>Bu tarayıcıda aktarılabilecek eski öğrenci kaydı bulunamadı.</p>');
  return dialog('Aktarım önizlemesi','<p>Yalnızca aktarmak istediğiniz kayıtları seçin. Her eski eğitmen için ayrı bir aktarım dersliği açılır. Daha önce aktarılan öğrenciler atlanır.</p>'+choices('ids','Öğrenciler',old.students.map(s=>({...s,name:s.name+' · '+old.lessons.filter(x=>x.sid===s.id).length+' ders · '+old.plans.filter(x=>x.sid===s.id).length+' plan'})))+check('memo','Eski kurum notunu da ekle'),async v=>{const c=await call('import',{ids:v.ids,memo:v.memo,data:old});message(c.students+' öğrenci, '+c.lessons+' ders ve '+c.plans+' plan aktarıldı.')},'Seçilenleri aktar')
 }
}
document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-op]');if(!b||b.disabled)return;b.disabled=true;try{await action(b.dataset.op,b.dataset.id)}catch(err){message(err.message)}finally{b.disabled=false}});
document.addEventListener('change',async ev=>{
 const t=ev.target;if(t.dataset.goal){try{await call('goal',{id:t.dataset.goal,done:t.checked})}catch(err){t.checked=!t.checked;message(err.message)}return}
 if(!t.closest('.desk-shell')||!state)return;
 if(t.name==='focus')selectedStudent=t.value;else if(t.name==='day'&&t.value)selectedDay=t.value;else if(t.name==='tf')teacherFilter=t.value;else if(t.name==='rf')roomFilter=t.value;else return;paint()
});

