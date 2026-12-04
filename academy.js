const branches = {
  Piyano: ['Tuşlular', 'İki el, bir melodi.', 'Klavye üzerinde yön bulma, iki el koordinasyonu ve nota okumayla başlayıp repertuvar çalışmasına ilerleyin.', 'Tuş hâkimiyeti', 'İki el koordinasyonu', 'Eser yorumu'],
  Keman: ['Yaylılar', 'Yayın izinde.', 'Duruş ve yay tutuşundan temiz ses üretimine, kısa etütlerden melodilere uzanan bir çalışma alanı.', 'Yay kontrolü', 'Entonasyon', 'Melodi'],
  Gitar: ['Telliler', 'Altı telde müzik.', 'Akor geçişleri, sağ el tekniği ve ritim çalışmalarıyla eşlik etmeyi ve tek sesli melodiler çalmayı keşfedin.', 'Akor', 'Ritim', 'Eşlik'],
  Bağlama: ['Telliler', 'Tezenenin sesi.', 'Bağlamanın düzenlerini tanıyın. Tezene vuruşlarını, yöresel tavırları ve türkü repertuvarını birlikte çalışın.', 'Tezene', 'Düzen', 'Türkü'],
  Şan: ['Vokal', 'Kendi sesinle.', 'Nefes, artikülasyon ve ses egzersizleriyle sesinizi tanıyın. Seçilen eserler üzerinde ifade ve yorum çalışın.', 'Nefes', 'Diksiyon', 'Yorum'],
  Flüt: ['Üflemeliler', 'Nefesten melodiye.', 'Nefes yönetimi, ses üretimi ve parmak geçişlerini kısa melodilerle bir araya getirin.', 'Nefes', 'Artikülasyon', 'Parmak tekniği'],
  Çello: ['Yaylılar', 'Derin bir tını.', 'Açık tel çalışmalarıyla başlayan yolculuğu yay tekniği, pozisyon geçişleri ve repertuvarla sürdürün.', 'Yay tekniği', 'Pozisyon', 'Repertuvar'],
  Davul: ['Vurmalılar', 'Ritmi hisset.', 'Baget kontrolü, temel vuruşlar ve koordinasyon çalışmalarıyla parçanın temposunu taşıyın.', 'Baget', 'Koordinasyon', 'Tempo']
};
function academyHome(){
  return `<section class="stage" aria-labelledby="academy-title">
    <video class="recital-film" poster="piyano-kapak.webp" muted playsinline loop preload="none" aria-hidden="true"></video>
    <div class="stage-inner"><div class="place"><span aria-hidden="true">⌖</span> Canik, Samsun</div>
    <h1 id="academy-title">Canik Sanat<br>Akademi</h1>
    <p>Enstrüman ve şan eğitimi. İlk notadan sahneye,<br class="wide-only"> kendi temponuzda ilerleyin.</p>
    <div class="stage-actions"><a href="#branslar" class="brass-button">Branşları keşfet <span aria-hidden="true">→</span></a><a href="#egitim" class="light-link">Dersler nasıl ilerler?</a></div></div>
    <div class="recital-controls" role="group" aria-label="Kapak oynatımı">
      <button type="button" id="score-sound">Dört Mevsim’i dinle</button>
      <button type="button" id="score-motion">Videoyu oynat</button>
    </div><div class="score-edge" aria-hidden="true"></div></section>
    <section class="catalog" id="branslar" aria-labelledby="catalog-title">
    <div class="catalog-head"><h2 id="catalog-title">Eğitim branşları</h2><p>Çalışma konularını görmek için bir branş seçin.</p></div>
    <div class="instrument-tabs" aria-label="Branş seçimi">${Object.keys(branches).map(name=>`<button type="button" data-branch="${name}" aria-pressed="false">${name}</button>`).join('')}</div>
    <article id="branch-detail" aria-live="polite"></article></section>
    <section id="egitim" class="education"><h2>Dersler nasıl ilerler?</h2>
    <ol><li><h3>Seviye ve hedef</h3><p>Öğrencinin seviyesi ve çalışmak istediği eserler, yıllık planın başlangıç noktasını oluşturur.</p></li>
    <li><h3>Ders ve prova</h3><p>Eğitmenle yapılan dersler takvime işlenir. Teknik çalışmalar ve repertuvar, öğrencinin ilerleyişine göre düzenlenir.</p></li>
    <li><h3>Gelişim takibi</h3><p>Tamamlanan hedefler ve ders notları Akademi Defteri’ne kaydedilir. Eğitmen, gelişim özetini WhatsApp üzerinden paylaşabilir.</p></li></ol></section>`;
}
let activeBranch='Piyano';
function showBranch(name){
  const [family,heading,description,...topics]=branches[name];
  activeBranch=name;
  document.querySelectorAll('[data-branch]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.branch===name)));
  $('branch-detail').innerHTML=`<div class="instrument-plate"><span>${family}</span><strong>${name}</strong><div class="strings" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></div><div class="branch-copy"><h3>${heading}</h3><p>${description}</p><ul>${topics.map(t=>'<li>'+t+'</li>').join('')}</ul></div>`;
}
document.addEventListener('click',e=>{const item=e.target.closest('[data-branch]');if(item)showBranch(item.dataset.branch)});
const academyHeader=document.querySelector('body > header');
function syncHeader(){
  academyHeader.classList.toggle('scrolled',window.scrollY>12);
}
window.addEventListener('scroll',syncHeader,{passive:true});
syncHeader();
function drawNavigation(route){
  const home=['genel','branslar','egitim'].includes(route);
  document.body.classList.toggle('visitor',home);
  const links=home?[['genel','Akademi'],['branslar','Branşlar'],['egitim','Eğitim yaklaşımı']]:[];
  $('tabs').innerHTML=links.map(([id,label])=>`<a href="#${id}" ${id===route?'class="on" aria-current="page"':''}>${label}</a>`).join('');
  return home;
}
