import {api,e,options,input,select,check,area,dialog,message} from './ui.js';
const media=(url,desc)=>!url?'':/\.(mp3|ogg|wav)(\?|$)/i.test(url)?`<audio controls preload="none" src="${e(url)}"></audio>`:/\.(mp4|webm)(\?|$)/i.test(url)?`<video controls playsinline preload="none" src="${e(url)}"></video>`:/\.(jpg|jpeg|png|webp)(\?|$)/i.test(url)?`<img loading="lazy" src="${e(url)}" alt="${e(desc)}">`:`<a href="${e(url)}" target="_blank" rel="noopener noreferrer">Medyayı aç</a>`;

function locationSection(settings={}){
 const addr=String(settings.address||'').trim();
 const rawMap=String(settings.map_url||'').trim();
 const queryText=addr||'Canik, Samsun';
 const embedUrl=/\/maps\/embed/i.test(rawMap)
  ?rawMap
  :`https://maps.google.com/maps?q=${encodeURIComponent(queryText)}&z=${addr?16:13}&ie=UTF8&iwloc=&output=embed`;
 const externalUrl=rawMap&&!/\/maps\/embed/i.test(rawMap)
  ?rawMap
  :`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryText)}`;
 return `<section id="iletisim" class="education showcase-extra location-section" aria-labelledby="location-title">
  <div class="catalog-head"><div><span class="section-eyebrow">Konum ve Ulaşım</span><h2 id="location-title">Kurs adresi ve harita</h2></div></div>
  <div class="location-grid">
   <div class="location-card">
    <div class="location-head">
     <span class="location-pin" aria-hidden="true">⌖</span>
     <div>
      <span class="copy-eyebrow">${addr?'Açık Adres':'Yerleşke Bilgisi'}</span>
      <h3>${addr?'Canik Sanat Akademi':'Canik, Samsun'}</h3>
     </div>
    </div>
    ${addr
     ?`<address class="location-address">${e(addr)}</address>`
     :`<div class="location-pending"><span class="pill pill-warn">Adres Güncelleniyor</span><p>Akademimizin açık adresi ve kat/ulaşım bilgileri netleştiğinde bu alanda yer alacaktır. Şimdilik Canik bölgesi harita görünümünü inceleyebilir, bilgi için bizimle iletişime geçebilirsiniz.</p></div>`}
    <div class="location-actions">
     <a class="primary" href="${e(externalUrl)}" target="_blank" rel="noopener noreferrer">Google Haritalar’da aç ↗</a>
     ${settings.wa?`<a class="secondary" href="https://wa.me/${e(settings.wa)}" target="_blank" rel="noopener noreferrer">WhatsApp ile ulaşın</a>`:''}
    </div>
   </div>
   <div class="location-map">
    <iframe title="Canik Sanat Akademi Google Haritalar konumu" src="${e(embedUrl)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
   </div>
  </div>
 </section>`;
}

export function publicSections(data){
 const gallery=data.content.filter(i=>i.kind==='gallery'),faq=data.content.filter(i=>i.kind==='faq');
 return `<section class="education showcase-extra"><div class="catalog-head"><div><span class="section-eyebrow">Akademi Kadrosu</span><h2>Eğitmenler</h2></div><button class="primary" data-trial>Ücretsiz deneme dersi</button></div>${data.teachers.length?'<div class="faculty-grid">'+data.teachers.map(t=>`<article class="pub-row"><h3>${e(t.name)}</h3><div><small>${e(t.programs.join(' · '))}</small><p>${e(t.bio)}</p>${media(t.media,t.name)}</div></article>`).join('')+'</div>':'<div class="editorial-empty"><span class="empty-clef" aria-hidden="true">𝄞</span><div><strong>Eğitmen kadromuz hazırlanıyor</strong><p>Eğitmen ve branş eşleşmesi hakkında deneme dersi başvurusuyla bilgi alabilirsiniz.</p></div></div>'}</section>
 <section class="education showcase-extra"><div class="catalog-head"><div><span class="section-eyebrow">Sahne Arşivi</span><h2>Dinleti ve konserler</h2></div></div>${gallery.length?'<div class="gallery-grid">'+gallery.map(i=>`<figure>${media(i.media,i.title)}<figcaption><strong>${e(i.title)}</strong><span>${e(i.body)}</span></figcaption></figure>`).join('')+'</div>':'<div class="archive-empty"><div class="archive-photo" aria-hidden="true"><img src="piano.jpg" alt="" loading="lazy" decoding="async"></div><div class="archive-copy"><span class="copy-eyebrow">2026 Sezonu</span><h3>Sahne kayıtları burada yer alacak</h3><p>Yayımlanmış bir dinleti kaydı henüz bulunmuyor.</p></div></div>'}</section>
 ${faq.length?`<section class="education showcase-extra"><div class="catalog-head"><div><span class="section-eyebrow">Merak Edilenler</span><h2>Sık sorulan sorular</h2></div></div><div class="faq-list">${faq.map(i=>`<details><summary>${e(i.title)}</summary><p>${e(i.body)}</p></details>`).join('')}</div></section>`:''}
 ${locationSection(data.settings)}
 ${data.settings.wa?`<a class="wa-fixed" href="https://wa.me/${e(data.settings.wa)}" target="_blank" rel="noopener">WhatsApp ile iletişim</a>`:''}`
}
export function programInfo(data,name){
 const p=data?.programs.find(i=>i.name===name);if(!p)return '';
 return `<dl class="program-facts"><div><dt>Yaş grubu</dt><dd>${e(p.ages)}</dd></div><div><dt>Ders biçimi</dt><dd>${e(p.mode)}</dd></div><div><dt>Süre</dt><dd>${p.minutes} dakika</dd></div></dl><button class="secondary" data-trial="${p.id}">Deneme dersine başvur</button>`
}
export function trial(data,id){
 if(!data.settings.notice){dialog('Ücretsiz deneme dersi','<p>Akademi aydınlatma metnini yayımladığında başvurular açılacak.</p><fieldset disabled><legend>Başvuru bilgileri</legend>'+input('name','İletişim kurulacak kişi')+input('contact','Telefon veya e-posta')+input('age','Öğrencinin yaşı','number')+select('program','Branş',options(data.programs),id)+input('availability','Uygun gün ve saat')+check('photo','Görsel paylaşımına izin veriyorum (isteğe bağlı).')+'</fieldset>');return}
 dialog('Ücretsiz deneme dersi',input('name','İletişim kurulacak kişinin adı')+input('contact','Telefon veya e-posta')+input('age','Öğrencinin yaşı','number','','min="1" max="110" required')+select('program','İlgilenilen branş',options(data.programs),id)+input('availability','Uygun günler ve saatler')+'<details><summary>Başvuru aydınlatma metni</summary><p class="pre">'+e(data.settings.notice)+'</p></details>'+check('ack','Aydınlatma metnini okudum.',false,'required')+check('photo','Görsel paylaşımına izin veriyorum (isteğe bağlı).'),async v=>{await api('trial',{...v,version:data.settings.notice_version});message('Başvurunuz akademiye ulaştı.')},'Başvuruyu gönder')
}
