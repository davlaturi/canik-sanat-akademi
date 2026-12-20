const branches = {
  Piyano: ['Tuşlular', 'İki el, bir melodi.', 'Klavye üzerinde yön bulma, iki el koordinasyonu ve nota okumayla başlayıp repertuvar çalışmasına ilerleyin.', 'Tuş hâkimiyeti', 'İki el koordinasyonu', 'Eser yorumu'],
  Keman: ['Yaylılar', 'Yayın izinde.', 'Duruş ve yay tutuşundan temiz ses üretimine, kısa etütlerden melodilere uzanan bir çalışma alanı.', 'Yay kontrolü', 'Entonasyon', 'Melodi'],
  Gitar: ['Telliler', 'Altı telde müzik.', 'Akor geçişleri, sağ el tekniği ve ritim çalışmalarıyla eşlik etmeyi ve tek sesli melodiler çalmayı keşfedin.', 'Akor', 'Ritim', 'Eşlik'],
  Bağlama: ['Telliler', 'Tezenenin sesi.', 'Bağlamanın düzenlerini tanıyın. Tezene vuruşlarını, yöresel tavırları ve türkü repertuvarını birlikte çalışın.', 'Tezene', 'Düzen', 'Türkü'],
  Şan: ['Vokal', 'Kendi sesinle.', 'Nefes, artikülasyon ve ses egzersizleriyle sesinizi tanıyın. Seçilen eserler üzerinde ifade ve yorum çalışın.', 'Nefes', 'Diksiyon', 'Yorum'],
  Flüt: ['Üflemeliler', 'Nefesten melodiye.', 'Nefes yönetimi, ses üretimi ve parmak geçişlerini kısa melodilerle bir araya getirin.', 'Nefes', 'Artikülasyon', 'Parmak tekniği'],
  Çello: ['Yaylılar', 'Derin bir tını.', 'Açık tel çalışmalarıyla başlayan yolculuğu yay tekniği, pozisyon geçişleri ve repertuvarla sürdürün.', 'Yay tekniği', 'Pozisyon', 'Repertuvar'],
  Davul: ['Vurmalılar', 'Ritmi hisset.', 'Baget kontrolü, temel vuruşlar ve koordinasyon çalışmalarıyla parçanın temposunu taşıyın.', 'Baget', 'Koordinasyon', 'Tempo'],
  Ney: ['Üflemeliler', 'Nefesin dinginliği.', 'Üfleme tekniği, perde hâkimiyeti ve Türk müziği makamlarıyla dingin ve derin bir ses dünyası kurun.', 'Üfleme tekniği', 'Perde hâkimiyeti', 'Makam & repertuvar'],
  Kanun: ['Telliler', 'Mızrabın zarafeti.', 'Mandal kullanımı, iki el mızrap koordinasyonu ve klasik Türk müziği saz eserleriyle ilerleyin.', 'Mızrap tekniği', 'Mandal kullanımı', 'Saz eserleri'],
  Ud: ['Telliler', 'Makamın sıcak tınısı.', 'Perdesiz klavyede temiz entonasyon, mızrap hâkimiyeti ve makam repertuvarı üzerine bireysel çalışma.', 'Entonasyon', 'Mızrap tekniği', 'Makam bilgisi']
};
const branchKeys = Object.keys(branches);
function academyHome(){
  return `<section class="stage" aria-labelledby="academy-title">
    <video class="recital-film" poster="piyano-kapak.webp" muted playsinline loop preload="none" aria-hidden="true"></video>
    <div class="stage-inner"><div class="place"><span class="place-rule" aria-hidden="true"></span><span>Canik, Samsun · Kuruluş 2026</span></div>
    <h1 id="academy-title">Canik Sanat<br>Akademi</h1>
    <p>Enstrüman, şan ve resim eğitimi.<br>İlk notadan ve çizgiden sahneye, kendi temponuzda ilerleyin.</p>
    <div class="stage-actions"><a href="#branslar" class="brass-button">Müzik kurslarını keşfet <span aria-hidden="true">→</span></a><a href="#resim" class="light-link">Resim kursları</a><a href="#iletisim" class="light-link">İletişim ve konum</a></div></div>
    <div class="recital-controls" role="group" aria-label="Kapak oynatımı">
      <span class="recital-caption" aria-hidden="true">Vivaldi · Dört Mevsim</span>
      <button type="button" id="score-sound">Dört Mevsim’i dinle</button>
      <button type="button" id="score-motion">Videoyu oynat</button>
    </div><div class="score-edge" aria-hidden="true"></div></section>
    <section class="pillars-strip" aria-label="Akademi öne çıkanlar">
      <div class="pillars-inner">
        <div class="pillar"><strong>11 Müzik Kursu</strong><span>Enstrüman ve şan disiplinleri</span></div>
        <div class="pillar"><strong>Resim Kursları</strong><span>Görsel sanatlar ve atölye eğitimi</span></div>
        <div class="pillar"><strong>+6 Yaş · 60 Dk</strong><span>Tüm branşlarda standart ders süresi</span></div>
        <div class="pillar"><strong>Birebir &amp; Grup</strong><span>Seviyeye özel düzenli takip</span></div>
      </div>
    </section>
    <section class="catalog" id="branslar" aria-labelledby="catalog-title">
    <div class="catalog-head"><div><span class="section-eyebrow">Müzik Disiplinleri</span><h2 id="catalog-title">Müzik kursları</h2></div><p>Çalışma konularını ve ders detaylarını görmek için bir enstrüman seçin. Tüm derslerimiz +6 yaş ve 60 dakikadır.</p></div>
    <div class="instrument-tabs" role="group" aria-label="Branş seçimi">${branchKeys.map(name=>`<button type="button" data-branch="${name}" aria-pressed="false">${name}</button>`).join('')}</div>
    <article id="branch-detail" aria-live="polite"></article></section>
    <section id="resim" class="education painting-section" aria-labelledby="resim-title">
    <div class="catalog-head"><div><span class="section-eyebrow">Görsel Sanatlar</span><h2 id="resim-title">Resim kursları</h2></div><p>Çocuklar, gençler ve yetişkinler için temel çizim, renk bilgisi ve farklı boya teknikleriyle atölye eğitimi.</p></div>
    <ol class="method-grid">
      <li><span class="step-num" aria-hidden="true">I</span><h3>Temel çizim ve desen</h3><p>Karakalem, oran-orantı, ışık-gölge, perspektif ve gözlem becerilerini geliştiren temel desen çalışmaları.</p></li>
      <li><span class="step-num" aria-hidden="true">II</span><h3>Renk ve boya teknikleri</h3><p>Suluboya, akrilik, pastel ve guaj teknikleriyle özgün kompozisyon ve sanatsal ifade atölyeleri.</p></li>
      <li><span class="step-num" aria-hidden="true">III</span><h3>Bireysel atölye takibi</h3><p>Görsel sanatlar eğitmenlerimiz eşliğinde her öğrencinin yaşına ve seviyesine uygun adım adım ilerleyiş.</p></li>
    </ol>
    <div class="painting-facts">
      <dl class="program-facts">
        <div><dt>Yaş grubu</dt><dd>+6 yaş</dd></div>
        <div><dt>Ders biçimi</dt><dd>Birebir ve grup</dd></div>
        <div><dt>Süre</dt><dd>60 dakika</dd></div>
      </dl>
      <a class="primary" href="https://wa.me/message/RNFDSIGIQPIOC1" target="_blank" rel="noopener noreferrer">Resim kursu için WhatsApp’tan bilgi al</a>
    </div></section>
    <section id="egitim" class="education"><div class="education-head"><div><span class="section-eyebrow">Pedagojik Yaklaşım</span><h2>Dersler nasıl ilerler?</h2></div><img class="education-seal" src="logo-crest.webp" alt="Canik Sanat Akademi 2026 arması" width="104" height="104" loading="lazy" decoding="async"></div>
    <ol class="method-grid"><li><span class="step-num" aria-hidden="true">I</span><h3>Seviye ve hedef</h3><p>Öğrencinin seviyesi ve çalışmak istediği alanlar, yıllık çalışma planının başlangıç noktasını oluşturur.</p></li>
    <li><span class="step-num" aria-hidden="true">II</span><h3>Ders ve prova</h3><p>Haftalık 60 dakikalık derslerde teknik çalışmalar, repertuvar ve atölye uygulamaları öğrencinin ilerleyişine göre düzenlenir.</p></li>
    <li><span class="step-num" aria-hidden="true">III</span><h3>Gelişim takibi</h3><p>Tamamlanan hedefler ve ders değerlendirmeleri eğitmen tarafından düzenli olarak takip edilir; gelişim özeti veli ile paylaşılır.</p></li></ol></section>
    <section class="atelier-section" aria-label="Prova ve sahne kültürü">
      <div class="atelier-band">
        <div class="atelier-copy">
          <span class="section-eyebrow is-light">Sahne ve Atölye Kültürü</span>
          <h2>İlk etütten dinletiye, disiplinli bir sanat ortamı.</h2>
          <p>Düzenli teknik çalışma, doğru enstrüman ve çizim hâkimiyeti ve her öğrencinin kendi ritmine saygı duyan bireysel takip bir arada yürütülür.</p>
          <div class="atelier-actions"><a href="https://wa.me/message/RNFDSIGIQPIOC1" target="_blank" rel="noopener noreferrer" class="brass-button">WhatsApp ile iletişime geç <span aria-hidden="true">→</span></a></div>
        </div>
        <div class="atelier-visual" aria-hidden="true"><img src="prova.webp" alt="" loading="lazy" decoding="async"></div>
      </div>
    </section>`;
}
let activeBranch='Piyano';
function showBranch(name){
  const [family,heading,description,...topics]=branches[name];
  const idx=String(branchKeys.indexOf(name)+1).padStart(2,'0');
  const total=String(branchKeys.length).padStart(2,'0');
  activeBranch=name;
  document.querySelectorAll('[data-branch]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.branch===name)));
  $('branch-detail').innerHTML=`<div class="instrument-plate"><div class="plate-frame" aria-hidden="true"></div><span class="plate-index">${idx} / ${total}</span><span class="plate-family">${family}</span><strong>${name}</strong><img class="plate-watermark" src="logo-light.webp" alt="" aria-hidden="true" width="184" height="184" loading="lazy" decoding="async"><div class="strings" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></div><div class="branch-copy"><span class="copy-eyebrow">Çalışma Odağı</span><h3>${heading}</h3><p>${description}</p><ul>${topics.map(t=>'<li>'+t+'</li>').join('')}</ul></div>`;
}
document.addEventListener('click',e=>{const item=e.target.closest('[data-branch]');if(item)showBranch(item.dataset.branch)});
const academyHeader=document.querySelector('body > header');
function syncHeader(){
  academyHeader.classList.toggle('scrolled',window.scrollY>12);
}
window.addEventListener('scroll',syncHeader,{passive:true});
syncHeader();
const navSections=['genel','branslar','resim','egitim','egitmenler','duyurular','iletisim'];
let navScrollLockUntil=0;
function moveNavIndicator(target){
  const tabs=document.getElementById('tabs');if(!tabs)return;
  const bar=tabs.querySelector('.nav-indicator');if(!bar)return;
  const link=target||tabs.querySelector('a.on');
  if(!link){bar.style.opacity='0';return}
  const inset=12;
  const w=Math.max(18,link.offsetWidth-inset*2);
  const x=link.offsetLeft+inset;
  bar.style.width=w+'px';
  bar.style.transform=`translateX(${x}px)`;
  bar.style.opacity='1';
}
function setActiveNav(route){
  const tabs=document.getElementById('tabs');if(!tabs)return;
  tabs.querySelectorAll('a').forEach(a=>{
    const active=a.getAttribute('href')==='#'+route;
    a.classList.toggle('on',active);
    if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  moveNavIndicator();
}
function drawNavigation(route){
  const home=navSections.includes(route);
  document.body.classList.toggle('visitor',home);
  const tabs=document.getElementById('tabs');if(!tabs)return home;
  if(!home){tabs.classList.remove('has-indicator');tabs.innerHTML='';return false}
  const links=[['genel','Ana Sayfa'],['branslar','Müzik Kursları'],['resim','Resim Kursları'],['egitim','Eğitim Yaklaşımı'],['egitmenler','Eğitmenler'],['duyurular','Duyurular'],['iletisim','İletişim']];
  if(!tabs.dataset.homeNav||!tabs.querySelector('.nav-indicator')){
    tabs.innerHTML=links.map(([id,label])=>`<a href="#${id}">${label}</a>`).join('')+'<span class="nav-indicator" aria-hidden="true"></span>';
    tabs.dataset.homeNav='1';
    tabs.classList.add('has-indicator');
  }
  setActiveNav(route);
  requestAnimationFrame(()=>moveNavIndicator());
  return true;
}
document.addEventListener('pointerover',ev=>{
  const a=ev.target.closest('#tabs a');if(a)moveNavIndicator(a);
});
document.addEventListener('pointerout',ev=>{
  const tabs=ev.target.closest('#tabs');
  if(tabs&&!tabs.contains(ev.relatedTarget))moveNavIndicator();
});
document.addEventListener('focusin',ev=>{
  const a=ev.target.closest('#tabs a');if(a)moveNavIndicator(a);
});
document.addEventListener('focusout',ev=>{
  const tabs=ev.target.closest('#tabs');
  if(tabs&&!tabs.contains(ev.relatedTarget))moveNavIndicator();
});
function spawnMusicNotes(x,y,count=6){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const notes=['♪','♫','♩','♬'];
  const palette=['#9a7346','#c69b57','#5a2338','#b8637a','#7d5634'];
  for(let i=0;i<count;i++){
    const el=document.createElement('span');
    const spread=(Math.random()-.5)*1.9;
    const dist=28+Math.random()*46;
    const dx=Math.sin(spread)*dist;
    const dy=-(26+Math.random()*44);
    const color=palette[i%palette.length];
    el.className='note-particle';
    el.setAttribute('aria-hidden','true');
    el.textContent=notes[Math.floor(Math.random()*notes.length)];
    el.style.left=(x+(Math.random()-.5)*26)+'px';
    el.style.top=(y+(Math.random()-.5)*10)+'px';
    el.style.setProperty('--c',color);
    el.style.setProperty('--glow',color+'66');
    el.style.setProperty('--dx',dx.toFixed(1)+'px');
    el.style.setProperty('--dy',dy.toFixed(1)+'px');
    el.style.setProperty('--rot',((Math.random()-.5)*56).toFixed(0)+'deg');
    el.style.setProperty('--sc',(0.92+Math.random()*0.42).toFixed(2));
    el.style.setProperty('--sz',(15+Math.random()*8).toFixed(0)+'px');
    el.style.setProperty('--dur',(0.85+Math.random()*0.42).toFixed(2)+'s');
    document.body.append(el);
    setTimeout(()=>el.remove(),1350);
  }
}
let lastBranchNoteAt=0;
document.addEventListener('pointerover',ev=>{
  const b=ev.target.closest('.instrument-tabs [data-branch]');
  if(!b||b.contains(ev.relatedTarget))return;
  const now=Date.now();
  if(now-lastBranchNoteAt<180)return;
  lastBranchNoteAt=now;
  const r=b.getBoundingClientRect();
  spawnMusicNotes(r.left+r.width/2,r.top+r.height/2,5);
});
document.addEventListener('click',ev=>{
  const a=ev.target.closest('#tabs a');
  if(a){navScrollLockUntil=Date.now()+750}
  const b=ev.target.closest('.instrument-tabs [data-branch]');
  if(b){
    const r=b.getBoundingClientRect();
    spawnMusicNotes(ev.clientX||r.left+r.width/2,ev.clientY||r.top+r.height/2,9);
  }
});
let navRaf=0;
window.addEventListener('scroll',()=>{
  if(!document.body.classList.contains('visitor')||Date.now()<navScrollLockUntil)return;
  if(navRaf)return;
  navRaf=requestAnimationFrame(()=>{
    navRaf=0;
    const y=window.scrollY+150;
    let current='genel';
    for(const id of navSections.slice(1)){
      const el=document.getElementById(id);
      if(el&&el.offsetTop<=y)current=id;
    }
    setActiveNav(current);
  });
},{passive:true});
window.addEventListener('resize',()=>moveNavIndicator(),{passive:true});
if(document.fonts?.ready)document.fonts.ready.then(()=>moveNavIndicator());
