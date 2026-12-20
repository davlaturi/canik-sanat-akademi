import {api,fetchMaterial,e,day,time,input,area,select,check,choices,options,act,empty,dialog,message,formData} from './ui.js';
import {renderSocialStudio,mountSocialStudio} from './social.js';

let state,route,selectedStudent='',selectedDay=day(new Date()),calendarMode='week';
let teacherFilter='',roomFilter='',studentQuery='',programFilter='',statusFilter='active',refresh;

const names={'admin':'Yönetici','teacher':'Eğitmen','family':'Veli / Öğrenci'};
const headings={defter:'Akademi Defteri',takvim:'Ders takvimi',ogrenciler:'Öğrenci dosyaları',planlar:'Yıllık planlar',lab:'CSA Lab',sosyal:'CSA Lab',yonetim:'Akademi yönetimi'};
const stages=['Çalışılıyor','Prova','Sahneye Hazır','Tamamlandı'];
const dayNames=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];

const byId=(list,id)=>list.find(x=>x.id===id);
const label=(list,id)=>byId(list,id)?.name||'—';
const link=(id,title,cls='secondary')=>'<a class="'+cls+'" href="#'+id+'">'+title+'</a>';
const block=(title,content,headExtra='')=>'<section class="panel-block"><div class="block-head"><h2>'+title+'</h2>'+headExtra+'</div>'+content+'</section>';
const bar=(...s)=>'<div class="toolrow">'+s.filter(Boolean).join('')+'</div>';
const list=(a,fn,t='Henüz kayıt yok.')=>a.length?a.map(fn).join(''):empty(t);
const admin=()=>state.u.role==='admin';
const family=()=>state.u.role==='family';
const hhmm=d=>new Date(d).toLocaleTimeString('tr-TR',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit'});
const initials=name=>String(name||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toLocaleUpperCase('tr-TR');

function badge(text,tone='neutral'){return '<span class="pill pill-'+tone+'">'+e(text)+'</span>'}
function statusTone(s){
 if(s==='Katıldı'||s==='Tamamlandı'||s==='Kayıt oldu'||s==='Aktif')return 'ok';
 if(s==='Katılmadı'||s==='İptal')return 'bad';
 if(s==='İzinli'||s==='Prova'||s==='Yeni'||s==='Görüşüldü')return 'warn';
 if(s==='Sahneye Hazır')return 'wine';
 return 'neutral';
}
function line(title,sub='',actions='',badges=''){
 return '<article class="record"><div class="record-main"><div class="record-top"><strong>'+e(title)+'</strong>'+badges+'</div>'+(sub?'<p>'+e(sub)+'</p>':'')+'</div>'+(actions?'<div class="record-actions">'+actions+'</div>':'')+'</article>';
}
function people(s){return state.participants.filter(p=>p.session===s.id)}
function activeStudents(){return state.students.filter(s=>s.active!==false)}

function addDays(iso,n){
 const d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);
 return d.toISOString().slice(0,10);
}
function weekStart(iso){
 const d=new Date(iso+'T12:00:00Z');
 const dow=(d.getUTCDay()+6)%7;
 d.setUTCDate(d.getUTCDate()-dow);
 return d.toISOString().slice(0,10);
}
function shortDate(iso){
 return new Date(iso+'T12:00:00Z').toLocaleDateString('tr-TR',{day:'2-digit',month:'short'});
}

function filteredStudents(){
 const q=studentQuery.trim().toLocaleLowerCase('tr-TR');
 return state.students.filter(s=>{
  const isAct=s.active!==false;
  if(statusFilter==='active'&&!isAct)return false;
  if(statusFilter==='archived'&&isAct)return false;
  if(programFilter&&s.program!==programFilter)return false;
  if(q){
   const hay=(s.name+' '+(s.guardian_name||'')+' '+(s.phone||'')+' '+label(state.programs,s.program)).toLocaleLowerCase('tr-TR');
   if(!hay.includes(q))return false;
  }
  return true;
 });
}

function studentDirectory(){
 const items=filteredStudents();
 if(items.length&&!items.some(s=>s.id===selectedStudent))selectedStudent=items[0].id;
 const chips=items.length
  ?'<div class="student-strip" role="listbox" aria-label="Öğrenci seçimi">'+items.map(s=>'<button type="button" class="student-chip '+(s.id===selectedStudent?'on':'')+(s.active===false?' archived':'')+'" data-select-student="'+e(s.id)+'"><span class="chip-avatar">'+e(initials(s.name))+'</span><span class="chip-text"><strong>'+e(s.name)+'</strong><small>'+e(label(state.programs,s.program))+' · '+e(s.level)+(s.active===false?' · Arşiv':'')+'</small></span></button>').join('')+'</div>'
  :empty('Arama kriterine uyan öğrenci bulunamadı.');
 return '<div class="directory-bar">'
  +'<label class="search-field"><span>Öğrenci veya veli ara</span><input type="search" name="studentQuery" placeholder="İsim, veli veya telefon…" value="'+e(studentQuery)+'"></label>'
  +select('programFilter','Branş',[['','Tüm branşlar'],...options(state.programs)],programFilter,'')
  +select('statusFilter','Durum',[['active','Aktif'],['archived','Arşiv'],['all','Tümü']],statusFilter,'')
  +(admin()?act('student','+ Öğrenci ekle'):'')
  +'</div>'+chips;
}

function studentSelect(){return select('focus','Öğrenci',options(state.students),selectedStudent)}

function lessonRow(s){
 const members=people(s).filter(p=>!family()||p.student===selectedStudent);
 const activeMembers=members.filter(p=>!p.cancelled_at);
 const pills=s.cancelled
  ?badge('İptal','bad')
  :activeMembers.map(p=>p.attendance?badge(label(state.students,p.student)+': '+p.attendance,statusTone(p.attendance)):badge(label(state.students,p.student),'neutral')).join('');
 const sub=[s.teacher_name,s.room_name,s.topic,family()?'':activeMembers.length+'/'+s.capacity+' kişi'].filter(Boolean).join(' · ');
 return line(time(s.starts)+' · '+s.program_name,sub,family()?'':act('session','Dersi aç',s.id,true),pills);
}

function familyLessons(){
 const ids=new Set(state.participants.filter(p=>p.student===selectedStudent).map(p=>p.session));
 return state.sessions.filter(s=>ids.has(s.id));
}

function canModifyEntry(x){
 if(family())return false;
 if(admin())return true;
 const myTeacher=state.teachers?.find(t=>t.profile_id===state.u.id);
 return x.visible||(myTeacher&&x.author===myTeacher.id);
}

function progressRows(data,kindMode=''){
 return list(data,x=>{
  const meta=[x.due&&'Teslim: '+String(x.due).slice(0,10),x.bpm&&x.bpm+' BPM',x.note].filter(Boolean).join(' · ');
  let pills='';
  if(x.kind==='Özel not')pills+=badge('Özel not','warn');
  if(x.kind==='Ödev')pills+=badge(x.done?'Tamamlandı':'Devam ediyor',x.done?'ok':'neutral');
  if(x.kind==='Repertuvar'&&x.stage)pills+=badge(x.stage,statusTone(x.stage));

  const btns=[];
  if(x.kind==='Ödev'&&!family()){
   btns.push('<label class="inline-check"><input type="checkbox" data-progress-done="'+e(x.id)+'" '+(x.done?'checked':'')+'><span>Tamam</span></label>');
  }
  if(x.kind==='Repertuvar'&&!family()){
   btns.push('<select class="stage-select" aria-label="Repertuvar aşaması" data-progress-stage="'+e(x.id)+'">'+stages.map(st=>'<option value="'+e(st)+'" '+(x.stage===st?'selected':'')+'>'+e(st)+'</option>').join('')+'</select>');
  }
  if(x.filename){
   btns.push(act('viewMaterial','Önizle',x.id,true));
   btns.push(act('downloadMaterial','İndir',x.id,true));
  }
  if(canModifyEntry(x)){
   btns.push(act('editProgress','Düzenle',x.id,true));
   btns.push(act('deleteProgress','Sil',x.id,true));
  }
  return line(x.title,meta,btns.join(''),pills);
 });
}

function plansView(){
 const data=state.plans.filter(p=>p.student===selectedStudent);
 return list(data,p=>{
  const goals=state.goals.filter(g=>g.plan===p.id);
  const done=goals.filter(g=>g.done).length;
  const pct=goals.length?Math.round((done/goals.length)*100):0;
  return '<section class="plan-detail"><div class="plan-head"><div><h3>'+e(p.title)+'</h3><p class="plan-dates">'+e(String(p.start_date).slice(0,10))+' – '+e(String(p.end_date).slice(0,10))+' · '+done+'/'+goals.length+' hedef</p></div><strong class="plan-pct">%'+pct+'</strong></div><div class="plan-bar" aria-hidden="true"><i style="width:'+pct+'%"></i></div><div class="goal-list">'+goals.map(g=>'<label class="tick"><input type="checkbox" data-goal="'+e(g.id)+'" '+(g.done?'checked':'')+' '+(family()?'disabled':'')+'><span>'+e(g.title)+'</span></label>').join('')+'</div></section>';
 },'Bu öğrenci için yıllık plan henüz tanımlanmadı.');
}

function studentFile(){
 const s=byId(state.students,selectedStudent);
 if(!s)return empty('Bu hesaba henüz öğrenci bağlanmadı.');
 const records=state.progress.filter(x=>x.student===s.id);
 const attendance=state.participants.filter(p=>p.student===s.id&&!p.cancelled_at);
 const attended=attendance.filter(p=>p.attendance==='Katıldı').length;
 const missed=attendance.filter(p=>p.attendance==='Katılmadı').length;
 const excused=attendance.filter(p=>p.attendance==='İzinli').length;
 const totalMarked=attended+missed+excused;
 const rate=totalMarked?Math.round((attended/totalMarked)*100):0;
 const next=familyLessons().filter(l=>!l.cancelled&&new Date(l.starts)>=new Date()&&people(l).some(p=>p.student===s.id&&!p.cancelled_at));

 const profileBadges=badge(label(state.programs,s.program),'wine')
  +badge(s.level,'neutral')
  +(s.active===false?badge('Arşiv','bad'):badge('Aktif','ok'))
  +(s.photo_consent?badge('Görsel izni var','ok'):'');
 const assigned=(state.assignments||[]).filter(a=>a.student===s.id).map(a=>a.teacher_name);
 const subMeta=[assigned.length&&'Eğitici: '+assigned.join(', '),s.guardian_name&&'Veli: '+s.guardian_name,s.phone&&'Tel: '+s.phone,s.email&&'E-posta: '+s.email].filter(Boolean).join(' · ');

 const headerCard='<section class="student-banner"><div class="student-id"><span class="student-monogram">'+e(initials(s.name))+'</span><div><div class="record-top"><h2>'+e(s.name)+'</h2>'+profileBadges+'</div>'+(subMeta?'<p>'+e(subMeta)+'</p>':'')+'</div></div><div class="student-actions">'
  +(family()?'':act('progress','+ Çalışma kaydı'))
  +(admin()?act('student','Profili düzenle',s.id,true):'')
  +act('printReport','Gelişim karnesi',s.id,true)
  +(family()?'':act('share','WhatsApp',s.id,true))
  +'</div></section>';

 const attendanceSummary='<div class="stat-pills">'
  +'<div class="stat-pill ok"><strong>'+attended+'</strong><span>Katıldı</span></div>'
  +'<div class="stat-pill bad"><strong>'+missed+'</strong><span>Katılmadı</span></div>'
  +'<div class="stat-pill warn"><strong>'+excused+'</strong><span>İzinli</span></div>'
  +'<div class="stat-pill"><strong>%'+rate+'</strong><span>Katılım oranı</span></div>'
  +'</div>';

 return (family()&&state.students.length>1?bar(studentSelect()):'')+headerCard
  +block('Sıradaki ders',next.length?lessonRow(next[0]):empty('Planlanmış yeni ders yok.'))
  +block('Haftalık ödevler',progressRows(records.filter(x=>x.kind==='Ödev'),'Ödev'))
  +block('Repertuvar',progressRows(records.filter(x=>x.kind==='Repertuvar'),'Repertuvar'))
  +block('Eğitmen notları',progressRows(records.filter(x=>['Ders özeti','Özel not'].includes(x.kind))))
  +block('Yoklama',attendanceSummary+list(attendance.filter(p=>p.attendance),p=>line(time(byId(state.sessions,p.session).starts),byId(state.sessions,p.session).program_name,'',badge(p.attendance,statusTone(p.attendance))),'Henüz yoklama kaydı yok.'))
  +block('Nota ve kayıtlar',progressRows(records.filter(x=>x.kind==='Materyal')))
  +block('Ders programı',list(familyLessons(),lessonRow,'Planlanmış ders bulunmuyor.'))
  +block('Telafi hakları',list(state.credits.filter(c=>c.student===s.id),c=>line(label(state.programs,c.program),'',family()||c.used_session?'':act('makeup','Boş yer seç',c.id,true),badge(c.used_session?'Kullanıldı':'Kullanılabilir',c.used_session?'neutral':'ok')),'Tanımlı telafi hakkı yok.'))
  +block('Bildirimler',list(state.notifications.filter(n=>n.student===s.id),n=>line(n.kind,n.message),'Bildirim bulunmuyor.'))
  +(family()?block('Yıllık plan',plansView()):'');
}

function calendar(){
 const matching=state.sessions.filter(s=>(!teacherFilter||s.teacher===teacherFilter)&&(!roomFilter||s.room===roomFilter));
 const controls='<div class="cal-toolbar">'
  +'<div class="cal-nav">'
  +'<button type="button" class="secondary cal-step" data-cal-shift="'+(calendarMode==='week'?-7:-1)+'" aria-label="Önceki">←</button>'
  +'<button type="button" class="secondary cal-step" data-cal-today>Bugün</button>'
  +'<button type="button" class="secondary cal-step" data-cal-shift="'+(calendarMode==='week'?7:1)+'" aria-label="Sonraki">→</button>'
  +'<div class="view-toggle" role="group" aria-label="Takvim görünümü">'
  +'<button type="button" class="'+(calendarMode==='week'?'on':'')+'" data-cal-mode="week">Haftalık</button>'
  +'<button type="button" class="'+(calendarMode==='day'?'on':'')+'" data-cal-mode="day">Günlük</button>'
  +'</div></div>'
  +'<div class="cal-filters">'
  +input('day','Tarih','date',selectedDay)
  +select('tf','Eğitmen',[['','Tümü'],...options(state.teachers)],teacherFilter,'')
  +select('rf','Derslik',[['','Tümü'],...options(state.rooms)],roomFilter,'')
  +act('schedule','+ Ders planla')
  +'</div></div>';

 if(calendarMode==='day'){
  const data=matching.filter(s=>day(new Date(s.starts))===selectedDay);
  return controls+block(shortDate(selectedDay)+' Ders Programı',list(data,lessonRow,'Bu gün için planlanmış ders bulunmuyor.'));
 }

 const startIso=weekStart(selectedDay);
 const todayIso=day(new Date());
 const cols=[];
 for(let i=0;i<7;i++){
  const dIso=addDays(startIso,i);
  const items=matching.filter(s=>day(new Date(s.starts))===dIso);
  const cards=items.map(s=>{
   const members=people(s).filter(p=>!p.cancelled_at);
   const namesText=members.map(p=>label(state.students,p.student)).join(', ')||'Katılımcı yok';
   const allMarked=members.length>0&&members.every(p=>p.attendance);
   const cls='cal-card'+(s.cancelled?' is-cancelled':'')+(allMarked?' is-marked':'');
   return '<button type="button" class="'+cls+'" data-op="session" data-id="'+e(s.id)+'"><span class="cal-time">'+e(hhmm(s.starts))+' · '+e(s.room_name)+'</span><strong>'+e(s.program_name)+'</strong><small>'+e(namesText)+'</small></button>';
  }).join('');
  cols.push('<div class="week-col'+(dIso===todayIso?' is-today':'')+'"><div class="week-col-head"><span>'+dayNames[i]+'</span><strong>'+e(shortDate(dIso))+'</strong></div><div class="week-col-body">'+(cards||'<span class="week-empty">Boş</span>')+'</div><button type="button" class="week-add" data-op="scheduleDay" data-id="'+dIso+'">+ Ders</button></div>');
 }
 const rangeLabel=shortDate(startIso)+' – '+shortDate(addDays(startIso,6));
 return controls+'<section class="panel-block"><div class="block-head"><h2>'+e(rangeLabel)+'</h2><span class="sub">Haftalık derslik ve eğitmen görünümü</span></div><div class="week-grid">'+cols.join('')+'</div></section>';
}

function overview(){
 const todayIso=day(new Date());
 const now=new Date();
 const actStuds=activeStudents();
 const archivedCount=state.students.length-actStuds.length;
 const todayLessons=state.sessions.filter(s=>!s.cancelled&&day(new Date(s.starts))===todayIso);
 const pendingAttendance=state.sessions.filter(s=>!s.cancelled&&new Date(s.ends)<now&&people(s).some(p=>!p.cancelled_at&&!p.attendance));
 const openCredits=state.credits.filter(c=>!c.used_session);
 const newApps=admin()?(state.applications||[]).filter(a=>a.status==='Yeni'):[];

 const kpis='<section class="kpi-grid" aria-label="Akademi özeti">'
  +'<a class="kpi-card" href="#ogrenciler"><small>Aktif öğrenci</small><strong>'+actStuds.length+'</strong><span>'+(archivedCount?archivedCount+' arşivde':'Tümü aktif')+'</span></a>'
  +'<a class="kpi-card" href="#takvim"><small>Bugünkü ders</small><strong>'+todayLessons.length+'</strong><span>'+shortDate(todayIso)+'</span></a>'
  +'<div class="kpi-card'+(pendingAttendance.length?' is-alert':'')+'"><small>Yoklama bekleyen</small><strong>'+pendingAttendance.length+'</strong><span>'+(pendingAttendance.length?'Geçmiş dersler':'Tümü tamam')+'</span></div>'
  +'<div class="kpi-card"><small>Telafi hakkı</small><strong>'+openCredits.length+'</strong><span>Kullanılabilir</span></div>'
  +(admin()?'<a class="kpi-card'+(newApps.length?' is-alert':'')+'" href="#yonetim"><small>Yeni başvuru</small><strong>'+newApps.length+'</strong><span>Deneme dersi</span></a>':'')
  +'</section>';

 return kpis
  +bar(act('schedule','+ Ders planla'),admin()?act('student','+ Öğrenci ekle','',true):'',link('takvim','Haftalık takvim'),link('ogrenciler','Öğrenci dosyaları'))
  +(pendingAttendance.length?block('Yoklama bekleyen geçmiş dersler',list(pendingAttendance.slice(0,8),lessonRow),'<span class="pill pill-warn">'+pendingAttendance.length+' ders</span>'):'')
  +block('Bugünün dersleri',list(todayLessons,lessonRow,'Bugün için planlanmış ders yok.'))
  +block('Kurum notu',line(state.settings.memo||'Kurum notu henüz eklenmedi.'))
  +block('Kullanılabilir telafi hakları',list(openCredits,c=>line(label(state.students,c.student),label(state.programs,c.program),act('makeup','Boş yer seç',c.id,true)),'Bekleyen telafi hakkı yok.'));
}

function management(){
 const apps=state.applications||[];
 const accounts=state.accounts||[];
 return block('Hesaplar, derslikler ve dışa aktarım',
  bar(act('account','+ Hesap oluştur'),act('link','Veli bağlantısı','',true),act('assign','Eğitmene öğrenci ata','',true),act('room','Derslik ekle','',true),act('settings','Kurum ayarları','',true),act('import','Eski kayıtları aktar','',true),act('exportStudents','Öğrenci CSV','',true),act('exportSessions','Takvim CSV','',true))
  +'<div class="split-list"><div><h3>Derslikler</h3>'+list(state.rooms,r=>line(r.name,'Kapasite: '+r.capacity+' kişi'))+'</div>'
  +'<div><h3>Kullanıcı hesapları</h3>'+list(accounts,a=>line(a.name,'@'+a.login+' · '+(names[a.role]||a.role),act('resetPassword','Parola sıfırla',a.id,true),badge(names[a.role]||a.role,'neutral')))+'</div></div>')
 +block('Deneme dersi başvuruları',list(apps,a=>{
  const canConvert=a.status!=='Kayıt oldu';
  const btns=(canConvert?act('convertApplication','Öğrenciye dönüştür',a.id):'')+act('application','Durum',a.id,true);
  return line(a.name,a.contact+' · '+a.age+' yaş · '+label(state.programs,a.program)+' · '+a.availability+' · Görsel izni: '+(a.photo_consent?'Evet':'Hayır'),btns,badge(a.status,statusTone(a.status)));
 },'Henüz deneme dersi başvurusu bulunmuyor.'))
 +block('Programlar ve eğitmenler',
  state.programs.map(p=>line(p.name,p.ages+' · '+p.mode+' · '+p.minutes+' dk',act('program','Düzenle',p.id,true))).join('')
  +state.teachers.map(t=>line(t.name,t.bio?t.bio.slice(0,90):'Biyografi eklenmedi',act('teacher','Profil ve medya',t.id,true),badge(t.published?'Vitrinde':'Taslak',t.published?'ok':'neutral'))).join(''))
 +block('Duyuru, etkinlik, galeri ve SSS',
  bar(act('content','+ Duyuru / İçerik ekle'))
  +list(state.content||[],c=>line(c.title,c.body.slice(0,100),act('content','Düzenle',c.id,true),badge(c.kind==='event'?'Duyuru / Etkinlik':c.kind==='faq'?'SSS':'Galeri',c.kind==='event'?'wine':'neutral'))));
}

function html(){
 const nav=family()?[]:[['defter','Özet'],['takvim','Takvim'],['ogrenciler','Öğrenciler'],['planlar','Planlar'],['lab','CSA Lab'],...(admin()?[['yonetim','Yönetim']]:[])];
 const activeNav=route==='sosyal'?'lab':route;
 document.getElementById('tabs').innerHTML=nav.map(([id,text])=>'<a class="'+(activeNav===id?'on':'')+'" href="#'+id+'">'+text+'</a>').join('');
 let body;
 if(family())body=studentFile();
 else if(route==='yonetim'&&admin())body=management();
 else if(route==='lab'||route==='sosyal')body=renderSocialStudio(state);
 else if(route==='takvim')body=calendar();
 else if(route==='planlar')body=bar(studentSelect(),act('plan','+ Yıllık plan ata'))+block('Yıllık çalışma planları',plansView());
 else if(route==='ogrenciler')body=studentDirectory()+studentFile();
 else body=overview();
 return '<section class="desk-shell"><div class="desk-title"><div class="desk-identity"><img class="desk-seal" src="logo-crest.webp" alt="" aria-hidden="true" width="74" height="74" decoding="async"><div><p>'+e(state.u.name)+' · '+names[state.u.role]+'</p><h1>'+(family()?'Öğrenci paneli':headings[route]||headings.defter)+'</h1></div></div><div class="desk-head-actions">'+act('changePassword','Parola değiştir','',true)+act('logout','Çıkış','',true)+'</div></div>'+body+'</section>';
}

function paint(){
 const focusEl=document.activeElement;
 const keepSearch=focusEl&&focusEl.name==='studentQuery';
 const pos=keepSearch?focusEl.selectionStart:null;
 document.getElementById('page').innerHTML=html();
 if((route==='lab'||route==='sosyal')&&!family())mountSocialStudio(state,paint,refresh);
 if(keepSearch){
  const el=document.querySelector('input[name="studentQuery"]');
  if(el){el.focus();if(pos!==null)el.setSelectionRange(pos,pos)}
 }
}

export function showPanel(data,current,reload){
 state=data;route=current;refresh=reload;
 if(!byId(state.students,selectedStudent))selectedStudent=activeStudents()[0]?.id||state.students[0]?.id||'';
 paint();
}

const call=async(op,v)=>{const result=await api('action/'+op,v);await refresh();message('Kaydedildi');return result};
const generic=(op,title,fields,defaults={})=>dialog(title,fields,v=>call(op,{...defaults,...v}));
const stud=()=>select('student','Öğrenci',options(state.students),selectedStudent);
const teach=()=>select('teacher','Eğitmen',options(state.teachers));

function downloadCsv(filename,headers,rowsData){
 const cell=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
 const csv='\uFEFF'+[headers.map(cell).join(';'),...rowsData.map(r=>r.map(cell).join(';'))].join('\r\n');
 const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});
 const url=URL.createObjectURL(blob);
 const a=document.createElement('a');a.href=url;a.download=filename;a.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
 message(filename+' indirildi.');
}

