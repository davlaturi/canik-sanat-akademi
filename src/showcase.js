import {api,e,options,input,select,check,area,dialog,message} from './ui.js';
const DEFAULT_PHONE='0551 875 86 56';
const DEFAULT_PHONE_TEL='+905518758656';
const DEFAULT_WA_URL='https://wa.me/message/RNFDSIGIQPIOC1';
const DEFAULT_ADDRESS='Canik Sanat Akademi C.S.A., Hasköy, 55080 Canik/Samsun';
const DEFAULT_MAP_URL='https://maps.app.goo.gl/JCeW9DD81Q1VcMvL6?g_st=aw';

function waHref(wa){
 const raw=String(wa||'').trim();
 if(/^https?:\/\//i.test(raw))return raw;
 const digits=raw.replace(/\D/g,'');
 return digits?`https://wa.me/${digits}`:DEFAULT_WA_URL;
}
function safeHref(url,fallback){
 const raw=String(url||'').trim();
 return /^https?:\/\//i.test(raw)?raw:fallback;
}
const media=(url,desc)=>!url?'':/\.(mp3|ogg|wav)(\?|$)/i.test(url)?`<audio controls preload="none" src="${e(url)}"></audio>`:/\.(mp4|webm)(\?|$)/i.test(url)?`<video controls playsinline preload="none" src="${e(url)}"></video>`:/\.(jpg|jpeg|png|webp)(\?|$)/i.test(url)?`<img loading="lazy" src="${e(url)}" alt="${e(desc)}">`:`<a href="${e(safeHref(url,'#'))}" target="_blank" rel="noopener noreferrer">Medyayı aç</a>`;

function locationSection(settings={}){
 const addr=String(settings.address||'').trim()||DEFAULT_ADDRESS;
 const rawMap=String(settings.map_url||'').trim()||DEFAULT_MAP_URL;
 const queryText=addr;
 const embedUrl=/\/maps\/embed/i.test(rawMap)&&/^https:\/\//i.test(rawMap)
  ?rawMap
  :`https://maps.google.com/maps?q=${encodeURIComponent(queryText)}&z=16&ie=UTF8&iwloc=&output=embed`;
 const externalUrl=rawMap&&!/\/maps\/embed/i.test(rawMap)&&/^https?:\/\//i.test(rawMap)
  ?rawMap
  :DEFAULT_MAP_URL;
 const whatsapp=waHref(settings.wa);
 return `<section id="iletisim" class="education showcase-extra location-section" aria-labelledby="location-title">
  <div class="catalog-head"><div><span class="section-eyebrow">Konum ve Ulaşım</span><h2 id="location-title">Kurs adresi, iletişim ve harita</h2></div></div>
  <div class="location-grid">
   <div class="location-card">
    <div class="location-head">
     <span class="location-pin" aria-hidden="true">⌖</span>
     <div>
      <span class="copy-eyebrow">Açık Adres</span>
      <h3>Canik Sanat Akademi</h3>
     </div>
    </div>
    <address class="location-address">${e(addr)}</address>
    <div class="location-contact">
     <span class="copy-eyebrow">İletişim Telefonu</span>
     <a class="location-phone" href="tel:${DEFAULT_PHONE_TEL}">${DEFAULT_PHONE}</a>
    </div>
    <div class="location-actions">
     <a class="primary" href="${e(externalUrl)}" target="_blank" rel="noopener noreferrer">Google Haritalar’da aç ↗</a>
     <a class="secondary" href="${e(whatsapp)}" target="_blank" rel="noopener noreferrer">WhatsApp ile ulaşın</a>
    </div>
   </div>
   <div class="location-map">
    <iframe title="Canik Sanat Akademi Google Haritalar konumu" src="${e(embedUrl)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
   </div>
  </div>
 </section>`;
}

export function publicSections(data){
 const events=data.content.filter(i=>i.kind==='event'),gallery=data.content.filter(i=>i.kind==='gallery'),faq=data.content.filter(i=>i.kind==='faq');
 const whatsapp=waHref(data.settings?.wa);
 return `<section id="egitmenler" class="education showcase-extra"><div class="catalog-head"><div><span class="section-eyebrow">Akademi Kadrosu</span><h2>Eğitmenler</h2></div><a class="primary" href="${e(whatsapp)}" target="_blank" rel="noopener noreferrer">WhatsApp ile bilgi al</a></div>${data.teachers.length?'<div class="faculty-grid">'+data.teachers.map(t=>`<article class="pub-row"><h3>${e(t.name)}</h3><div>${t.programs?.length?`<small>${e(t.programs.join(' · '))}</small>`:''}<p>${e(t.bio)}</p>${media(t.media,t.name)}</div></article>`).join('')+'</div>':'<div class="editorial-empty"><span class="empty-clef" aria-hidden="true">𝄞</span><div><strong>Eğitmen kadromuz</strong><p>Bilgi ve kayıt için WhatsApp üzerinden bizimle iletişime geçebilirsiniz.</p></div></div>'}</section>
 <section id="duyurular" class="education showcase-extra"><div class="catalog-head"><div><span class="section-eyebrow">Güncel Paylaşımlar</span><h2>Duyuru ve etkinlikler</h2></div><a class="secondary" href="${e(whatsapp)}" target="_blank" rel="noopener noreferrer">Etkinlik bilgisi al</a></div>${events.length?'<div class="events-grid">'+events.map(i=>`<article class="event-card${i.media?' has-media':''}">${i.media?`<div class="event-media">${media(i.media,i.title)}</div>`:''}<div class="event-body"><span class="copy-eyebrow">${i.media?'Etkinlik & Fotoğraf':'Kurs Duyurusu'}</span><h3>${e(i.title)}</h3><p>${e(i.body)}</p></div></article>`).join('')+'</div>':'<div class="editorial-empty"><span class="empty-clef" aria-hidden="true">✦</span><div><strong>Duyuru ve etkinlikler hazırlanıyor</strong><p>Kurs duyuruları, dinleti tarihleri ve etkinlik fotoğrafları bu bölümde paylaşılacaktır.</p></div></div>'}</section>
 <section class="education showcase-extra"><div class="catalog-head"><div><span class="section-eyebrow">Sahne ve Atölye Arşivi</span><h2>Dinleti ve sergiler</h2></div></div>${gallery.length?'<div class="gallery-grid">'+gallery.map(i=>`<figure>${media(i.media,i.title)}<figcaption><strong>${e(i.title)}</strong><span>${e(i.body)}</span></figcaption></figure>`).join('')+'</div>':'<div class="archive-empty"><div class="archive-photo" aria-hidden="true"><img src="piano.jpg" alt="" loading="lazy" decoding="async"></div><div class="archive-copy"><span class="copy-eyebrow">2026 Sezonu</span><h3>Sahne ve atölye kayıtları burada yer alacak</h3><p>Yayımlanmış bir dinleti veya sergi kaydı henüz bulunmuyor.</p></div></div>'}</section>
 ${faq.length?`<section class="education showcase-extra"><div class="catalog-head"><div><span class="section-eyebrow">Merak Edilenler</span><h2>Sık sorulan sorular</h2></div></div><div class="faq-list">${faq.map(i=>`<details><summary>${e(i.title)}</summary><p>${e(i.body)}</p></details>`).join('')}</div></section>`:''}
 ${locationSection(data.settings)}
 <a class="wa-fixed" href="${e(whatsapp)}" target="_blank" rel="noopener noreferrer">WhatsApp ile iletişim</a>`
}
export function programInfo(data,name){
 const p=data?.programs.find(i=>i.name===name);
 const ages=p?.ages||'+6 yaş';
 const mode=p?.mode||'Birebir';
 const minutes=p?.minutes||60;
 const whatsapp=waHref(data?.settings?.wa);
 return `<dl class="program-facts"><div><dt>Yaş grubu</dt><dd>${e(ages)}</dd></div><div><dt>Ders biçimi</dt><dd>${e(mode)}</dd></div><div><dt>Süre</dt><dd>${minutes} dakika</dd></div></dl><a class="secondary" href="${e(whatsapp)}" target="_blank" rel="noopener noreferrer">Bilgi ve kayıt için WhatsApp</a>`
}
export function trial(data,id){
 if(!data.settings.notice){dialog('Ücretsiz deneme dersi','<p>Akademi aydınlatma metnini yayımladığında başvurular açılacak.</p><fieldset disabled><legend>Başvuru bilgileri</legend>'+input('name','İletişim kurulacak kişi')+input('contact','Telefon veya e-posta')+input('age','Öğrencinin yaşı','number')+select('program','Branş',options(data.programs),id)+input('availability','Uygun gün ve saat')+check('photo','Görsel paylaşımına izin veriyorum (isteğe bağlı).')+'</fieldset>');return}
 dialog('Ücretsiz deneme dersi',input('name','İletişim kurulacak kişinin adı')+input('contact','Telefon veya e-posta')+input('age','Öğrencinin yaşı','number','','min="1" max="110" required')+select('program','İlgilenilen branş',options(data.programs),id)+input('availability','Uygun günler ve saatler')+'<details><summary>Başvuru aydınlatma metni</summary><p class="pre">'+e(data.settings.notice)+'</p></details>'+check('ack','Aydınlatma metnini okudum.',false,'required')+check('photo','Görsel paylaşımına izin veriyorum (isteğe bağlı).'),async v=>{await api('trial',{...v,version:data.settings.notice_version});message('Başvurunuz akademiye ulaştı.')},'Başvuruyu gönder')
}
