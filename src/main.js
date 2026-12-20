import {api,e,input,formData,message} from './ui.js';
import {publicSections,programInfo,trial} from './showcase.js';
import {showPanel} from './panel.js';
const homeRoutes=['genel','branslar','resim','egitim','egitmenler','duyurular','iletisim'];
let epoch=0,publicData=null,onHome=false;
window.$=id=>document.getElementById(id);
function login(setup){
 $('tabs').innerHTML='';$('page').innerHTML='<section class="access-screen"><div class="access-card"><img class="access-seal" src="logo-crest.webp" alt="Canik Sanat Akademi arması" width="112" height="112" decoding="async"><span class="section-eyebrow">Öğrenci · Veli · Eğitmen Portalı</span><h1>'+(setup?'Akademiyi açın':'Akademi Defteri')+'</h1><p>'+(setup?'Bu bilgisayarda ilk yönetici hesabını oluşturun.':'Akademinin verdiği kullanıcı adıyla güvenli giriş yapın.')+'</p><form id="access">'+(setup?input('name','Yönetici adı'):'')+input('login','Kullanıcı adı','text','','required autocomplete="username"')+input('password','Parola','password','',setup?'required minlength="10" maxlength="150" autocomplete="new-password"':'required autocomplete="current-password"')+'<p role="alert" id="access-error"></p><button class="primary access-submit">'+(setup?'Yönetici hesabını oluştur':'Giriş yap')+'</button></form><a class="access-back" href="#genel">← Vitrine dön</a></div></section>';
 $('access').onsubmit=async ev=>{ev.preventDefault();const f=ev.target,b=f.querySelector('button');b.disabled=true;try{await api(setup?'setup':'login',formData(f));await render()}catch(err){$('access-error').textContent=err.message}finally{b.disabled=false}}
}
async function render(){
 const turn=++epoch,route=location.hash.slice(1)||'genel';
 rememberFilmPosition();
 const home=homeRoutes.includes(route);drawNavigation(home?route:'defter');
 document.getElementById('dialog').close();
 if(home){
  if(onHome){
   if(route==='genel')window.scrollTo({top:0,behavior:'smooth'});
   else $(route)?.scrollIntoView({behavior:'smooth',block:'start'});
   return;
  }
  onHome=true;
  $('page').innerHTML=academyHome()+'<div id="public-extra"></div>';mountRecital();showBranch(activeBranch);
  if(route==='genel')window.scrollTo(0,0);else requestAnimationFrame(()=>$(route)?.scrollIntoView({behavior:'smooth',block:'start'}));
  try{const data=await api('public');if(turn!==epoch)return;publicData=data;$('public-extra').innerHTML=publicSections(data);addFacts();if(route!=='genel')requestAnimationFrame(()=>$(route)?.scrollIntoView({behavior:'smooth',block:'start'}))}catch(err){if(turn===epoch)$('public-extra').textContent='Kurs bilgileri yüklenemedi. Sayfayı yenileyebilirsiniz.'}
 }else{
  onHome=false;
  stopRecital();window.scrollTo(0,0);$('page').innerHTML='<p class="empty" role="status">Defter açılıyor…</p>';$('tabs').innerHTML='';delete $('tabs').dataset.homeNav;
  try{const {user,setup}=await api('me');if(turn!==epoch)return;if(!user){login(setup);return}const data=await api('panel');if(turn===epoch)showPanel(data,route,render)}catch(err){if(turn===epoch)$('page').innerHTML='<p class="empty">'+e(err.message)+'</p>'}
 }
}
function addFacts(){const panel=$('branch-detail');if(!panel||!publicData)return;panel.querySelector('.branch-extras')?.remove();const slot=document.createElement('div');slot.className='branch-extras';slot.innerHTML=programInfo(publicData,activeBranch);panel.append(slot)}
document.addEventListener('click',ev=>{if(ev.target.closest('[data-branch]'))addFacts();const b=ev.target.closest('[data-trial]');if(b&&publicData)trial(publicData,b.dataset.trial)});
$('close').onclick=()=>$('dialog').close();
window.addEventListener('hashchange',()=>render());
window.addEventListener('pageshow',e=>{if(e.persisted)render()});
render();