function studentInstructorInfo(s){
 const assigned=(state.assignments||[]).filter(a=>a.student===s.id);
 if(assigned.length){
  const namesStr=assigned.map(a=>a.teacher_name).join(', ');
  const progs=[...new Set(assigned.flatMap(a=>a.teacher_programs||[]))].join(' · ');
  const bio=assigned.map(a=>a.teacher_bio).filter(Boolean)[0]||'Canik Sanat Akademi Eğitmen Kadrosu';
  return {name:namesStr,branch:(progs||label(state.programs,s.program))+' Eğitmeni',bio};
 }
 const sessTeacher=state.sessions.find(ls=>!ls.cancelled&&people(ls).some(p=>p.student===s.id))?.teacher_name;
 return {
  name:sessTeacher||'Atanmış Eğitmen',
  branch:label(state.programs,s.program)+' Eğitmeni',
  bio:'Canik Sanat Akademi Eğitmen Kadrosu'
 };
}

function openReportCard(id){
 const s=byId(state.students,id);if(!s)return;
 const progName=label(state.programs,s.program);
 const inst=studentInstructorInfo(s);
 const records=state.progress.filter(x=>x.student===s.id&&x.visible!==false);
 const attendance=state.participants.filter(p=>p.student===s.id&&!p.cancelled_at);
 const attended=attendance.filter(p=>p.attendance==='Katıldı').length;
 const missed=attendance.filter(p=>p.attendance==='Katılmadı').length;
 const excused=attendance.filter(p=>p.attendance==='İzinli').length;
 const total=attended+missed+excused;
 const rate=total?Math.round((attended/total)*100):0;
 const plans=state.plans.filter(p=>p.student===s.id);
 const repertoire=records.filter(x=>x.kind==='Repertuvar');
 const homeworks=records.filter(x=>x.kind==='Ödev');
 const notes=records.filter(x=>x.kind==='Ders özeti').slice(0,5);
 const dateStr=new Date().toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'});
 const yearNow=new Date().getFullYear();
 const defaultTerm=`${yearNow}–${yearNow+1} Eğitim Dönemi`;
 const defaultFeedback=notes.length
  ?notes.map(n=>(n.title?n.title+': ':'')+n.note).filter(Boolean).join('\n\n')
  :`${s.name}, ${progName} branşındaki derslerine düzenli uyum sağlamakta; teknik tutuş, ritim ve müzikal ifade çalışmalarında istikrarlı bir gelişim göstermektedir.`;

 const crestUrl=new URL('logo-crest.webp',location.href).href;
 const watermarkUrl=new URL('logo-dark.webp',location.href).href;

 const htmlContent=`<div class="karne-studio no-print">
   <div class="karne-studio-grid">
    <label>Dönem / Karne başlığı<input type="text" id="kr-term" value="${e(defaultTerm)}"></label>
    <label>Eğitici adı soyadı<input type="text" id="kr-inst" value="${e(inst.name)}"></label>
    <label>Veli WhatsApp telefonu<input type="tel" id="kr-phone" placeholder="05XX XXX XX XX" value="${e(s.phone||'')}"></label>
    <label>Veli e-posta adresi<input type="email" id="kr-email" placeholder="ornek@eposta.com" value="${e(s.email||'')}"></label>
    <label class="kr-full">Öğrenci geri bildirim ve değerlendirme notları<textarea id="kr-feedback" rows="3">${e(defaultFeedback)}</textarea></label>
   </div>
   <div class="karne-share-bar">
    <button type="button" class="wa" id="kr-wa">WhatsApp ile paylaş</button>
    <button type="button" class="primary" id="kr-mail">E-posta ile gönder</button>
    <button type="button" class="secondary" id="kr-copy">Metni kopyala</button>
    <button type="button" class="secondary" id="kr-print">Yazdır / PDF kaydet</button>
    ${family()?'':'<button type="button" class="textbtn" id="kr-save-note">Notu dosyaya da kaydet</button>'}
   </div>
  </div>
  <article class="karne-sheet" id="karne-sheet">
   <div class="karne-inner-frame">
    <img class="karne-watermark" src="${e(watermarkUrl)}" alt="" aria-hidden="true">
    <header class="karne-head">
     <div class="karne-brand">
      <img class="karne-logo" src="${e(crestUrl)}" alt="Canik Sanat Akademi logosu">
      <div>
       <span class="karne-eyebrow">Canik, Samsun · Kuruluş 2026</span>
       <h3>Canik Sanat Akademi</h3>
       <p class="karne-doc-title">Öğrenci Gelişim Karnesi</p>
      </div>
     </div>
     <div class="karne-doc-meta">
      <strong id="kr-view-term">${e(defaultTerm)}</strong>
      <span>Düzenlenme: ${e(dateStr)}</span>
     </div>
    </header>

    <div class="karne-id-grid">
     <section class="karne-card">
      <h4>Öğrenci Bilgileri</h4>
      <dl class="karne-dl">
       <div><dt>Adı Soyadı</dt><dd>${e(s.name)}</dd></div>
       <div><dt>Branş ve Seviye</dt><dd>${e(progName)} · ${e(s.level)}</dd></div>
       <div><dt>Veli Bilgisi</dt><dd>${e(s.guardian_name||'Belirtilmedi')}</dd></div>
       <div><dt>İletişim</dt><dd>${e([s.phone,s.email].filter(Boolean).join(' · ')||'Belirtilmedi')}</dd></div>
      </dl>
     </section>
     <section class="karne-card">
      <h4>Eğitici Bilgileri</h4>
      <dl class="karne-dl">
       <div><dt>Eğitici Adı Soyadı</dt><dd id="kr-view-inst">${e(inst.name)}</dd></div>
       <div><dt>Uzmanlık / Branş</dt><dd>${e(inst.branch)}</dd></div>
       <div><dt>Akademik Birim</dt><dd>${e(inst.bio)}</dd></div>
      </dl>
     </section>
    </div>

    <div class="karne-stats">
     <div><small>Katıldığı Ders</small><strong>${attended}</strong></div>
     <div><small>İzinli</small><strong>${excused}</strong></div>
     <div><small>Devamsızlık</small><strong>${missed}</strong></div>
     <div><small>Katılım Oranı</small><strong>%${rate}</strong></div>
     <div><small>Tamamlanan Ödev</small><strong>${homeworks.filter(h=>h.done).length}/${homeworks.length}</strong></div>
    </div>

    <div class="karne-academic-grid">
     <section class="karne-subblock">
      <h4>Çalışılan Repertuvar</h4>
      ${repertoire.length
       ?'<ul class="karne-list">'+repertoire.map(r=>'<li><strong>'+e(r.title)+'</strong>'+(r.stage?' <em>('+e(r.stage)+(r.bpm?' · '+r.bpm+' BPM':'')+')</em>':'')+'</li>').join('')+'</ul>'
       :'<p class="karne-muted">Dönem repertuvarı ders planı doğrultusunda oluşturulmaktadır.</p>'}
     </section>
     <section class="karne-subblock">
      <h4>Yıllık Plan ve Hedefler</h4>
      ${plans.length
       ?plans.map(p=>{const gs=state.goals.filter(g=>g.plan===p.id);const d=gs.filter(g=>g.done).length;return '<p class="karne-plan-title"><strong>'+e(p.title)+'</strong> ('+d+'/'+gs.length+' hedef)</p><ul class="karne-list">'+gs.map(g=>'<li>'+(g.done?'✓ ':'○ ')+e(g.title)+'</li>').join('')+'</ul>'}).join('')
       :'<p class="karne-muted">Yıllık hedef planı ders ilerleyişine göre güncellenmektedir.</p>'}
     </section>
    </div>

    <section class="karne-feedback-box">
     <h4>Öğrenci Geri Bildirim Notları</h4>
     <div class="karne-feedback-body" id="kr-view-feedback">${e(defaultFeedback)}</div>
     ${notes.length>1?'<div class="karne-recent-notes"><small>Son Ders Kayıtlarından Başlıklar</small><ul>'+notes.map(n=>'<li><strong>'+e(n.title)+'</strong>'+(n.created?' <span>('+e(String(n.created).slice(0,10))+')</span>':'')+'</li>').join('')+'</ul></div>':''}
    </section>

    <footer class="karne-signatures">
     <div><strong id="kr-sign-inst">${e(inst.name)}</strong><span>Branş Eğiticisi</span></div>
     <div class="karne-stamp"><span>Canik Sanat Akademi</span><small>Canik · Samsun</small></div>
     <div><strong>Akademi Yönetimi</strong><span>Onay ve Mühür</span></div>
    </footer>
   </div>
  </article>`;

 const dlg=document.getElementById('dialog');
 dlg.classList.add('karne-modal');
 dialog('Öğrenci Gelişim Karnesi',htmlContent);
 dlg.addEventListener('close',()=>dlg.classList.remove('karne-modal'),{once:true});

 const termEl=document.getElementById('kr-term');
 const instEl=document.getElementById('kr-inst');
 const phoneEl=document.getElementById('kr-phone');
 const emailEl=document.getElementById('kr-email');
 const fbEl=document.getElementById('kr-feedback');

 const syncPreview=()=>{
  document.getElementById('kr-view-term').textContent=termEl.value||'Eğitim Dönemi';
  document.getElementById('kr-view-inst').textContent=instEl.value||inst.name;
  document.getElementById('kr-sign-inst').textContent=instEl.value||inst.name;
  document.getElementById('kr-view-feedback').textContent=fbEl.value||'';
 };
 [termEl,instEl,fbEl].forEach(el=>el?.addEventListener('input',syncPreview));

 const buildShareText=()=>{
  const repLines=repertoire.length?repertoire.map(r=>'  • '+r.title+(r.stage?' ('+r.stage+(r.bpm?' · '+r.bpm+' BPM':'')+')':'')):['  • Dönem repertuvarı çalışılıyor'];
  const planLines=plans.flatMap(p=>{const gs=state.goals.filter(g=>g.plan===p.id);return ['  • '+p.title+' ('+gs.filter(g=>g.done).length+'/'+gs.length+' hedef tamamlandı)']});
  return [
   '🎼 CANİK SANAT AKADEMİ — ÖĞRENCİ GELİŞİM KARNESİ',
   'Dönem: '+(termEl.value||defaultTerm)+' | Tarih: '+dateStr,
   '────────────────────────',
   '👤 ÖĞRENCİ BİLGİLERİ',
   '• Adı Soyadı: '+s.name,
   '• Branş & Seviye: '+progName+' · '+s.level,
   s.guardian_name?'• Veli: '+s.guardian_name:'',
   '• Katılım: '+attended+' Katıldı, '+excused+' İzinli, '+missed+' Devamsızlık (%'+rate+')',
   '',
   '🎓 EĞİTİCİ BİLGİLERİ',
   '• Eğitici: '+(instEl.value||inst.name)+' ('+inst.branch+')',
   '',
   '🎵 REPERTUVAR VE HEDEFLER',
   ...repLines,
   ...planLines,
   '',
   '📝 ÖĞRENCİ GERİ BİLDİRİM NOTLARI',
   (fbEl.value||'').trim(),
   '────────────────────────',
   'Canik Sanat Akademi · Canik, Samsun'
  ].filter(v=>v!==null&&v!==undefined).join('\n').replace(/\n{3,}/g,'\n\n');
 };

 function normalizeWaPhone(raw){
  let ph=String(raw||'').replace(/\D/g,'');
  if(ph.startsWith('00'))ph=ph.slice(2);
  if(ph.length===11&&ph[0]==='0')ph='90'+ph.slice(1);
  else if(ph.length===10)ph='90'+ph;
  return ph;
 }
 document.getElementById('kr-wa').onclick=()=>{
  const ph=normalizeWaPhone(phoneEl.value);
  const target=ph?'https://wa.me/'+ph+'?text=':'https://wa.me/?text=';
  window.open(target+encodeURIComponent(buildShareText()),'_blank','noopener,noreferrer');
 };

 document.getElementById('kr-mail').onclick=()=>{
  const to=(emailEl.value||'').trim();
  const subject='Canik Sanat Akademi — '+s.name+' Gelişim Karnesi ('+(termEl.value||defaultTerm)+')';
  const body=buildShareText();
  location.href='mailto:'+encodeURIComponent(to)+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
 };

 document.getElementById('kr-copy').onclick=async()=>{
  try{
   await navigator.clipboard.writeText(buildShareText());
   message('Karne metni panoya kopyalandı.');
  }catch{
   message('Kopyalama başarısız oldu.');
  }
 };

 document.getElementById('kr-print').onclick=()=>window.print();

 const saveBtn=document.getElementById('kr-save-note');
 if(saveBtn){
  saveBtn.onclick=async()=>{
   const text=(fbEl.value||'').trim();
   if(!text){message('Kaydedilecek geri bildirim notu girin.');return}
   saveBtn.disabled=true;
   try{
    await api('action/progress',{student:s.id,kind:'Ders özeti',title:(termEl.value||'Dönem')+' Karne Değerlendirmesi',note:text,visible:true});
    state=await api('panel');
    paint();
    message('Geri bildirim notu öğrenci dosyasına kaydedildi.');
   }catch(err){message(err.message)}finally{saveBtn.disabled=false}
  };
 }
}

