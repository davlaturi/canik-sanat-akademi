import {api,e,options,input,select,check,area,dialog,message} from './ui.js';
const media=(url,desc)=>!url?'':/\.(mp3|ogg|wav)(\?|$)/i.test(url)?`<audio controls preload="none" src="${e(url)}"></audio>`:/\.(mp4|webm)(\?|$)/i.test(url)?`<video controls playsinline preload="none" src="${e(url)}"></video>`:/\.(jpg|jpeg|png|webp)(\?|$)/i.test(url)?`<img loading="lazy" src="${e(url)}" alt="${e(desc)}">`:`<a href="${e(url)}" target="_blank" rel="noopener noreferrer">Medyayı aç</a>`;
export function publicSections(data){
 const gallery=data.content.filter(i=>i.kind==='gallery'),faq=data.content.filter(i=>i.kind==='faq');
 return `<section class="education showcase-extra"><div class="catalog-head"><h2>Eğitmenler</h2><button class="primary" data-trial>Ücretsiz deneme dersi</button></div>${data.teachers.length?data.teachers.map(t=>`<article class="pub-row"><h3>${e(t.name)}</h3><div><small>${e(t.programs.join(' · '))}</small><p>${e(t.bio)}</p>${media(t.media,t.name)}</div></article>`).join(''):'<p>Eğitmen ve branş eşleşmesi hakkında deneme dersi başvurusuyla bilgi alabilirsiniz.</p>'}</section>
 <section class="education showcase-extra"><h2>Dinleti ve konserler</h2>${gallery.length?gallery.map(i=>`<figure>${media(i.media,i.title)}<figcaption><strong>${e(i.title)}</strong> · ${e(i.body)}</figcaption></figure>`).join(''):'<p>Yayımlanmış bir dinleti kaydı henüz bulunmuyor.</p>'}</section>
 <section class="education showcase-extra"><h2>Sık sorulan sorular</h2>${faq.map(i=>`<details><summary>${e(i.title)}</summary><p>${e(i.body)}</p></details>`).join('')}</section>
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