function openWhatsappModal(id){
 const s=byId(state.students,id);if(!s)return;
 const plans=state.plans.filter(p=>p.student===id).map(p=>{const g=state.goals.filter(x=>x.plan===p.id);return p.title+' · '+g.filter(x=>x.done).length+'/'+g.length+' hedef'});
 const latest=state.progress.find(x=>x.student===id&&x.kind==='Ders özeti'&&x.visible);
 const openHw=state.progress.filter(x=>x.student===id&&x.kind==='Ödev'&&!x.done);
 const nextLesson=state.sessions.filter(l=>!l.cancelled&&new Date(l.starts)>=new Date()&&people(l).some(p=>p.student===id&&!p.cancelled_at))[0];
 const attended=state.participants.filter(p=>p.student===id&&p.attendance==='Katıldı').length;

 const templates={
  ozet:['Merhaba, Canik Sanat Akademi gelişim özeti:',s.name+' · '+label(state.programs,s.program)+' · '+s.level,'Katıldığı ders: '+attended,...plans,latest?.note].filter(Boolean).join('\n'),
  hatirlatma:['Merhaba, Canik Sanat Akademi ders hatırlatması:',s.name+' için sıradaki ders: '+(nextLesson?time(nextLesson.starts)+' ('+nextLesson.program_name+' · '+nextLesson.room_name+')':'Henüz planlanmadı.')].join('\n'),
  odev:['Merhaba, Canik Sanat Akademi haftalık çalışma hatırlatması:',s.name+' için güncel ödevler:',...(openHw.length?openHw.map(h=>'• '+h.title+(h.due?' (Teslim: '+String(h.due).slice(0,10)+')':'')+(h.bpm?' · '+h.bpm+' BPM':'')):['Güncel ödev kaydı bulunmuyor.'])].join('\n')
 };

 dialog('WhatsApp mesajı hazırla',
  select('template','Mesaj şablonu',[['ozet','Dönem / Gelişim özeti'],['hatirlatma','Ders hatırlatma'],['odev','Ödev hatırlatma']],'ozet')
  +area('text','Mesaj metni',templates.ozet,'required'),
  async v=>{
   let phone=(s.phone||'').replace(/\D/g,'');
   if(phone.startsWith('00'))phone=phone.slice(2);
   if(phone.length===11&&phone[0]==='0')phone='90'+phone.slice(1);
   else if(phone.length===10)phone='90'+phone;
   window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(v.text),'_blank','noopener,noreferrer');
  },'WhatsApp ile aç');
 const sel=document.querySelector('#fields select[name="template"]');
 const ta=document.querySelector('#fields textarea[name="text"]');
 if(sel&&ta)sel.onchange=()=>{ta.value=templates[sel.value]||''};
}

function lessonDialog(id){
 const s=byId(state.sessions,id);
 dialog(time(s.starts),
  line(s.program_name,s.teacher_name+' · '+s.room_name+(s.topic?' · '+s.topic:''))
  +people(s).map(p=>line(label(state.students,p.student),'',p.cancelled_at?'':bar(act('attendance','Yoklama',s.id+'/'+p.student,true),act('cancel','İptal',s.id+'/'+p.student,true)),badge(p.cancelled_at?'İptal':p.attendance||'Yoklama bekliyor',statusTone(p.cancelled_at?'İptal':p.attendance)))).join('')
  +(s.cancelled?'':bar(act('move','Tarihi değiştir',id,true),act('join','Öğrenci ekle',id,true))));
}

function scheduleModal(defaultDate){
 if(!state.students.length||!state.teachers.length||!state.rooms.length)return dialog('Ders planla','<p>Önce bir eğitmen hesabı, öğrenci ve derslik oluşturun. Eğitmen hesabıyla giriş yaptıysanız yöneticinin size öğrenci ataması gerekir.</p>');
 const active=activeStudents().length?activeStudents():state.students;
 const fields=teach()+select('room','Derslik',options(state.rooms))+select('program','Branş',options(state.programs))+choices('students','Katılacak öğrenciler',active)+input('capacity','Kontenjan (birebir için 1)','number',1,'required min="1" max="100"')+input('date','İlk ders','date',defaultDate||selectedDay)+input('time','Başlangıç saati','time','10:00')+input('minutes','Süre (dakika)','number',45,'min="5" max="480" required')+select('frequency','Tekrar',['Tek','Haftalık','Aylık'])+input('until','Serinin son günü','date','','')+input('topic','Ders konusu','text','','');
 return dialog('Ders planla',fields,async v=>{
  const p=await api('action/preview',v);
  dialog('Programı onayla','<p>'+p.dates.length+' oturum · '+e(label(state.rooms,v.room))+'</p><ul>'+p.dates.map(d=>'<li>'+e(time(d))+'</li>').join('')+'</ul>',()=>call('schedule',v),'Oturumları oluştur');
  return false;
 },'Tarihleri kontrol et');
}

async function action(op,id){
 if(op==='viewMaterial'){
  const entry=byId(state.progress,id);if(!entry)return;
  const {blob}=await fetchMaterial(id);
  const url=URL.createObjectURL(blob),mime=blob.type||'';
  const player=mime==='application/pdf'?'<iframe sandbox title="PDF nota" src="'+url+'"></iframe>':mime.startsWith('video/')?'<video controls playsinline src="'+url+'"></video>':mime.startsWith('audio/')?'<audio controls src="'+url+'"></audio>':'<p>Bu dosya türü tarayıcıda önizlenemiyor.</p>';
  dialog(entry.title,'<div class="material-preview">'+player+'</div>'+act('downloadMaterial','Dosyayı indir',id,true));
  document.getElementById('dialog').addEventListener('close',()=>{URL.revokeObjectURL(url);document.querySelector('.material-preview')?.replaceChildren()},{once:true});return;
 }
 if(op==='downloadMaterial'){
  const entry=byId(state.progress,id);if(!entry)return;
  const {blob,filename}=await fetchMaterial(id);
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=filename||entry.filename||'materyal';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);return;
 }
 if(op==='logout'){await api('logout',{});return refresh()}
 if(op==='changePassword'){
  return dialog('Parola değiştir',
   input('current','Mevcut parola','password','','required autocomplete="current-password"')
   +input('next','Yeni parola (en az 10 karakter)','password','','required minlength="10" maxlength="150" autocomplete="new-password"')
   +input('confirm','Yeni parola (tekrar)','password','','required minlength="10" maxlength="150" autocomplete="new-password"'),
   async v=>{
    if(v.next!==v.confirm)throw new Error('Yeni parolalar eşleşmiyor.');
    await api('action/changePassword',{current:v.current,next:v.next});
    message('Parolanız güncellendi.');
   },'Parolayı güncelle');
 }
 if(op==='printReport')return openReportCard(id);
 if(op==='share')return openWhatsappModal(id);
 if(op==='session')return lessonDialog(id);
 if(op==='schedule')return scheduleModal(selectedDay);
 if(op==='scheduleDay')return scheduleModal(id);
 if(op==='student'){
  const s=byId(state.students,id)||{};
  return generic(op,id?'Öğrenciyi düzenle':'Öğrenci ekle',
   input('name','Ad soyad','text',s.name)
   +select('program','Branş',options(state.programs),s.program)
   +select('level','Seviye',['Başlangıç','Orta','İleri'],s.level)
   +input('guardian_name','Veli adı soyadı (isteğe bağlı)','text',s.guardian_name||'','')
   +input('phone','WhatsApp telefonu','tel',s.phone||'','')
   +input('email','Veli / öğrenci e-posta adresi (isteğe bağlı)','email',s.email||'','')
   +select('teacher','Eğitmen',[['','Daha sonra'],...options(state.teachers)],'','')
   +check('photo_consent','Görsel paylaşım izni var',!!s.photo_consent)
   +(id?check('active','Aktif öğrenci (işaret kaldırılırsa arşive alınır)',s.active!==false):''),{id});
 }
 if(op==='plan')return generic(op,'Yıllık plan ata',stud()+input('title','Plan adı')+input('start','Başlangıç','date',day(new Date()))+input('end','Bitiş','date')+area('goals','Her satıra bir hedef','','required'));
 if(op==='move'){const s=byId(state.sessions,id);return generic(op,'Dersi taşı',input('date','Yeni tarih','date',day(new Date(s.starts)))+input('time','Saat','time',new Date(s.starts).toLocaleTimeString('en-GB',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit'}))+select('room','Derslik',options(state.rooms),s.room)+(s.series?check('future','Bu oturum ve sonraki oturumlara uygula'):''),{session:id})}
 if(op==='join')return generic(op,'Gruba öğrenci ekle',stud(),{session:id});
 if(op==='attendance'||op==='cancel'){
  const [session,student]=id.split('/');
  return generic(op,op==='cancel'?'Öğrencinin dersini iptal et':'Yoklama',line(label(state.students,student),time(byId(state.sessions,session).starts))+(op==='attendance'?select('status','Durum',['Katıldı','Katılmadı','İzinli']):'<p>Derse en az '+state.settings.hours+' saat varsa telafi hakkı tanımlanır.</p>'),{session,student});
 }
 if(op==='makeup'){
  const c=byId(state.credits,id),candidates=state.sessions.filter(s=>!s.cancelled&&new Date(s.starts)>new Date()&&s.program===c.program&&people(s).filter(p=>!p.cancelled_at).length<s.capacity&&!people(s).some(p=>p.student===c.student));
  const occupied=state.sessions.filter(s=>!s.cancelled&&people(s).some(p=>p.student===c.student&&!p.cancelled_at));
  const slots=candidates.filter(s=>!occupied.some(o=>o.starts<s.ends&&o.ends>s.starts));
  const create=act('newMakeup','Birebir telafi planla',id,true);
  return slots.length?generic(op,'Telafi için boş yer seç',select('session','Uygun oturumlar',slots.map(s=>[s.id,time(s.starts)+' · '+s.teacher_name+' · '+s.room_name]))+create,{student:c.student,credit:id}):dialog('Telafi','<p>Boş grup yeri bulunmuyor. Uygun bir saat seçerek yeni bir telafi dersi oluşturabilirsiniz.</p>'+create);
 }
 if(op==='newMakeup'){const c=byId(state.credits,id);return generic('newMakeup','Telafi oturumu oluştur',teach()+select('room','Derslik',options(state.rooms))+input('date','Tarih','date',selectedDay)+input('time','Saat','time','10:00')+input('minutes','Süre','number',45),{credit:id,student:c.student})}
 if(op==='progress'){
  return dialog('Öğrenci çalışma kaydı',
   stud()
   +select('kind','Kayıt türü',['Ödev','Ders özeti','Özel not','Repertuvar','Materyal'])
   +input('title','Parça, etüt veya başlık')
   +select('stage','Repertuvar aşaması (yalnızca Repertuvar için)',[['','Seçilmedi'],...stages.map(st=>[st,st])],'','')
   +area('note','Eğitmen notu')
   +input('due','Ödevin teslim tarihi','date',day(new Date()),'')
   +input('bpm','Metronom (BPM)','number','','min="20" max="400"')
   +input('upload','Materyal dosyası (en fazla 12 MB)','file','','accept=".pdf,.mp3,.wav,.ogg,.mp4"')
   +check('visible','Veli ve öğrenci görebilir',true),
   async(v,f)=>{
    if(v.kind==='Materyal'){
     const file=f.elements.upload.files[0];if(!file||file.size>12*1024*1024)throw Error('En fazla 12 MB dosya seçin.');
     v.filename=file.name;v.file=await new Promise((ok,bad)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=bad;r.readAsDataURL(file)});
    }
    delete v.upload;await call(op,v);
   });
 }
 if(op==='editProgress'){
  const x=byId(state.progress,id);if(!x)return;
  return generic('editProgress','Kaydı düzenle · '+x.kind,
   input('title','Başlık / eser','text',x.title)
   +(x.kind==='Repertuvar'?select('stage','Aşama',stages.map(st=>[st,st]),x.stage||'Çalışılıyor'):'')
   +area('note','Not',x.note||'')
   +(x.kind==='Ödev'?input('due','Teslim tarihi','date',x.due?String(x.due).slice(0,10):''):'')
   +input('bpm','Metronom (BPM)','number',x.bpm||'','min="20" max="400"')
   +(x.kind==='Ödev'?check('done','Ödev tamamlandı',!!x.done):'')
   +(x.kind!=='Özel not'?check('visible','Veli ve öğrenci görebilir',!!x.visible):''),{id});
 }
 if(op==='deleteProgress'){
  const x=byId(state.progress,id);if(!x)return;
  return dialog('Kaydı sil',line(x.title,x.kind+' kaydı kalıcı olarak silinecek.'),()=>call('deleteProgress',{id}),'Sil');
 }
 await manageAction(op,id);
}

async function manageAction(op,id){
 if(!admin())return;
 if(op==='exportStudents'){
  return downloadCsv('canik-ogrenciler.csv',['Ad Soyad','Branş','Seviye','Durum','Veli Adı','Telefon','E-posta','Görsel İzni'],
   state.students.map(s=>[s.name,label(state.programs,s.program),s.level,s.active===false?'Arşiv':'Aktif',s.guardian_name||'',s.phone||'',s.email||'',s.photo_consent?'Evet':'Hayır']));
 }
 if(op==='exportSessions'){
  return downloadCsv('canik-ders-programi.csv',['Tarih/Saat','Branş','Eğitmen','Derslik','Öğrenciler','Durum','Konu'],
   state.sessions.map(s=>[time(s.starts),s.program_name,s.teacher_name,s.room_name,people(s).filter(p=>!p.cancelled_at).map(p=>label(state.students,p.student)).join(', '),s.cancelled?'İptal':'Aktif',s.topic||'']));
 }
 if(op==='resetPassword'){
  const acc=byId(state.accounts||[],id);if(!acc)return;
  return generic('resetPassword','Parola sıfırla · '+acc.name,
   '<p><strong>@'+e(acc.login)+'</strong> hesabının aktif oturumları kapatılacak ve yeni parola tanımlanacaktır.</p>'
   +input('password','Yeni geçici parola (en az 10 karakter)','password','','required minlength="10" maxlength="150" autocomplete="new-password"'),{profile:id});
 }
 if(op==='convertApplication'){
  const a=byId(state.applications||[],id);if(!a)return;
  const isMail=String(a.contact||'').includes('@');
  return generic('convertApplication','Başvuruyu öğrenciye dönüştür',
   input('name','Öğrenci adı soyadı','text',a.name)
   +select('program','Branş',options(state.programs),a.program)
   +select('level','Seviye',['Başlangıç','Orta','İleri'],'Başlangıç')
   +input('guardian_name','Veli adı soyadı (isteğe bağlı)','text','','')
   +input('phone','Telefon','tel',!isMail&&/^[+0-9 ()-]{7,25}$/.test(a.contact)?a.contact:'','')
   +input('email','E-posta (isteğe bağlı)','email',isMail?a.contact:'','')
   +select('teacher','Eğitmen ata (isteğe bağlı)',[['','Daha sonra'],...options(state.teachers)],'',''),{id});
 }
 if(op==='account')return generic(op,'Kullanıcı hesabı oluştur',input('name','Ad soyad')+input('login','Kullanıcı adı')+input('password','İlk parola','password','','minlength="10" maxlength="150" required')+select('role','Rol',[['family','Veli / Öğrenci'],['teacher','Eğitmen'],['admin','Yönetici']])+choices('students','Veli / Öğrenci rolü için bağlı öğrenciler',state.students)+select('teacher','Eğitmen rolü için mevcut eğitmen',[['','Yeni eğitmen'],...options(state.teachers.filter(t=>!t.profile_id))],'',''));
 if(op==='link')return generic(op,'Veli–öğrenci bağlantısı',select('profile','Veli / öğrenci hesabı',options(state.accounts.filter(a=>a.role==='family')))+stud()+check('remove','Bu bağlantıyı kaldır')+list(state.links,l=>line(label(state.accounts,l.profile),label(state.students,l.student))));
 if(op==='assign')return generic(op,'Eğitmen–öğrenci ataması',teach()+stud()+check('remove','Bu atamayı kaldır')+list(state.assignments||[],a=>line(a.teacher_name,label(state.students,a.student)),'Henüz atama yok.'));
 if(op==='room')return generic(op,'Derslik ekle',input('name','Derslik adı')+input('capacity','Kapasite','number',1,'required min="1" max="100"'));
 if(op==='settings'){const s=state.settings;return generic(op,'Kurum ayarları',input('wa','Kurumsal WhatsApp (ülke koduyla)','tel',s.wa,'')+area('address','Açık adres (netleştiğinde doldurun; boş bırakılırsa hazırlanıyor bilgisi görünür)',s.address||'')+input('map_url','Google Haritalar bağlantısı veya yerleştirme (embed) adresi','text',s.map_url||'','')+input('hours','Telafi için asgari bildirim (saat)','number',s.hours,'min="0" max="720" required')+area('notice','Başvuru aydınlatma metni · metin yayımlandığında başvurular açılır',s.notice)+area('memo','Eğitmenlerle paylaşılacak kurum notu',s.memo))}
 if(op==='program'){const p=byId(state.programs,id);return generic(op,p.name,input('ages','Yaş grubu','text',p.ages)+select('mode','Biçim',['Birebir','Grup','Birebir ve grup'],p.mode)+input('minutes','Ders süresi','number',p.minutes),{id})}
 if(op==='teacher'){const t=byId(state.teachers,id);const current=await api('public');const published=current.teachers.find(x=>x.id===id);
  const boxes=state.programs.map(p=>'<label class="tick"><input type="checkbox" name="programs" value="'+p.id+'" '+((t.program_ids||[]).includes(p.id)||published?.programs.includes(p.name)?'checked':'')+'>'+e(p.name)+'</label>').join('');
  return generic(op,t.name,area('bio','Biyografi',t.bio)+input('media','Performans ses/video bağlantısı','url',t.media,'')+'<fieldset><legend>Branşlar</legend>'+boxes+'</fieldset>'+check('published','Vitrinde yayımla',t.published),{id})}
 if(op==='content'){const c=byId(state.content,id)||{};return generic(op,'Vitrin içeriği',select('kind','Tür',[['event','Duyuru / Etkinlik'],['gallery','Dinleti / sergi galerisi'],['faq','Sık sorulan soru']],c.kind||'event')+input('title','Başlık / soru','text',c.title)+area('body','Açıklama / duyuru metni',c.body)+input('media','Etkinlik fotoğrafı veya video bağlantısı (isteğe bağlı)','url',c.media,'')+(id?act('removeContent','İçeriği kaldır',id,true):''),{id})}
 if(op==='removeContent')return dialog('Vitrin içeriğini kaldır',line(byId(state.content,id).title,'Bu içerik vitrinden kaldırılacak.'),()=>call('deleteContent',{id}),'Kaldır');
 if(op==='application')return generic(op,'Başvuru durumu',select('status','Durum',['Yeni','Görüşüldü','Kayıt oldu','Kapatıldı'],byId(state.applications,id).status),{id});
 if(op==='import'){
  let old;try{old=JSON.parse(localStorage.getItem('canik-akademi-defteri-v1'))}catch{}
  if(!old?.students?.length)return dialog('Yerel kayıt aktarımı','<p>Bu tarayıcıda aktarılabilecek eski öğrenci kaydı bulunamadı.</p>');
  return dialog('Aktarım önizlemesi','<p>Yalnızca aktarmak istediğiniz kayıtları seçin. Her eski eğitmen için ayrı bir aktarım dersliği açılır. Daha önce aktarılan öğrenciler atlanır.</p>'+choices('ids','Öğrenciler',old.students.map(s=>({...s,name:s.name+' · '+old.lessons.filter(x=>x.sid===s.id).length+' ders · '+old.plans.filter(x=>x.sid===s.id).length+' plan'})))+check('memo','Eski kurum notunu da ekle'),async v=>{const c=await call('import',{ids:v.ids,memo:v.memo,data:old});message(c.students+' öğrenci, '+c.lessons+' ders ve '+c.plans+' plan aktarıldı.')},'Seçilenleri aktar');
 }
}

document.addEventListener('click',async ev=>{
 const chip=ev.target.closest('[data-select-student]');
 if(chip&&state){selectedStudent=chip.dataset.selectStudent;paint();return}
 const modeBtn=ev.target.closest('[data-cal-mode]');
 if(modeBtn&&state){calendarMode=modeBtn.dataset.calMode;paint();return}
 const shiftBtn=ev.target.closest('[data-cal-shift]');
 if(shiftBtn&&state){selectedDay=addDays(selectedDay,Number(shiftBtn.dataset.calShift));paint();return}
 if(ev.target.closest('[data-cal-today]')&&state){selectedDay=day(new Date());paint();return}

 const b=ev.target.closest('[data-op]');
 if(!b||b.disabled)return;
 b.disabled=true;
 try{await action(b.dataset.op,b.dataset.id)}catch(err){message(err.message)}finally{b.disabled=false}
});

document.addEventListener('input',ev=>{
 if(!ev.target.closest('.desk-shell')||!state)return;
 if(ev.target.name==='studentQuery'){studentQuery=ev.target.value;paint()}
});

document.addEventListener('change',async ev=>{
 const t=ev.target;
 if(t.dataset.goal){try{await call('goal',{id:t.dataset.goal,done:t.checked})}catch(err){t.checked=!t.checked;message(err.message)}return}
 if(t.dataset.progressDone){try{await call('toggleProgress',{id:t.dataset.progressDone,done:t.checked})}catch(err){t.checked=!t.checked;message(err.message)}return}
 if(t.dataset.progressStage){try{await call('toggleProgress',{id:t.dataset.progressStage,stage:t.value})}catch(err){message(err.message);paint()}return}
 if(!t.closest('.desk-shell')||!state)return;
 if(t.name==='focus')selectedStudent=t.value;
 else if(t.name==='day'&&t.value)selectedDay=t.value;
 else if(t.name==='tf')teacherFilter=t.value;
 else if(t.name==='rf')roomFilter=t.value;
 else if(t.name==='programFilter')programFilter=t.value;
 else if(t.name==='statusFilter')statusFilter=t.value;
 else return;
 paint();
});
