import {api,e,message} from './ui.js';

const DRAFT_KEY='canik-csa-lab-drafts-v1';
const LAST_KEY='canik-csa-lab-last-v1';

const THEMES={
 bordo:{
  name:'Bordo Konservatuvar',
  cat:'muzik',
  badge:'Müzik',
  desc:'İmza kadife bordo, piyano & keman fonu',
  bgTop:'#2b101b',bgMid:'#1d0b12',bgBot:'#12060b',
  baseArt:'social-bg-konservatuvar.jpg',baseArtAlpha:.86,
  glow:'rgba(164,68,100,.22)',
  gold1:'#c9a063',gold2:'#f5e2ba',gold3:'#a87d43',
  frameAlpha:.54,
  text:'#fffaf2',muted:'rgba(247,235,218,.88)',eyebrow:'#f0d9ae',
  cardBg:'rgba(24,10,16,.60)',cardBorder:'rgba(236,216,180,.34)',
  ctaBg1:'#f2d6a4',ctaBg2:'#d8b172',ctaText:'#221016',
  watermark:'logo-light.webp',crest:'logo-crest.webp',lightMode:false
 },
 tuval:{
  name:'Tuval & Yağlıboya',
  cat:'resim',
  badge:'Resim',
  desc:'Ham keten tuval & impasto fırça darbeleri',
  bgTop:'#f9f4ea',bgMid:'#f2eadc',bgBot:'#e8dcc7',
  baseArt:'social-bg-tuval.jpg',baseArtAlpha:.96,frameInset:94,
  glow:'rgba(204,154,84,.08)',
  gold1:'#9c6f38',gold2:'#cfa05d',gold3:'#7b5224',
  frameAlpha:.46,
  text:'#241319',muted:'#4d3a3f',eyebrow:'#7e4d25',
  cardBg:'rgba(255,252,245,.82)',cardBorder:'rgba(156,111,56,.38)',
  ctaBg1:'#481d2c',ctaBg2:'#281018',ctaText:'#fff8ec',
  watermark:'logo-dark.webp',crest:'logo-crest.webp',lightMode:true,softCenterScrim:'rgba(250,245,235,.46)'
 },
 karakalem:{
  name:'Karakalem & Eskiz',
  cat:'resim',
  badge:'Resim',
  desc:'Pamuklu eskiz kağıdı, grafit & altın izler',
  bgTop:'#fcf9f3',bgMid:'#f5efe4',bgBot:'#ece3d4',
  baseArt:'social-bg-karakalem.jpg',baseArtAlpha:.97,frameInset:68,
  glow:'rgba(168,142,102,.08)',
  gold1:'#7b6247',gold2:'#b8986c',gold3:'#5f4934',
  frameAlpha:.44,
  text:'#1f191c',muted:'#4e4447',eyebrow:'#6d4c30',
  cardBg:'rgba(255,253,248,.82)',cardBorder:'rgba(123,98,71,.36)',
  ctaBg1:'#2d2428',ctaBg2:'#171214',ctaText:'#faf4e8',
  watermark:'logo-dark.webp',crest:'logo-crest.webp',lightMode:true,softCenterScrim:'rgba(252,249,243,.42)'
 },
 galeri:{
  name:'Galeri Gecesi',
  cat:'resim',
  badge:'Resim',
  desc:'Zümrüt-obsidyen müze ışığı & altın varak',
  bgTop:'#0e1d1a',bgMid:'#091412',bgBot:'#050b0a',
  baseArt:'social-bg-galeri.jpg',baseArtAlpha:.94,frameInset:48,
  glow:'rgba(218,180,108,.18)',
  gold1:'#c79d5b',gold2:'#f6e3ba',gold3:'#9b7338',
  frameAlpha:.56,
  text:'#fdf9f1',muted:'rgba(237,234,225,.86)',eyebrow:'#ecd5a4',
  cardBg:'rgba(9,20,18,.64)',cardBorder:'rgba(232,205,152,.34)',
  ctaBg1:'#eed19b',ctaBg2:'#caa05d',ctaText:'#111c19',
  watermark:'logo-light.webp',crest:'logo-crest.webp',lightMode:false
 },
 cumhuriyet:{
  name:'Millî Bayram & Zafer',
  cat:'ozel',
  badge:'Özel Gün',
  desc:'Asil al kadife, altın tören ışığı & ay-yıldız',
  bgTop:'#520c16',bgMid:'#2d060c',bgBot:'#160306',
  baseArt:'social-bg-cumhuriyet.jpg',baseArtAlpha:.94,frameInset:46,
  glow:'rgba(230,196,140,.18)',
  gold1:'#cfa25f',gold2:'#fae8c4',gold3:'#a3783a',
  frameAlpha:.58,
  text:'#fffbf4',muted:'rgba(252,240,228,.88)',eyebrow:'#f6dfb0',
  cardBg:'rgba(34,6,11,.64)',cardBorder:'rgba(242,214,164,.36)',
  ctaBg1:'#f4d9a6',ctaBg2:'#cfa35d',ctaText:'#28070d',
  watermark:'logo-light.webp',crest:'logo-crest.webp',lightMode:false
 },
 bayram:{
  name:'Bayram & Kandil',
  cat:'ozel',
  badge:'Özel Gün',
  desc:'Gece laciverti, hilal ışığı & altın geometrik',
  bgTop:'#0d1a2e',bgMid:'#091222',bgBot:'#050b15',
  baseArt:'social-bg-bayram.jpg',baseArtAlpha:.94,frameInset:48,
  glow:'rgba(238,200,126,.20)',
  gold1:'#cfa460',gold2:'#fae8c2',gold3:'#a27a3b',
  frameAlpha:.56,
  text:'#fffbf2',muted:'rgba(236,240,248,.86)',eyebrow:'#f4dba6',
  cardBg:'rgba(9,18,34,.66)',cardBorder:'rgba(236,210,156,.34)',
  ctaBg1:'#f3d8a3',ctaBg2:'#cfa25d',ctaText:'#0d1829',
  watermark:'logo-light.webp',crest:'logo-crest.webp',lightMode:false
 },
 cocuk:{
  name:'23 Nisan & Şenlik',
  cat:'ozel',
  badge:'Özel Gün',
  desc:'Neşeli suluboya kırmızı-mavi & altın şenlik',
  bgTop:'#fdfbf6',bgMid:'#f6f0e4',bgBot:'#eee4d3',
  baseArt:'social-bg-cocuk.jpg',baseArtAlpha:.95,frameInset:72,
  glow:'rgba(230,180,96,.12)',
  gold1:'#a6343d',gold2:'#d49a4c',gold3:'#8f2730',
  frameAlpha:.46,
  text:'#2a131a',muted:'#503c42',eyebrow:'#9b2632',
  cardBg:'rgba(255,253,249,.84)',cardBorder:'rgba(166,52,61,.32)',
  ctaBg1:'#a8202c',ctaBg2:'#78131d',ctaText:'#fffaf2',
  watermark:'logo-dark.webp',crest:'logo-crest.webp',lightMode:true,softCenterScrim:'rgba(253,251,246,.52)'
 },
 yilbasi:{
  name:'Yeni Yıl Gala',
  cat:'ozel',
  badge:'Özel Gün',
  desc:'Gece çamı, şampanya ışıkları & kış galası',
  bgTop:'#0e1a1b',bgMid:'#161019',bgBot:'#080b0e',
  baseArt:'social-bg-yilbasi.jpg',baseArtAlpha:.94,frameInset:48,
  glow:'rgba(240,208,140,.22)',
  gold1:'#d1a762',gold2:'#fbf0d1',gold3:'#a57b3c',
  frameAlpha:.56,
  text:'#fffcf5',muted:'rgba(246,238,224,.88)',eyebrow:'#f6e2b4',
  cardBg:'rgba(14,18,22,.64)',cardBorder:'rgba(240,214,162,.36)',
  ctaBg1:'#f5dda8',ctaBg2:'#d0a35e',ctaText:'#181116',
  watermark:'logo-light.webp',crest:'logo-crest.webp',lightMode:false
 },
 kadinlar:{
  name:'8 Mart · Mimoza & Mor',
  cat:'ozel',
  badge:'Özel Gün',
  desc:'Mimoza çiçeği, mürdüm suluboya & altın varak',
  bgTop:'#fcf9f6',bgMid:'#f5edf2',bgBot:'#ece0e9',
  baseArt:'social-bg-8mart.jpg',baseArtAlpha:.96,frameInset:72,
  glow:'rgba(186,138,168,.12)',
  gold1:'#7b3f63',gold2:'#c99c58',gold3:'#5e2d4b',
  frameAlpha:.46,
  text:'#2d1626',muted:'#563e4f',eyebrow:'#73385b',
  cardBg:'rgba(255,252,254,.84)',cardBorder:'rgba(123,63,99,.32)',
  ctaBg1:'#5f294b',ctaBg2:'#3a162d',ctaText:'#fff8fc',
  watermark:'logo-dark.webp',crest:'logo-crest.webp',lightMode:true,softCenterScrim:'rgba(252,249,246,.48)'
 },
 onkasim:{
  name:'10 Kasım · Saygı & Anma',
  cat:'ozel',
  badge:'Özel Gün',
  desc:'Mat siyah kadife, dingin anma ışığı & gümüş-altın',
  bgTop:'#0a0a0c',bgMid:'#0e0e11',bgBot:'#050507',
  baseArt:'social-bg-10kasim.jpg',baseArtAlpha:.96,frameInset:46,
  glow:'rgba(220,206,178,.12)',
  gold1:'#a69a84',gold2:'#e5dcc9',gold3:'#7b7262',
  frameAlpha:.48,
  text:'#f8f6f2',muted:'rgba(232,228,220,.84)',eyebrow:'#dcd2be',
  cardBg:'rgba(18,18,22,.68)',cardBorder:'rgba(218,208,188,.30)',
  ctaBg1:'#dfd5c1',ctaBg2:'#b5aa95',ctaText:'#111114',
  watermark:'logo-light.webp',crest:'logo-crest.webp',lightMode:false
 },
 emek:{
  name:'1 Mayıs · Emek & Zanaat',
  cat:'ozel',
  badge:'Özel Gün',
  desc:'Doğal keten, defne dalı, terakota & bronz',
  bgTop:'#faf6ee',bgMid:'#f2eadc',bgBot:'#e8ddc8',
  baseArt:'social-bg-1mayis.jpg',baseArtAlpha:.96,frameInset:72,
  glow:'rgba(196,142,84,.10)',
  gold1:'#9c5634',gold2:'#c88a4b',gold3:'#783f24',
  frameAlpha:.48,
  text:'#281814',muted:'#56423c',eyebrow:'#8b4728',
  cardBg:'rgba(255,252,246,.84)',cardBorder:'rgba(156,86,52,.32)',
  ctaBg1:'#7c3c22',ctaBg2:'#4f2413',ctaText:'#fff8f0',
  watermark:'logo-dark.webp',crest:'logo-crest.webp',lightMode:true,softCenterScrim:'rgba(250,246,238,.48)'
 },
 porselen:{
  name:'Porselen & Altın',
  cat:'muzik',
  badge:'Genel',
  desc:'Suluboya, altın varak & zarif davetiye',
  bgTop:'#fdfbf7',bgMid:'#f6f0e5',bgBot:'#ece3d3',
  baseArt:'social-bg-atolye.jpg',baseArtAlpha:.94,
  glow:'rgba(218,184,126,.14)',
  gold1:'#9a7346',gold2:'#cca66d',gold3:'#865f34',
  frameAlpha:.50,
  text:'#2a131c',muted:'#533f44',eyebrow:'#825a2e',
  cardBg:'rgba(255,253,249,.80)',cardBorder:'rgba(154,115,70,.36)',
  ctaBg1:'#4e2133',ctaBg2:'#2d111c',ctaText:'#fff8ec',
  watermark:'logo-dark.webp',crest:'logo-crest.webp',lightMode:true
 },
 sahne:{
  name:'Gece Sahnesi',
  cat:'muzik',
  badge:'Müzik',
  desc:'Dinleti, konser & özel sahne akşamları',
  bgTop:'#171319',bgMid:'#0e0b0f',bgBot:'#080608',
  glow:'rgba(230,196,140,.20)',
  gold1:'#b88c4f',gold2:'#f7e4bc',gold3:'#9e743b',
  frameAlpha:.52,
  text:'#fffbf4',muted:'rgba(240,232,222,.82)',eyebrow:'#ecd5a6',
  cardBg:'rgba(236,216,180,.08)',cardBorder:'rgba(236,216,180,.28)',
  ctaBg1:'#ecd2a0',ctaBg2:'#cfa565',ctaText:'#180d11',
  watermark:'logo-light.webp',crest:'logo-crest.webp',lightMode:false
 },
 editorial:{
  name:'Fotoğraflı Vitrin',
  cat:'foto',
  badge:'Fotoğraf',
  desc:'Tam ekran etkinlik fotoğrafı & sinematik vurgu',
  bgTop:'#1d0e14',bgMid:'#160a0f',bgBot:'#10060a',
  glow:'rgba(230,196,140,.24)',
  gold1:'#cfa669',gold2:'#f8e6c2',gold3:'#a87d43',
  frameAlpha:.55,
  text:'#fffaf2',muted:'rgba(250,242,231,.90)',eyebrow:'#f2dbb0',
  cardBg:'rgba(20,10,14,.60)',cardBorder:'rgba(236,216,180,.38)',
  ctaBg1:'#f3d8a7',ctaBg2:'#d8b06f',ctaText:'#221016',
  watermark:'logo-light.webp',crest:'logo-crest.webp',lightMode:false,fullBleed:true
 }
};

const INSTRUCTOR_SIGNATURES=[
 '',
 'Suna Alan · Görsel Sanatlar',
 'Tuba Eroğlu · Görsel Sanatlar',
 'Suna Alan & Tuba Eroğlu · Görsel Sanatlar',
 'Özgür Feryat Şenocak · Müzik Öğretmeni',
 'Kübra Koçyiğit · Müzik Öğretmeni',
 'Mehmet Ali Erdoğan · Müzik Öğretmeni'
];

const QUICK_TEMPLATES=[
 {
  id:'resim-tuval',label:'Resim · Tuval & Boya',group:'Resim',
  data:{
   theme:'tuval',format:'story',motif:'❖',frameStyle:'classic',textScale:'normal',ctaStyle:'filled',showCrest:true,
   eyebrow:'RESİM KURSLARI · ATÖLYE',
   title:'Tuval, Renk ve\nBoya Teknikleri',
   subtitle:'Akrilik, yağlıboya, suluboya ve pastel çalışmalarıyla her öğrencinin kendi sanatsal dilini keşfettiği atölye eğitimi.',
   signature:'Suna Alan · Görsel Sanatlar',
   meta1Label:'YAŞ GRUBU',meta1Value:'+6 Yaş',
   meta2Label:'DERS SÜRESİ',meta2Value:'60 Dakika',
   meta3Label:'EĞİTİM',meta3Value:'Birebir & Grup',
   cta:'Bilgi & Kayıt · 0551 875 86 56',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:46
  }
 },
 {
  id:'resim-karakalem',label:'Resim · Karakalem & Desen',group:'Resim',
  data:{
   theme:'karakalem',format:'story',motif:'✦',frameStyle:'minimal',textScale:'normal',ctaStyle:'filled',showCrest:true,
   eyebrow:'GÖRSEL SANATLAR · DESEN',
   title:'Temel Çizim ve\nKarakalem Atölyesi',
   subtitle:'Oran-orantı, ışık-gölge, perspektif ve gözlem becerilerini adım adım geliştiren disiplinli temel sanat eğitimi.',
   signature:'Tuba Eroğlu · Görsel Sanatlar',
   meta1Label:'YAŞ GRUBU',meta1Value:'+6 Yaş',
   meta2Label:'DERS SÜRESİ',meta2Value:'60 Dakika',
   meta3Label:'KONUM',meta3Value:'Hasköy, Canik',
   cta:'WhatsApp & Bilgi · 0551 875 86 56',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:46
  }
 },
 {
  id:'resim-galeri',label:'Resim · Sergi & Atölye',group:'Resim',
  data:{
   theme:'galeri',format:'story',motif:'✦',frameStyle:'classic',textScale:'normal',ctaStyle:'filled',showCrest:true,
   eyebrow:'ATÖLYE & SERGİ DAVETİ',
   title:'Görsel Sanatlar\nSergi ve Atölye Günü',
   subtitle:'Öğrencilerimizin dönem boyunca ürettiği desen ve resim çalışmalarını yakından incelemek üzere tüm sanatseverleri bekliyoruz.',
   signature:'Suna Alan & Tuba Eroğlu · Görsel Sanatlar',
   meta1Label:'YAŞ GRUBU',meta1Value:'+6 Yaş',
   meta2Label:'DERS SÜRESİ',meta2Value:'60 Dakika',
   meta3Label:'YERLEŞKE',meta3Value:'Canik Sanat Akademi',
   cta:'İletişim · 0551 875 86 56',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:46
  }
 },
 {
  id:'kayit',label:'Müzik · Yeni Dönem Kayıt',group:'Müzik',
  data:{
   theme:'bordo',format:'story',motif:'♪',frameStyle:'classic',textScale:'normal',ctaStyle:'filled',showCrest:true,
   eyebrow:'YENİ DÖNEM KAYITLARI',
   title:'Müzik ve Resim\nKurslarımız Başlıyor',
   subtitle:'Piyano, keman, gitar, bağlama, ney, kanun, ud, şan ve resim atölyelerinde bireysel ve grup eğitimleri.',
   signature:'',
   meta1Label:'YAŞ GRUBU',meta1Value:'+6 Yaş',
   meta2Label:'DERS SÜRESİ',meta2Value:'60 Dakika',
   meta3Label:'KONUM',meta3Value:'Hasköy, Canik',
   cta:'Bilgi & Kayıt · 0551 875 86 56',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:44
  }
 },
 {
  id:'dinleti',label:'Müzik · Dinleti / Konser',group:'Müzik',
  data:{
   theme:'sahne',format:'story',motif:'♪',frameStyle:'classic',textScale:'normal',ctaStyle:'filled',showCrest:true,
   eyebrow:'SAHNE & DİNLETİ DAVETİ',
   title:'Öğrenci Dinletisi\nve Müzik Akşamı',
   subtitle:'Öğrencilerimizin dönem boyunca özenle hazırladığı seçkin eserleri birlikte dinlemeye tüm velilerimiz davetlidir.',
   signature:'',
   meta1Label:'TARİH',meta1Value:'Cumartesi',
   meta2Label:'SAAT',meta2Value:'18.00',
   meta3Label:'YER',meta3Value:'Canik Sanat Akademi',
   cta:'Rezervasyon · 0551 875 86 56',
   handle:'@caniksanatakademi',
   photoPreset:'prova.webp',photoOpacity:48
  }
 },
 {
  id:'etkinlik',label:'Fotoğraflı Etkinlik',group:'Fotoğraf',
  data:{
   theme:'editorial',format:'story',motif:'✦',frameStyle:'classic',textScale:'normal',ctaStyle:'filled',showCrest:true,
   eyebrow:'ATÖLYE & ETKİNLİK',
   title:'Sanatla Dolu\nBir Hafta Sonu',
   subtitle:'Canik Sanat Akademi’de müzik provaları ve resim atölyelerinden güzel kareler. Yeni gruplarımıza kayıtlar devam ediyor.',
   signature:'',
   meta1Label:'BRANŞLAR',meta1Value:'11 Müzik + Resim',
   meta2Label:'DERS SÜRESİ',meta2Value:'+6 Yaş · 60 Dk',
   meta3Label:'ADRES',meta3Value:'Hasköy, Canik',
   cta:'İletişim · 0551 875 86 56',
   handle:'@caniksanatakademi',
   photoPreset:'prova.webp',photoOpacity:56
  }
 },
 {
  id:'duyuru',label:'Genel Kurum Duyurusu',group:'Müzik',
  data:{
   theme:'porselen',format:'story',motif:'✦',frameStyle:'filigree',textScale:'normal',ctaStyle:'filled',showCrest:true,
   eyebrow:'KURUM DUYURUSU',
   title:'Haftalık Ders\nProgramı Bilgilendirmesi',
   subtitle:'Velilerimizin ve öğrencilerimizin bilgisine: Güncel ders saatleri ve atölye planlamaları için akademimizle iletişime geçebilirsiniz.',
   signature:'',
   meta1Label:'İLETİŞİM',meta1Value:'0551 875 86 56',
   meta2Label:'DERS SÜRESİ',meta2Value:'60 Dakika',
   meta3Label:'YERLEŞKE',meta3Value:'Hasköy, Canik',
   cta:'WhatsApp Hattımız Aktif',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:42
  }
 },
 {
  id:'ozel-yilbasi',label:'Yılbaşı Kutlaması',group:'Özel Gün',
  data:{
   theme:'yilbasi',format:'story',motif:'✦',frameStyle:'classic',textScale:'normal',ctaStyle:'filled',showCrest:true,
   eyebrow:'MUTLU YILLAR · CANİK SANAT AKADEMİ',
   title:'Yeni Yılınız\nKutlu Olsun',
   subtitle:'Müzik, resim, sağlık, huzur ve sanatın ışığıyla dolu; birlikte nice güzel sahnelere ve sergilere ulaşacağımız bir yeni yıl dileriz.',
   signature:'Canik Sanat Akademi Ailesi',
   meta1Label:'',meta1Value:'',
   meta2Label:'YENİ YIL',meta2Value:'Sanatla Nice Yıllara',
   meta3Label:'',meta3Value:'',
   cta:'Mutlu, Sağlıklı ve Sanat Dolu Yıllar',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:44
  }
 },
 {
  id:'ozel-ramazan',label:'Ramazan Bayramı',group:'Özel Gün',
  data:{
   theme:'bayram',format:'story',motif:'✦',frameStyle:'none',textScale:'normal',ctaStyle:'filled',showCrest:true,
   eyebrow:'İYİ BAYRAMLAR',
   title:'Ramazan Bayramınız\nMübarek Olsun',
   subtitle:'Sevdiklerinizle bir arada olacağınız; sağlık, huzur, bereket ve neşe dolu güzel bir bayram geçirmenizi dileriz.',
   signature:'Canik Sanat Akademi Ailesi',
   meta1Label:'',meta1Value:'',
   meta2Label:'BAYRAM DİLEĞİ',meta2Value:'Huzur ve Bereketle',
   meta3Label:'',meta3Value:'',
   cta:'Hayırlı ve Mutlu Bayramlar',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:44
  }
 },
 {
  id:'ozel-kurban',label:'Kurban Bayramı',group:'Özel Gün',
  data:{
   theme:'bayram',format:'story',motif:'✦',frameStyle:'none',textScale:'normal',ctaStyle:'filled',showCrest:true,
   eyebrow:'İYİ BAYRAMLAR',
   title:'Kurban Bayramınız\nMübarek Olsun',
   subtitle:'Paylaşmanın, sevginin ve dayanışmanın çoğaldığı; sağlık ve esenlik dolu nice güzel bayramlar dileriz.',
   signature:'Canik Sanat Akademi Ailesi',
   meta1Label:'',meta1Value:'',
   meta2Label:'BAYRAM DİLEĞİ',meta2Value:'Sağlık ve Esenlikle',
   meta3Label:'',meta3Value:'',
   cta:'Mutlu ve Huzurlu Bayramlar',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:44
  }
 },
 {
  id:'ozel-8mart',label:'8 Mart Kadınlar Günü',group:'Özel Gün',
  data:{
   theme:'kadinlar',format:'story',motif:'✦',frameStyle:'minimal',textScale:'normal',ctaStyle:'filled',showCrest:true,
   eyebrow:'8 MART · DÜNYA KADINLAR GÜNÜ',
   title:'8 Mart Dünya Kadınlar\nGünü Kutlu Olsun',
   subtitle:'Sanata, emeğe, kültüre ve yaşama zarafet, güç ve ilham katan tüm kadınların 8 Mart Dünya Kadınlar Günü kutlu olsun.',
   signature:'Saygı ve Sevgiyle · Canik Sanat Akademi',
   meta1Label:'',meta1Value:'',
   meta2Label:'8 MART',meta2Value:'Sanatla ve Emekle',
   meta3Label:'',meta3Value:'',
   cta:'Tüm Kadınlarımızın Günü Kutlu Olsun',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:44
  }
 },
 {
  id:'ozel-18mart',label:'18 Mart Çanakkale Zaferi',group:'Özel Gün',
  data:{
   theme:'cumhuriyet',format:'story',motif:'✦',frameStyle:'classic',textScale:'normal',ctaStyle:'outline',showCrest:true,
   eyebrow:'18 MART · ÇANAKKALE GEÇİLMEZ',
   title:'18 Mart Çanakkale Zaferi\nve Şehitleri Anma Günü',
   subtitle:'Başta Gazi Mustafa Kemal Atatürk olmak üzere, vatanımız uğruna canlarını feda eden tüm aziz şehitlerimizi saygı, rahmet ve minnetle anıyoruz.',
   signature:'Saygı ve Minnetle · Canik Sanat Akademi',
   meta1Label:'',meta1Value:'',
   meta2Label:'18 MART 1915',meta2Value:'Ruhları Şad Olsun',
   meta3Label:'',meta3Value:'',
   cta:'Saygı, Rahmet ve Minnetle Anıyoruz',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:44
  }
 },
 {
  id:'ozel-23nisan',label:'23 Nisan Çocuk Bayramı',group:'Özel Gün',
  data:{
   theme:'cocuk',format:'story',motif:'♪',frameStyle:'minimal',textScale:'normal',ctaStyle:'filled',showCrest:true,
   eyebrow:'23 NİSAN · EGEMENLİK VE ÇOCUK BAYRAMI',
   title:'23 Nisan Ulusal Egemenlik\nve Çocuk Bayramı Kutlu Olsun',
   subtitle:'Sanatla büyüyen, hayal kuran, çalan, söyleyen ve çizen tüm çocuklarımızın 23 Nisan Bayramı’nı coşkuyla kutluyoruz.',
   signature:'Gazi Mustafa Kemal Atatürk’ün İzinde',
   meta1Label:'',meta1Value:'',
   meta2Label:'23 NİSAN',meta2Value:'Sanatla Büyüyen Nesiller',
   meta3Label:'',meta3Value:'',
   cta:'Tüm Çocuklarımızın Bayramı Kutlu Olsun',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:44
  }
 },
 {
  id:'ozel-1mayis',label:'1 Mayıs Emek ve Dayanışma',group:'Özel Gün',
  data:{
   theme:'emek',format:'story',motif:'❖',frameStyle:'minimal',textScale:'normal',ctaStyle:'filled',showCrest:true,
   eyebrow:'1 MAYIS · EMEK VE DAYANIŞMA GÜNÜ',
   title:'1 Mayıs Emek ve\nDayanışma Günü Kutlu Olsun',
   subtitle:'Alın teriyle, üretimle, zanaatla ve sanatla hayatı güzelleştiren tüm emekçilerin 1 Mayıs Emek ve Dayanışma Günü kutlu olsun.',
   signature:'Emeğe Saygıyla · Canik Sanat Akademi',
   meta1Label:'',meta1Value:'',
   meta2Label:'1 MAYIS',meta2Value:'Üreten Ellere Saygıyla',
   meta3Label:'',meta3Value:'',
   cta:'1 Mayıs Emek ve Dayanışma Günü Kutlu Olsun',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:44
  }
 },
 {
  id:'ozel-19mayis',label:'19 Mayıs Atatürk’ü Anma',group:'Özel Gün',
  data:{
   theme:'cumhuriyet',format:'story',motif:'✦',frameStyle:'classic',textScale:'normal',ctaStyle:'filled',showCrest:true,
   eyebrow:'19 MAYIS · GENÇLİK VE SPOR BAYRAMI',
   title:'19 Mayıs Atatürk’ü Anma,\nGençlik ve Spor Bayramı',
   subtitle:'Samsun’da yakılan bağımsızlık meşalesinin gururuyla; sanatla ve kültürle geleceği aydınlatan gençlerimizin 19 Mayıs Bayramı kutlu olsun!',
   signature:'Samsun’dan Yükselen Işıkla · Canik Sanat Akademi',
   meta1Label:'',meta1Value:'',
   meta2Label:'19 MAYIS 1919',meta2Value:'Samsun’dan Sonsuza',
   meta3Label:'',meta3Value:'',
   cta:'19 Mayıs Bayramımız Kutlu Olsun',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:44
  }
 },
 {
  id:'ozel-15temmuz',label:'15 Temmuz Millî Birlik',group:'Özel Gün',
  data:{
   theme:'cumhuriyet',format:'story',motif:'✦',frameStyle:'classic',textScale:'normal',ctaStyle:'outline',showCrest:true,
   eyebrow:'15 TEMMUZ · DEMOKRASİ VE MİLLÎ BİRLİK',
   title:'15 Temmuz Demokrasi ve\nMillî Birlik Günü',
   subtitle:'Millî irademize ve bağımsızlığımıza sahip çıkan aziz şehitlerimizi rahmetle, kahraman gazilerimizi şükran ve minnetle anıyoruz.',
   signature:'Birlik ve Beraberlikle · Canik Sanat Akademi',
   meta1Label:'',meta1Value:'',
   meta2Label:'15 TEMMUZ',meta2Value:'Rahmet ve Minnetle',
   meta3Label:'',meta3Value:'',
   cta:'Şehitlerimizi Rahmetle Anıyoruz',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:44
  }
 },
 {
  id:'ozel-30agustos',label:'30 Ağustos Zafer Bayramı',group:'Özel Gün',
  data:{
   theme:'cumhuriyet',format:'story',motif:'✦',frameStyle:'classic',textScale:'normal',ctaStyle:'filled',showCrest:true,
   eyebrow:'30 AĞUSTOS · BÜYÜK ZAFER',
   title:'30 Ağustos Zafer\nBayramımız Kutlu Olsun',
   subtitle:'Başkomutan Gazi Mustafa Kemal Atatürk ve İstiklal Mücadelemizin kahramanlarını saygı ve minnetle anıyor, 30 Ağustos Zafer Bayramı’nı gururla kutluyoruz.',
   signature:'Büyük Zaferin Gururuyla · Canik Sanat Akademi',
   meta1Label:'',meta1Value:'',
   meta2Label:'30 AĞUSTOS 1922',meta2Value:'Bağımsızlık ve Onurla',
   meta3Label:'',meta3Value:'',
   cta:'30 Ağustos Zafer Bayramımız Kutlu Olsun',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:44
  }
 },
 {
  id:'ozel-29ekim',label:'29 Ekim Cumhuriyet Bayramı',group:'Özel Gün',
  data:{
   theme:'cumhuriyet',format:'story',motif:'✦',frameStyle:'classic',textScale:'normal',ctaStyle:'filled',showCrest:true,
   eyebrow:'29 EKİM · YAŞASIN CUMHURİYET',
   title:'29 Ekim Cumhuriyet\nBayramımız Kutlu Olsun',
   subtitle:'“Sanatsız kalan bir milletin hayat damarlarından biri kopmuş demektir.” Cumhuriyetimizin ışığında, sanatla nice yüzyıllara!',
   signature:'Gazi Mustafa Kemal Atatürk’ü Saygıyla Anıyoruz',
   meta1Label:'',meta1Value:'',
   meta2Label:'29 EKİM 1923',meta2Value:'Cumhuriyetin Işığında',
   meta3Label:'',meta3Value:'',
   cta:'Cumhuriyet Bayramımız Kutlu Olsun',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:44
  }
 },
 {
  id:'ozel-10kasim',label:'10 Kasım Atatürk’ü Anma',group:'Özel Gün',
  data:{
   theme:'onkasim',format:'story',motif:'✦',frameStyle:'classic',textScale:'normal',ctaStyle:'outline',showCrest:true,
   eyebrow:'10 KASIM · 1881 – 193∞',
   title:'Gazi Mustafa Kemal\nAtatürk’ü Saygıyla Anıyoruz',
   subtitle:'Cumhuriyetimizin kurucusu, Başöğretmenimiz Gazi Mustafa Kemal Atatürk’ü ebediyete irtihalinin yıl dönümünde derin saygı, özlem ve minnetle anıyoruz.',
   signature:'Fikirlerin ve Sanatın Işığıyla · Canik Sanat Akademi',
   meta1Label:'',meta1Value:'',
   meta2Label:'10 KASIM · 09.05',meta2Value:'Saygı, Özlem ve Minnetle',
   meta3Label:'',meta3Value:'',
   cta:'Saygı, Sevgi ve Özlemle Anıyoruz',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:44
  }
 },
 {
  id:'ozel-ogretmenler',label:'24 Kasım Öğretmenler Günü',group:'Özel Gün',
  data:{
   theme:'bordo',format:'story',motif:'♪',frameStyle:'classic',textScale:'normal',ctaStyle:'filled',showCrest:true,
   eyebrow:'24 KASIM · ÖĞRETMENLER GÜNÜ',
   title:'24 Kasım Öğretmenler\nGünü Kutlu Olsun',
   subtitle:'Sabırla, sevgiyle ve sanatın inceliğiyle geleceğimizi şekillendiren tüm kıymetli öğretmenlerimizin günü kutlu olsun.',
   signature:'Başöğretmen Mustafa Kemal Atatürk’ün İzinde',
   meta1Label:'',meta1Value:'',
   meta2Label:'24 KASIM',meta2Value:'Saygı ve Minnetle',
   meta3Label:'',meta3Value:'',
   cta:'Tüm Öğretmenlerimizin Günü Kutlu Olsun',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:44
  }
 }
];

const imgCache=new Map();
let customPhotoDataUrl='';
let safeGuides=false;
let themeFilter='all';
let presetFilter='all';
let formState=loadLastState();

function defaultState(){return {...QUICK_TEMPLATES[3].data}}
function loadLastState(){
 try{
  const raw=localStorage.getItem(LAST_KEY)||localStorage.getItem('canik-csa-social-last-v1');
  if(raw)return {...defaultState(),...JSON.parse(raw)};
 }catch{}
 return defaultState();
}
function saveLastState(){
 try{localStorage.setItem(LAST_KEY,JSON.stringify(formState))}catch{}
}
function loadDrafts(){
 try{
  const curr=JSON.parse(localStorage.getItem(DRAFT_KEY)||'[]');
  if(curr.length)return curr;
  return JSON.parse(localStorage.getItem('canik-csa-social-drafts-v1')||'[]');
 }catch{return []}
}
function saveDrafts(list){
 try{localStorage.setItem(DRAFT_KEY,JSON.stringify(list.slice(0,30)))}catch{}
}

function loadImg(src){
 if(!src)return Promise.resolve(null);
 if(imgCache.has(src))return imgCache.get(src);
 const p=new Promise(resolve=>{
  const img=new Image();
  img.crossOrigin='anonymous';
  img.onload=()=>resolve(img);
  img.onerror=()=>resolve(null);
  img.src=src;
 });
 imgCache.set(src,p);
 return p;
}

let grainPatternCanvas=null;
function getGrainCanvas(){
 if(grainPatternCanvas)return grainPatternCanvas;
 const c=document.createElement('canvas');
 c.width=140;c.height=140;
 const g=c.getContext('2d');
 const id=g.createImageData(140,140);
 let s=1337;
 for(let i=0;i<id.data.length;i+=4){
  s=(s*1664525+1013904223)>>>0;
  const v=(s>>>24)&255;
  id.data[i]=v;id.data[i+1]=v;id.data[i+2]=v;id.data[i+3]=14;
 }
 g.putImageData(id,0,0);
 grainPatternCanvas=c;
 return c;
}

function roundRect(ctx,x,y,w,h,r){
 ctx.beginPath();
 ctx.moveTo(x+r,y);
 ctx.arcTo(x+w,y,x+w,y+h,r);
 ctx.arcTo(x+w,y+h,x,y+h,r);
 ctx.arcTo(x,y+h,x,y,r);
 ctx.arcTo(x,y,x+w,y,r);
 ctx.closePath();
}

function drawCoverImage(ctx,img,x,y,w,h){
 const ir=img.width/img.height,tr=w/h;
 let sx=0,sy=0,sw=img.width,sh=img.height;
 if(ir>tr){sw=img.height*tr;sx=(img.width-sw)/2}
 else{sh=img.width/tr;sy=(img.height-sh)/2}
 ctx.drawImage(img,sx,sy,sw,sh,x,y,w,h);
}

function wrapLines(ctx,text,maxWidth,maxLines){
 const out=[];
 const paragraphs=String(text||'').replace(/\r/g,'').split('\n');
 for(const para of paragraphs){
  const trimmed=para.trim();
  if(!trimmed){if(out.length&&out.length<maxLines)out.push('');continue}
  const words=trimmed.split(/\s+/);
  let line='';
  for(const word of words){
   const test=line?line+' '+word:word;
   if(ctx.measureText(test).width<=maxWidth){
    line=test;
   }else{
    if(line)out.push(line);
    line=word;
    if(out.length>=maxLines)return out.slice(0,maxLines);
   }
  }
  if(line)out.push(line);
  if(out.length>=maxLines)return out.slice(0,maxLines);
 }
 return out.slice(0,maxLines);
}

function drawTrackedText(ctx,text,cx,y,tracking){
 const chars=[...String(text||'')];
 if(!chars.length)return;
 let total=0;
 const widths=chars.map(ch=>{const w=ctx.measureText(ch).width;total+=w;return w});
 total+=tracking*(chars.length-1);
 let x=cx-total/2;
 ctx.textAlign='left';
 for(let i=0;i<chars.length;i++){
  ctx.fillText(chars[i],x,y);
  x+=widths[i]+tracking;
 }
 ctx.textAlign='center';
}

function drawCornerFiligree(ctx,x,y,sx,sy,gold){
 ctx.save();
 ctx.translate(x,y);
 ctx.scale(sx,sy);
 ctx.strokeStyle=gold;
 ctx.lineWidth=2.2;
 ctx.beginPath();
 ctx.moveTo(0,40);ctx.lineTo(0,0);ctx.lineTo(40,0);
 ctx.stroke();
 ctx.fillStyle=gold;
 ctx.beginPath();
 ctx.moveTo(15,15);ctx.lineTo(22,15);ctx.lineTo(15,22);ctx.closePath();
 ctx.fill();
 ctx.beginPath();
 ctx.arc(7,7,2.4,0,Math.PI*2);
 ctx.fill();
 ctx.restore();
}

function activePhotoSrc(){
 if(formState.photoPreset==='custom'&&customPhotoDataUrl)return customPhotoDataUrl;
 if(formState.photoPreset&&formState.photoPreset!=='none'&&formState.photoPreset!=='custom')return formState.photoPreset;
 return '';
}

function formatDimensions(fmt){
 if(fmt==='post')return {W:1080,H:1350,compact:true,isSquare:false,isStory:false,label:'1080 × 1350 px (4:5 Gönderi)'};
 if(fmt==='square')return {W:1080,H:1080,compact:true,isSquare:true,isStory:false,label:'1080 × 1080 px (1:1 Kare)'};
 return {W:1080,H:1920,compact:false,isSquare:false,isStory:true,label:'1080 × 1920 px (9:16 Hikaye HD)'};
}

export async function renderStoryCanvas(canvas,opts={showGuides:false}){
 if(!canvas)return;
 const dim=formatDimensions(formState.format);
 const {W,H,compact,isSquare,isStory}=dim;
 canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d');
 const theme=THEMES[formState.theme]||THEMES.bordo;

 if(document.fonts?.load){
  await Promise.allSettled([
   document.fonts.load('500 84px CanikDisplay'),
   document.fonts.load('italic 500 32px CanikDisplay'),
   document.fonts.load('600 44px CanikDisplay')
  ]);
 }
 const photoSrc=activePhotoSrc();
 const [crestImg,wmImg,baseArtImg,photoImg]=await Promise.all([
  loadImg(theme.crest),
  loadImg(theme.watermark),
  loadImg(theme.baseArt||''),
  loadImg(photoSrc)
 ]);

 // 1. Base Gradient Background
 const bg=ctx.createLinearGradient(0,0,W*.35,H);
 bg.addColorStop(0,theme.bgTop);
 bg.addColorStop(.52,theme.bgMid);
 bg.addColorStop(1,theme.bgBot);
 ctx.fillStyle=bg;
 ctx.fillRect(0,0,W,H);

 // Bespoke Conservatory / Fine-Art Artwork Layer
 if(baseArtImg&&!theme.fullBleed){
  ctx.save();
  ctx.globalAlpha=theme.baseArtAlpha??.90;
  drawCoverImage(ctx,baseArtImg,0,0,W,H);
  ctx.restore();
  if(!theme.lightMode){
   const veil=ctx.createLinearGradient(0,0,0,H);
   veil.addColorStop(0,'rgba(12,6,10,.30)');
   veil.addColorStop(.48,'rgba(12,6,10,.38)');
   veil.addColorStop(.82,'rgba(10,5,8,.34)');
   veil.addColorStop(1,'rgba(8,4,7,.54)');
   ctx.fillStyle=veil;
   ctx.fillRect(0,0,W,H);
  }else if(theme.softCenterScrim){
   const centerGlow=ctx.createRadialGradient(W/2,H*.50,80,W/2,H*.50,W*.56);
   centerGlow.addColorStop(0,theme.softCenterScrim);
   centerGlow.addColorStop(1,'rgba(255,255,255,0)');
   ctx.fillStyle=centerGlow;
   ctx.fillRect(0,0,W,H);
  }
 }

 // Radial conservatory/museum spotlight glow
 const spot=ctx.createRadialGradient(W/2,H*.24,40,W/2,H*.28,W*.78);
 spot.addColorStop(0,theme.glow);
 spot.addColorStop(1,'rgba(0,0,0,0)');
 ctx.fillStyle=spot;
 ctx.fillRect(0,0,W,H);

 // Full-bleed photo mode (Editorial theme)
 const isFullBleed=!!(theme.fullBleed&&photoImg);
 if(isFullBleed){
  ctx.save();
  drawCoverImage(ctx,photoImg,0,0,W,H);
  const darkAmt=Math.max(.18,Math.min(.88,(100-Number(formState.photoOpacity??50))/100));
  const scrim=ctx.createLinearGradient(0,0,0,H);
  scrim.addColorStop(0,`rgba(18,8,12,${(darkAmt*.92).toFixed(2)})`);
  scrim.addColorStop(.32,`rgba(18,8,12,${(darkAmt*.46).toFixed(2)})`);
  scrim.addColorStop(.60,`rgba(18,8,12,${(darkAmt*.74).toFixed(2)})`);
  scrim.addColorStop(1,`rgba(14,6,10,${Math.min(.96,darkAmt*1.12).toFixed(2)})`);
  ctx.fillStyle=scrim;
  ctx.fillRect(0,0,W,H);
  ctx.restore();
 }

 // Faint Watermark Crest
 if(wmImg&&!isFullBleed){
  ctx.save();
  ctx.globalAlpha=theme.lightMode?0.036:0.045;
  const wmSize=isSquare?520:compact?640:760;
  ctx.drawImage(wmImg,W-wmSize*.60,H-wmSize*.66,wmSize,wmSize);
  ctx.restore();
 }

 // Subtle print grain overlay
 ctx.save();
 ctx.globalAlpha=theme.lightMode?0.28:0.48;
 ctx.fillStyle=ctx.createPattern(getGrainCanvas(),'repeat');
 ctx.fillRect(0,0,W,H);
 ctx.restore();

 // Metallic Gold Gradient
 const gold=ctx.createLinearGradient(60,60,W-60,H-60);
 gold.addColorStop(0,theme.gold1);
 gold.addColorStop(.35,theme.gold2);
 gold.addColorStop(.68,theme.gold3);
 gold.addColorStop(1,theme.gold2);

 // 2. Architectural Frame Variants (respecting theme-specific art border inset!)
 const frameStyle=formState.frameStyle||'classic';
 const fi=theme.frameInset||40;
 if(frameStyle!=='none'){
  ctx.save();
  ctx.strokeStyle=gold;
  if(frameStyle==='classic'){
   ctx.globalAlpha=theme.frameAlpha;
   ctx.lineWidth=2.2;
   roundRect(ctx,fi,fi,W-fi*2,H-fi*2,24);
   ctx.stroke();
   const fi2=fi+14;
   ctx.globalAlpha=theme.frameAlpha*.50;
   ctx.lineWidth=1.1;
   roundRect(ctx,fi2,fi2,W-fi2*2,H-fi2*2,16);
   ctx.stroke();
   const fc=fi+30;
   ctx.globalAlpha=theme.frameAlpha+.18;
   drawCornerFiligree(ctx,fc,fc,1,1,gold);
   drawCornerFiligree(ctx,W-fc,fc,-1,1,gold);
   drawCornerFiligree(ctx,fc,H-fc,1,-1,gold);
   drawCornerFiligree(ctx,W-fc,H-fc,-1,-1,gold);
  }else if(frameStyle==='filigree'){
   ctx.globalAlpha=theme.frameAlpha*.72;
   ctx.lineWidth=1.5;
   roundRect(ctx,fi+6,fi+6,W-(fi+6)*2,H-(fi+6)*2,18);
   ctx.stroke();
   const fc=fi+24;
   ctx.globalAlpha=theme.frameAlpha+.22;
   drawCornerFiligree(ctx,fc,fc,1.1,1.1,gold);
   drawCornerFiligree(ctx,W-fc,fc,-1.1,1.1,gold);
   drawCornerFiligree(ctx,fc,H-fc,1.1,-1.1,gold);
   drawCornerFiligree(ctx,W-fc,H-fc,-1.1,-1.1,gold);
  }else if(frameStyle==='minimal'){
   ctx.globalAlpha=theme.frameAlpha*.72;
   ctx.lineWidth=1.6;
   roundRect(ctx,fi+6,fi+6,W-(fi+6)*2,H-(fi+6)*2,16);
   ctx.stroke();
  }
  ctx.restore();
 }

 // Layout coordinates (respecting Instagram Story safe zones!)
 const topStart=isSquare?78:compact?106:182;
 const bottomLimit=isSquare?H-82:compact?H-104:H-168;
 let y=topStart;

 // 3. Top Conservatory Crest & Brand Lockup
 const showCrest=formState.showCrest!==false;
 if(showCrest&&crestImg){
  const crestSize=isSquare?96:compact?114:140;
  ctx.save();
  ctx.beginPath();
  ctx.arc(W/2,y+crestSize/2,crestSize/2+9,0,Math.PI*2);
  ctx.strokeStyle=gold;
  ctx.globalAlpha=.44;
  ctx.lineWidth=1.8;
  ctx.stroke();
  ctx.restore();
  ctx.drawImage(crestImg,W/2-crestSize/2,y,crestSize,crestSize);
  y+=crestSize+(isSquare?26:compact?32:40);
 }else{
  y+=isSquare?16:22;
 }

 ctx.fillStyle=theme.eyebrow;
 ctx.font=`600 ${isSquare?20:22}px "Segoe UI", Arial, sans-serif`;
 drawTrackedText(ctx,'CANİK SANAT AKADEMİ',W/2,y,8.5);
 y+=isSquare?26:30;
 ctx.fillStyle=theme.muted;
 ctx.font=`500 ${isSquare?15:17}px "Segoe UI", Arial, sans-serif`;
 drawTrackedText(ctx,'HASKÖY · CANİK · SAMSUN',W/2,y,5.5);

 // Top subtle ornament divider
 y+=isSquare?24:compact?30:42;
 ctx.save();
 ctx.strokeStyle=gold;
 ctx.globalAlpha=.46;
 ctx.lineWidth=1.4;
 ctx.beginPath();ctx.moveTo(W/2-200,y);ctx.lineTo(W/2-28,y);ctx.stroke();
 ctx.beginPath();ctx.moveTo(W/2+28,y);ctx.lineTo(W/2+200,y);ctx.stroke();
 ctx.fillStyle=theme.eyebrow;
 ctx.font='400 22px CanikDisplay, Georgia, serif';
 ctx.textAlign='center';
 ctx.fillText(theme.cat==='resim'?'❖':'✦',W/2,y+7);
 ctx.restore();

 // 4. Reserve Bottom Block First (handle -> rule -> CTA pill -> 3-col info card)
 const hasFramedPhoto=!!(photoImg&&!isFullBleed);
 const metas=[
  [formState.meta1Label,formState.meta1Value],
  [formState.meta2Label,formState.meta2Value],
  [formState.meta3Label,formState.meta3Value]
 ].filter(([,v])=>String(v||'').trim());
 const ctaText=String(formState.cta||'').trim();
 const handleText=String(formState.handle||'').trim();

 let bottomCursor=bottomLimit;
 const handleY=handleText?bottomCursor:null;
 if(handleText)bottomCursor-=isSquare?34:40;
 const ruleY=bottomCursor;
 bottomCursor-=isSquare?24:compact?30:40;

 const ctaH=isSquare?64:compact?70:82;
 const ctaY=ctaText?bottomCursor-ctaH:null;
 if(ctaText)bottomCursor=ctaY-(isSquare?20:compact?26:36);

 const metaBoxH=isSquare?102:compact?114:134;
 const metaY=metas.length?bottomCursor-metaBoxH:null;
 if(metas.length)bottomCursor=metaY-(isSquare?20:compact?24:32);

 const contentMaxBottom=bottomCursor;

 // Optional framed photo window
 if(hasFramedPhoto){
  y+=isSquare?18:compact?22:32;
  const minTextBudget=isSquare?220:compact?270:350;
  const maxPhotoH=Math.max(150,Math.min(isSquare?190:compact?240:380,contentMaxBottom-y-minTextBudget));
  const pw=W-190,ph=maxPhotoH,px=(W-pw)/2;
  ctx.save();
  ctx.shadowColor='rgba(0,0,0,.34)';
  ctx.shadowBlur=32;
  ctx.shadowOffsetY=12;
  roundRect(ctx,px,y,pw,ph,18);
  ctx.fillStyle='#190c11';
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRect(ctx,px,y,pw,ph,18);
  ctx.clip();
  drawCoverImage(ctx,photoImg,px,y,pw,ph);
  const ov=ctx.createLinearGradient(0,y,0,y+ph);
  ov.addColorStop(0,'rgba(16,7,10,.06)');
  ov.addColorStop(1,'rgba(16,7,10,.22)');
  ctx.fillStyle=ov;
  ctx.fillRect(px,y,pw,ph);
  ctx.restore();

  ctx.save();
  roundRect(ctx,px,y,pw,ph,18);
  ctx.strokeStyle=gold;
  ctx.globalAlpha=.65;
  ctx.lineWidth=2;
  ctx.stroke();
  ctx.restore();
  y+=ph+(isSquare?18:compact?22:30);
 }else{
  y+=isSquare?18:compact?24:32;
 }

 // 5–7. Two-pass Collision-Proof Layout for Eyebrow + Title + Divider + Subtitle + Signature
 const contentTop=y;
 const availH=Math.max(150,contentMaxBottom-contentTop);
 const eyebrowText=String(formState.eyebrow||'').trim().toLocaleUpperCase('tr-TR');
 const rawTitle=String(formState.title||'').trim()||'Canik Sanat Akademi';
 const rawSub=String(formState.subtitle||'').trim();
 const sigText=String(formState.signature||'').trim();
 const motif=formState.motif===undefined?(theme.cat==='resim'?'✦':'♪'):formState.motif;

 const scalePref=formState.textScale==='large'?1.12:formState.textScale==='compact'?0.88:1;
 const baseTitleSize=Math.round((hasFramedPhoto?(isSquare?52:compact?62:74):(isSquare?64:compact?74:92))*scalePref);
 const baseSubSize=Math.round((hasFramedPhoto?(isSquare?24:compact?27:31):(isSquare?27:compact?30:35))*scalePref);

 function measureBlock(scale){
  const pillH=eyebrowText?Math.round((isSquare?40:48)*Math.max(.84,scale)):0;
  const pillGap=eyebrowText?Math.round((isSquare?24:compact?30:42)*scale):0;
  const tSize=Math.round(baseTitleSize*scale);
  const tLH=tSize*1.08;
  ctx.font=`500 ${tSize}px CanikDisplay, Georgia, serif`;
  const tLines=wrapLines(ctx,rawTitle,W-192,6);
  let tBlockH=0;
  for(const ln of tLines)tBlockH+=ln===''?tLH*.45:tLH;

  const hasMotif=motif&&motif!=='none';
  const divGapTop=Math.round((isSquare?10:compact?14:22)*scale);
  const divGapBot=Math.round((isSquare?22:compact?28:40)*scale);

  const sSize=Math.round(baseSubSize*scale);
  const sLH=sSize*1.48;
  ctx.font=`400 ${sSize}px "Segoe UI", Arial, sans-serif`;
  const sLines=rawSub?wrapLines(ctx,rawSub,W-220,12):[];
  let sBlockH=0;
  for(const ln of sLines)sBlockH+=ln===''?sLH*.45:sLH;

  const sigSize=Math.round((isSquare?24:28)*Math.max(.82,scale));
  const sigBlockH=sigText?Math.round(sigSize+22*scale):0;

  const totalH=pillH+pillGap+tBlockH+(hasMotif?divGapTop+divGapBot:Math.round(16*scale))+sBlockH+sigBlockH;
  return {scale,pillH,pillGap,tSize,tLH,tLines,tBlockH,hasMotif,divGapTop,divGapBot,sSize,sLH,sLines,sBlockH,sigSize,sigBlockH,totalH};
 }

 let layout=measureBlock(1);
 for(const sc of [.94,.88,.82,.76,.70,.64,.58,.52]){
  if(layout.totalH<=availH)break;
  layout=measureBlock(sc);
 }
 if(layout.totalH>availH&&layout.sLines.length){
  const fixedH=layout.pillH+layout.pillGap+layout.tBlockH+(layout.hasMotif?layout.divGapTop+layout.divGapBot:16)+layout.sigBlockH;
  const remH=Math.max(layout.sLH,availH-fixedH);
  const maxFit=Math.max(1,Math.floor(remH/layout.sLH));
  if(layout.sLines.length>maxFit){
   layout.sLines=layout.sLines.slice(0,maxFit);
   const last=layout.sLines[maxFit-1];
   layout.sLines[maxFit-1]=last.replace(/[.,;:\s]*$/,'')+'…';
   layout.sBlockH=maxFit*layout.sLH;
   layout.totalH=fixedH+layout.sBlockH;
  }
 }

 const slack=Math.max(0,availH-layout.totalH);
 const bias=isFullBleed?.60:.46;
 let cy=contentTop+slack*bias;

 // Draw Eyebrow Pill
 if(eyebrowText){
  const eFont=Math.round((isSquare?18:21)*Math.max(.84,layout.scale));
  ctx.font=`600 ${eFont}px "Segoe UI", Arial, sans-serif`;
  const track=4.2*Math.max(.84,layout.scale);
  const tw=ctx.measureText(eyebrowText).width+eyebrowText.length*track;
  const pillW=Math.min(W-180,Math.max(260,tw+64));
  const pillH=layout.pillH;
  ctx.save();
  roundRect(ctx,W/2-pillW/2,cy,pillW,pillH,pillH/2);
  ctx.fillStyle=theme.cardBg;
  ctx.fill();
  ctx.strokeStyle=gold;
  ctx.globalAlpha=.58;
  ctx.lineWidth=1.5;
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle=theme.eyebrow;
  drawTrackedText(ctx,eyebrowText,W/2,cy+pillH/2+eFont*.36,track);
  cy+=pillH+layout.pillGap;
 }

 // Draw Hero Serif Headline
 ctx.font=`500 ${layout.tSize}px CanikDisplay, Georgia, serif`;
 ctx.fillStyle=theme.text;
 ctx.textAlign='center';
 cy+=layout.tSize*.82;
 for(const ln of layout.tLines){
  if(ln===''){cy+=layout.tLH*.45;continue}
  ctx.fillText(ln,W/2,cy);
  cy+=layout.tLH;
 }

 // Draw Ornament Divider
 let nextY=cy-layout.tLH*.45;
 if(layout.hasMotif){
  const divY=nextY+layout.divGapTop;
  ctx.save();
  ctx.strokeStyle=gold;
  ctx.globalAlpha=.68;
  ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(W/2-112,divY);ctx.lineTo(W/2-26,divY);ctx.stroke();
  ctx.beginPath();ctx.moveTo(W/2+26,divY);ctx.lineTo(W/2+112,divY);ctx.stroke();
  ctx.fillStyle=theme.eyebrow;
  ctx.font=`500 ${Math.round(26*Math.max(.82,layout.scale))}px CanikDisplay, Georgia, serif`;
  ctx.fillText(motif,W/2,divY+9);
  ctx.restore();
  nextY=divY+layout.divGapBot;
 }else{
  nextY+=Math.round(20*layout.scale);
 }

 // Draw Subtitle / Announcement Body
 if(layout.sLines.length){
  let sy=nextY+layout.sSize*.35;
  ctx.font=`400 ${layout.sSize}px "Segoe UI", Arial, sans-serif`;
  ctx.fillStyle=theme.muted;
  ctx.textAlign='center';
  for(const ln of layout.sLines){
   if(ln===''){sy+=layout.sLH*.45;continue}
   ctx.fillText(ln,W/2,sy);
   sy+=layout.sLH;
  }
  nextY=sy-layout.sLH*.45;
 }

 // Draw Optional Instructor Signature Line
 if(sigText){
  const sigY=nextY+Math.round(28*layout.scale);
  ctx.save();
  ctx.fillStyle=theme.eyebrow;
  ctx.font=`italic 600 ${layout.sigSize}px CanikDisplay, Georgia, serif`;
  ctx.textAlign='center';
  ctx.fillText('— '+sigText+' —',W/2,sigY);
  ctx.restore();
 }

 // 8. Draw Reserved Bottom Block (Info Card, CTA Pill, Rule, Handle)
 if(metas.length&&metaY!==null){
  const boxW=W-176;
  const bx=(W-boxW)/2;
  const by=metaY;
  ctx.save();
  roundRect(ctx,bx,by,boxW,metaBoxH,20);
  ctx.fillStyle=theme.cardBg;
  ctx.fill();
  ctx.strokeStyle=theme.cardBorder;
  ctx.lineWidth=1.6;
  ctx.stroke();
  ctx.restore();

  const colW=boxW/metas.length;
  metas.forEach(([lbl,val],idx)=>{
   const cx=bx+colW*idx+colW/2;
   if(idx>0){
    ctx.save();
    ctx.strokeStyle=theme.cardBorder;
    ctx.lineWidth=1.2;
    ctx.beginPath();ctx.moveTo(bx+colW*idx,by+22);ctx.lineTo(bx+colW*idx,by+metaBoxH-22);ctx.stroke();
    ctx.restore();
   }
   ctx.fillStyle=theme.eyebrow;
   ctx.font=`600 ${isSquare?15:17}px "Segoe UI", Arial, sans-serif`;
   drawTrackedText(ctx,String(lbl||'').toLocaleUpperCase('tr-TR'),cx,by+(isSquare?38:compact?44:50),3.5);
   ctx.fillStyle=theme.text;
   let valFont=isSquare?27:compact?30:34;
   ctx.font=`600 ${valFont}px CanikDisplay, Georgia, serif`;
   while(valFont>20&&ctx.measureText(val).width>colW-26){
    valFont-=2;
    ctx.font=`600 ${valFont}px CanikDisplay, Georgia, serif`;
   }
   ctx.textAlign='center';
   ctx.fillText(String(val),cx,by+(isSquare?78:compact?86:98));
  });
 }

 if(ctaText&&ctaY!==null){
  const pillW=Math.min(W-180,Math.max(520,ctaText.length*20+120));
  const px=W/2-pillW/2;
  const isOutline=formState.ctaStyle==='outline';
  ctx.save();
  if(!isOutline){
   ctx.shadowColor='rgba(0,0,0,.30)';
   ctx.shadowBlur=26;
   ctx.shadowOffsetY=10;
   roundRect(ctx,px,ctaY,pillW,ctaH,ctaH/2);
   const ctaG=ctx.createLinearGradient(px,ctaY,px,ctaY+ctaH);
   ctaG.addColorStop(0,theme.ctaBg1);
   ctaG.addColorStop(1,theme.ctaBg2);
   ctx.fillStyle=ctaG;
   ctx.fill();
  }else{
   roundRect(ctx,px,ctaY,pillW,ctaH,ctaH/2);
   ctx.fillStyle=theme.cardBg;
   ctx.fill();
   ctx.strokeStyle=gold;
   ctx.lineWidth=2.4;
   ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle=isOutline?theme.text:theme.ctaText;
  ctx.font=`600 ${isSquare?26:compact?28:31}px "Segoe UI", Arial, sans-serif`;
  ctx.textAlign='center';
  ctx.fillText(ctaText,W/2,ctaY+ctaH/2+10);
 }

 ctx.save();
 ctx.strokeStyle=gold;
 ctx.globalAlpha=.30;
 ctx.lineWidth=1.2;
 ctx.beginPath();ctx.moveTo(140,ruleY);ctx.lineTo(W-140,ruleY);ctx.stroke();
 ctx.restore();

 if(handleText&&handleY!==null){
  ctx.fillStyle=theme.eyebrow;
  ctx.font=`600 ${isSquare?21:24}px "Segoe UI", Arial, sans-serif`;
  drawTrackedText(ctx,handleText,W/2,handleY,2.5);
 }

 // Optional Instagram Safe Zone Guide Overlay (preview only, NEVER exported)
 if(opts.showGuides&&isStory){
  ctx.save();
  ctx.fillStyle='rgba(255,80,100,.10)';
  ctx.fillRect(0,0,W,168);
  ctx.fillRect(0,H-158,W,158);
  ctx.setLineDash([12,10]);
  ctx.strokeStyle='rgba(255,140,150,.75)';
  ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(0,168);ctx.lineTo(W,168);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,H-158);ctx.lineTo(W,H-158);ctx.stroke();
  ctx.fillStyle='rgba(255,210,215,.9)';
  ctx.font='600 20px "Segoe UI", Arial, sans-serif';
  ctx.textAlign='center';
  ctx.fillText('Instagram üst arayüz alanı (kullanıcı adı / çubuk)',W/2,92);
  ctx.fillText('Instagram alt yanıt alanı (mesaj gönder çubuğu)',W/2,H-72);
  ctx.restore();
 }
}

function buildCaptionText(){
 const theme=THEMES[formState.theme]||THEMES.bordo;
 const fullTxt=((formState.eyebrow||'')+' '+(formState.title||'')+' '+(formState.subtitle||'')).toLocaleLowerCase('tr-TR');
 let tags='#CanikSanatAkademi #SamsunSanat #CanikMüzikKursu #CanikResimKursu';
 if(/çanakkale|18 mart/.test(fullTxt))tags='#18MartÇanakkaleZaferi #ÇanakkaleGeçilmez #CanikSanatAkademi #Samsun';
 else if(/8 mart|kadınlar günü/.test(fullTxt))tags='#8Mart #DünyaKadınlarGünü #8MartDünyaKadınlarGünü #CanikSanatAkademi #Samsun';
 else if(/23 nisan/.test(fullTxt))tags='#23Nisan #23NisanUlusalEgemenlikveÇocukBayramı #CanikSanatAkademi #Samsun';
 else if(/1 mayıs|emek ve dayanışma/.test(fullTxt))tags='#1Mayıs #EmekveDayanışmaGünü #CanikSanatAkademi #Samsun';
 else if(/19 mayıs/.test(fullTxt))tags='#19Mayıs #19MayısAtatürküAnmaGençlikveSporBayramı #Samsun #CanikSanatAkademi';
 else if(/15 temmuz|millî birlik|milli birlik/.test(fullTxt))tags='#15Temmuz #DemokrasiveMillîBirlikGünü #CanikSanatAkademi #Samsun';
 else if(/30 ağustos|zafer bayram/.test(fullTxt))tags='#30Ağustos #ZaferBayramı #30AğustosZaferBayramı #CanikSanatAkademi #Samsun';
 else if(/29 ekim|cumhuriyet/.test(fullTxt))tags='#29Ekim #CumhuriyetBayramı #CanikSanatAkademi #Samsun';
 else if(/10 kasım|1881|09\.05/.test(fullTxt))tags='#10Kasım #MustafaKemalAtatürk #SaygıveÖzlemle #CanikSanatAkademi #Samsun';
 else if(/ramazan bayram/.test(fullTxt))tags='#RamazanBayramı #İyiBayramlar #CanikSanatAkademi #Samsun';
 else if(/kurban bayram/.test(fullTxt))tags='#KurbanBayramı #İyiBayramlar #CanikSanatAkademi #Samsun';
 else if(/yeni yıl|yılbaşı/.test(fullTxt))tags='#MutluYıllar #YeniYıl #CanikSanatAkademi #SamsunSanat';
 else if(/öğretmenler günü|24 kasım/.test(fullTxt))tags='#24Kasım #ÖğretmenlerGünü #CanikSanatAkademi #Samsun';
 else if(theme.cat==='resim'||/resim|desen|karakalem|tuval|sergi|görsel/.test(fullTxt))tags='#CanikSanatAkademi #CanikResimKursu #SamsunResimKursu #GörselSanatlar #ResimAtölyesi #Karakalem #Yağlıboya #AkrilikResim #SamsunSanat';
 else tags='#CanikSanatAkademi #SamsunMüzikKursu #CanikMüzikKursu #SamsunSanat #MüzikEğitimi #PiyanoKursu #KemanKursu #GitarKursu #CanikResimKursu';
 const isGreeting=theme.cat==='ozel'||/bayram|zafer|yılınız|öğretmenler günü|kadınlar günü|dayanışma günü|millî birlik|10 kasım|anıyoruz/.test(fullTxt);
 const lines=[
  formState.eyebrow?'✨ '+formState.eyebrow.toLocaleUpperCase('tr-TR'):'',
  '',
  String(formState.title||'').replace(/\n/g,' '),
  formState.subtitle||'',
  formState.signature?(isGreeting?'— '+formState.signature:'🎨 '+formState.signature):'',
  '',
  ...[
   [formState.meta1Label,formState.meta1Value],
   [formState.meta2Label,formState.meta2Value],
   [formState.meta3Label,formState.meta3Value]
  ].filter(([,v])=>String(v||'').trim()).map(([l,v])=>`• ${l}: ${v}`),
  '',
  ...(isGreeting?[]:['📞 Bilgi ve Kayıt: 0551 875 86 56','💬 WhatsApp: https://wa.me/message/RNFDSIGIQPIOC1']),
  '📍 Canik Sanat Akademi · Hasköy, Canik / Samsun',
  '',
  tags
 ];
 return lines.join('\n').replace(/\n{3,}/g,'\n\n').trim();
}

export function renderSocialStudio(panelState){
 const events=(panelState?.content||[]).filter(c=>c.kind==='event'||c.kind==='gallery');
 const drafts=loadDrafts();
 const dim=formatDimensions(formState.format);
 const visibleThemes=Object.entries(THEMES).filter(([,t])=>themeFilter==='all'||t.cat===themeFilter);

 const themeFilterTabs=[
  ['all','Tümü (14)'],
  ['ozel','Özel Gün & Bayram (7)'],
  ['resim','Resim Kursları (3)'],
  ['muzik','Müzik & Genel (3)'],
  ['foto','Fotoğraflı (1)']
 ].map(([k,lbl])=>`<button type="button" class="lab-filter-pill${themeFilter===k?' on':''}" aria-pressed="${themeFilter===k}" data-lab-filter="${k}">${lbl}</button>`).join('');

 const themeButtons=visibleThemes.map(([key,t])=>
  `<button type="button" class="social-theme-btn${formState.theme===key?' on':''}" aria-pressed="${formState.theme===key}" data-social-theme="${key}"><span class="theme-swatch swatch-${key}" aria-hidden="true"></span><span class="theme-meta"><strong>${e(t.name)} <em class="theme-tag tag-${t.cat}">${e(t.badge)}</em></strong><small>${e(t.desc)}</small></span></button>`
 ).join('');

 const presetTabs=[
  ['all','Tümü'],
  ['Özel Gün','Özel Gün & Bayram'],
  ['Resim','Resim Kursları'],
  ['Müzik','Müzik & Duyuru']
 ].map(([k,lbl])=>`<button type="button" class="lab-filter-pill${presetFilter===k?' on':''}" aria-pressed="${presetFilter===k}" data-preset-filter="${k}">${lbl}</button>`).join('');

 const visiblePresets=QUICK_TEMPLATES.filter(q=>presetFilter==='all'||q.group===presetFilter||(presetFilter==='Müzik'&&q.group==='Fotoğraf'));
 const quickButtons=visiblePresets.map(q=>
  `<button type="button" class="secondary social-preset-btn${q.group==='Resim'?' is-art':q.group==='Özel Gün'?' is-special':''}" data-social-preset="${q.id}">${e(q.label)}</button>`
 ).join('');

 const eventOptions=events.length
  ?`<label class="social-import-row"><span>Mevcut site duyurusundan tek tıkla doldur</span><select id="csa-load-event" name="loadEvent"><option value="">— Duyuru seçin —</option>${events.map(ev=>`<option value="${e(ev.id)}">${e(ev.title)}</option>`).join('')}</select></label>`
  :'';

 const draftHtml=drafts.length
  ?`<div class="social-drafts-list">${drafts.map(d=>`<div class="social-draft-chip"><button type="button" class="social-draft-load" data-social-load-draft="${e(d.id)}"><strong>${e(d.name)}</strong><small>${e(THEMES[d.data?.theme]?.name||'Şablon')} · ${e(d.date||'')}</small></button><button type="button" class="social-draft-del" data-social-del-draft="${e(d.id)}" aria-label="Taslağı sil">×</button></div>`).join('')}</div>`
  :'<p class="social-muted">Henüz kayıtlı şablon yok. Hazırladığınız duyuruyu “Taslak olarak kaydet” ile başka duyurularda tekrar kullanmak üzere saklayabilirsiniz.</p>';

 const sigOptions=INSTRUCTOR_SIGNATURES.map(s=>`<option value="${e(s)}" ${formState.signature===s?'selected':''}>${s?e(s):'İmza yok'}</option>`).join('');

 return `<section class="panel-block csa-social-shell">
  <div class="block-head">
   <div>
    <span class="section-eyebrow">CSA Lab · Kurumsal Görsel &amp; Sosyal Medya Stüdyosu</span>
    <h2>Instagram Hikaye, Gönderi &amp; Atölye Afiş Stüdyosu</h2>
   </div>
   <div class="social-format-toggle" role="group" aria-label="Görsel boyutu">
    <button type="button" class="${formState.format==='story'||!formState.format?'on':''}" aria-pressed="${formState.format==='story'||!formState.format}" data-social-format="story">Hikaye 9:16</button>
    <button type="button" class="${formState.format==='post'?'on':''}" aria-pressed="${formState.format==='post'}" data-social-format="post">Gönderi 4:5</button>
    <button type="button" class="${formState.format==='square'?'on':''}" aria-pressed="${formState.format==='square'}" data-social-format="square">Kare 1:1</button>
   </div>
  </div>

  <div class="social-presets-bar">
   <div class="social-presets-head">
    <span class="social-bar-label">Hazır şablonlar:</span>
    <div class="lab-filter-row is-inline" role="group" aria-label="Şablon kategorisi">${presetTabs}</div>
   </div>
   <div class="social-presets-list">${quickButtons}</div>
  </div>

  <div class="social-workspace">
   <form class="social-editor" aria-label="CSA Lab şablon düzenleyici">
    <fieldset class="social-group">
     <legend>1. Kurumsal Tema Kütüphanesi</legend>
     <div class="lab-filter-row" role="group" aria-label="Tema kategorisi">${themeFilterTabs}</div>
     <div class="social-themes-grid">${themeButtons}</div>
    </fieldset>

    ${eventOptions}

    <fieldset class="social-group">
     <legend>2. Duyuru &amp; Etkinlik Metinleri</legend>
     <label>Üst etiket / kategori<input type="text" name="eyebrow" data-sf="eyebrow" maxlength="52" enterkeyhint="next" value="${e(formState.eyebrow)}"></label>
     <label>Ana başlık (satır kırılımı için Enter kullanın)<textarea rows="2" name="title" data-sf="title" maxlength="140">${e(formState.title)}</textarea></label>
     <label>Duyuru / etkinlik açıklaması<textarea rows="3" name="subtitle" data-sf="subtitle" maxlength="360">${e(formState.subtitle)}</textarea></label>
     <label>Eğitmen / atölye imzası (isteğe bağlı)
      <select name="signature" data-sf="signature">${sigOptions}</select>
     </label>
    </fieldset>

    <fieldset class="social-group">
     <legend>3. Bilgi Şeridi (Yaş · Süre · Tarih · Konum)</legend>
     <div class="social-meta-grid">
      <label>1. Etiket<input type="text" name="meta1Label" data-sf="meta1Label" maxlength="24" value="${e(formState.meta1Label)}"></label>
      <label>1. Değer<input type="text" name="meta1Value" data-sf="meta1Value" maxlength="30" value="${e(formState.meta1Value)}"></label>
      <label>2. Etiket<input type="text" name="meta2Label" data-sf="meta2Label" maxlength="24" value="${e(formState.meta2Label)}"></label>
      <label>2. Değer<input type="text" name="meta2Value" data-sf="meta2Value" maxlength="30" value="${e(formState.meta2Value)}"></label>
      <label>3. Etiket<input type="text" name="meta3Label" data-sf="meta3Label" maxlength="24" value="${e(formState.meta3Label)}"></label>
      <label>3. Değer<input type="text" name="meta3Value" data-sf="meta3Value" maxlength="30" value="${e(formState.meta3Value)}"></label>
     </div>
    </fieldset>

    <fieldset class="social-group">
     <legend>4. Stüdyo İnce Ayarları &amp; Fotoğraf</legend>
     <div class="social-two-col">
      <label>Çerçeve stili
       <select name="frameStyle" data-sf="frameStyle">
        <option value="classic" ${(formState.frameStyle||'classic')==='classic'?'selected':''}>Klasik Çift Altın &amp; Filigran</option>
        <option value="filigree" ${formState.frameStyle==='filigree'?'selected':''}>İnce Köşe Filigranlı</option>
        <option value="minimal" ${formState.frameStyle==='minimal'?'selected':''}>Modern Tek Çizgi</option>
        <option value="none" ${formState.frameStyle==='none'?'selected':''}>Çerçevesiz</option>
       </select>
      </label>
      <label>Süsleme motifi
       <select name="motif" data-sf="motif">
        <option value="♪" ${formState.motif==='♪'?'selected':''}>Müzik Notası (♪)</option>
        <option value="✦" ${formState.motif==='✦'?'selected':''}>Sanat Yıldızı (✦)</option>
        <option value="❖" ${formState.motif==='❖'?'selected':''}>Atölye Motifi (❖)</option>
        <option value="none" ${formState.motif==='none'?'selected':''}>Yalın (Motifsiz)</option>
       </select>
      </label>
      <label>Yazı ölçeği
       <select name="textScale" data-sf="textScale">
        <option value="compact" ${formState.textScale==='compact'?'selected':''}>Kompakt (Uzun metinler)</option>
        <option value="normal" ${(formState.textScale||'normal')==='normal'?'selected':''}>Standart (Önerilen)</option>
        <option value="large" ${formState.textScale==='large'?'selected':''}>Büyük (Kısa vurgu)</option>
       </select>
      </label>
      <label>Alt buton stili
       <select name="ctaStyle" data-sf="ctaStyle">
        <option value="filled" ${(formState.ctaStyle||'filled')==='filled'?'selected':''}>Metalik Dolgulu</option>
        <option value="outline" ${formState.ctaStyle==='outline'?'selected':''}>İnce Altın Çerçeveli</option>
       </select>
      </label>
     </div>
     <div class="social-two-col">
      <label>Alt buton / iletişim metni<input type="text" name="cta" data-sf="cta" maxlength="56" value="${e(formState.cta)}"></label>
      <label>Instagram kullanıcı adı<input type="text" name="handle" data-sf="handle" maxlength="40" autocorrect="off" autocapitalize="none" spellcheck="false" value="${e(formState.handle)}"></label>
     </div>
     <div class="social-two-col">
      <label>Etkinlik fotoğrafı / pencere
       <select name="photoPreset" data-sf="photoPreset">
        <option value="none" ${formState.photoPreset==='none'?'selected':''}>Tema arka planı (Özel sanat fonu)</option>
        <option value="social-bg-tuval.jpg" ${formState.photoPreset==='social-bg-tuval.jpg'?'selected':''}>Resim · Tuval &amp; Yağlıboya</option>
        <option value="social-bg-karakalem.jpg" ${formState.photoPreset==='social-bg-karakalem.jpg'?'selected':''}>Resim · Karakalem &amp; Eskiz</option>
        <option value="social-bg-galeri.jpg" ${formState.photoPreset==='social-bg-galeri.jpg'?'selected':''}>Resim · Galeri Gecesi</option>
        <option value="social-bg-cumhuriyet.jpg" ${formState.photoPreset==='social-bg-cumhuriyet.jpg'?'selected':''}>Özel Gün · Millî Bayram &amp; Zafer</option>
        <option value="social-bg-bayram.jpg" ${formState.photoPreset==='social-bg-bayram.jpg'?'selected':''}>Özel Gün · Bayram &amp; Kandil</option>
        <option value="social-bg-cocuk.jpg" ${formState.photoPreset==='social-bg-cocuk.jpg'?'selected':''}>Özel Gün · 23 Nisan &amp; Şenlik</option>
        <option value="social-bg-yilbasi.jpg" ${formState.photoPreset==='social-bg-yilbasi.jpg'?'selected':''}>Özel Gün · Yeni Yıl Gala</option>
        <option value="social-bg-8mart.jpg" ${formState.photoPreset==='social-bg-8mart.jpg'?'selected':''}>Özel Gün · 8 Mart Mimoza &amp; Mor</option>
        <option value="social-bg-10kasim.jpg" ${formState.photoPreset==='social-bg-10kasim.jpg'?'selected':''}>Özel Gün · 10 Kasım Saygı &amp; Anma</option>
        <option value="social-bg-1mayis.jpg" ${formState.photoPreset==='social-bg-1mayis.jpg'?'selected':''}>Özel Gün · 1 Mayıs Emek &amp; Zanaat</option>
        <option value="social-bg-atolye.jpg" ${formState.photoPreset==='social-bg-atolye.jpg'?'selected':''}>Resim · Suluboya &amp; Altın Varak</option>
        <option value="social-bg-konservatuvar.jpg" ${formState.photoPreset==='social-bg-konservatuvar.jpg'?'selected':''}>Müzik · Konservatuvar Sahne Işığı</option>
        <option value="prova.webp" ${formState.photoPreset==='prova.webp'?'selected':''}>Sahne · Çello &amp; Piyano</option>
        <option value="piano.jpg" ${formState.photoPreset==='piano.jpg'?'selected':''}>Sahne · Klasik Piyano Tuşları</option>
        <option value="custom" ${formState.photoPreset==='custom'?'selected':''}>Özel fotoğraf yükle…</option>
       </select>
      </label>
      <label>Kendi fotoğrafını yükle (PNG / JPG / WebP)
       <input type="file" id="csa-photo-file" name="photoFile" accept="image/*">
      </label>
     </div>
     <label class="tick"><input type="checkbox" id="csa-show-crest" ${formState.showCrest!==false?'checked':''}>Üstte Canik Sanat Akademi armasını göster</label>
     ${formState.theme==='editorial'?`<label>Fotoğraf parlaklığı (${formState.photoOpacity}%)<input type="range" name="photoOpacity" min="15" max="80" data-sf="photoOpacity" value="${e(formState.photoOpacity)}"></label>`:''}
    </fieldset>

    <fieldset class="social-group">
     <legend>5. Kayıtlı CSA Lab Taslakları</legend>
     ${draftHtml}
    </fieldset>
   </form>

   <aside class="social-preview-col">
    <div class="social-phone-frame${formState.format==='post'?' is-post':formState.format==='square'?' is-square':''}">
     <div class="social-phone-notch" aria-hidden="true"></div>
     <canvas id="csa-story-canvas" width="${dim.W}" height="${dim.H}" aria-label="CSA Lab Instagram tasarım önizlemesi"></canvas>
    </div>
    <div class="social-preview-meta">
     <span>Çözünürlük: <strong>${dim.label}</strong></span>
     ${dim.isStory?`<label class="tick social-guide-tick"><input type="checkbox" id="csa-safe-guides" ${safeGuides?'checked':''}>Instagram güvenli alan kılavuzu</label>`:''}
    </div>
    <div class="social-export-actions">
     <button type="button" class="primary" id="csa-download-png">↓ Kayıpsız PNG İndir (HD)</button>
     <div class="social-export-split">
      <button type="button" class="secondary" id="csa-download-jpg">JPEG İndir</button>
      <button type="button" class="secondary" id="csa-copy-img">Görseli Kopyala</button>
     </div>
     <button type="button" class="secondary" id="csa-copy-caption">Instagram Açıklama &amp; Etiketleri Kopyala</button>
     <button type="button" class="secondary" id="csa-save-draft">Taslak Olarak Kaydet</button>
     ${panelState?.u?.role==='admin'?'<button type="button" class="textbtn" id="csa-publish-site">Site duyurularına da ekle</button>':''}
    </div>
   </aside>
  </div>
 </section>`;
}

export function mountSocialStudio(panelState,onRepaint,onReload){
 const canvas=document.getElementById('csa-story-canvas');
 if(!canvas)return;
 const redraw=()=>renderStoryCanvas(canvas,{showGuides:safeGuides});
 redraw();

 const root=document.querySelector('.csa-social-shell');
 if(!root||root.dataset.bound)return;
 root.dataset.bound='1';
 root.addEventListener('submit',ev=>ev.preventDefault());

 root.addEventListener('input',ev=>{
  const key=ev.target.dataset?.sf;
  if(!key)return;
  formState[key]=key==='photoOpacity'?Number(ev.target.value):ev.target.value;
  saveLastState();
  redraw();
 });

 root.addEventListener('change',ev=>{
  if(ev.target.id==='csa-safe-guides'){
   safeGuides=ev.target.checked;
   redraw();
   return;
  }
  if(ev.target.id==='csa-show-crest'){
   formState.showCrest=ev.target.checked;
   saveLastState();
   redraw();
   return;
  }
  if(ev.target.id==='csa-load-event'){
   const id=ev.target.value;if(!id)return;
   const item=(panelState?.content||[]).find(c=>c.id===id);
   if(item){
    formState.eyebrow=item.kind==='gallery'?'SAHNE & SERGİ':'KURS DUYURUSU';
    formState.title=item.title;
    formState.subtitle=item.body||'';
    if(item.media&&/\.(jpg|jpeg|png|webp)(\?|$)/i.test(item.media)){
     if(['prova.webp','piano.jpg','social-bg-tuval.jpg','social-bg-karakalem.jpg','social-bg-galeri.jpg','social-bg-atolye.jpg','social-bg-konservatuvar.jpg'].includes(item.media)){
      formState.photoPreset=item.media;
     }else{
      customPhotoDataUrl=item.media;
      formState.photoPreset='custom';
     }
    }
    saveLastState();
    onRepaint();
    message('Duyuru bilgileri şablona aktarıldı.');
   }
   return;
  }
  if(ev.target.id==='csa-photo-file'){
   const file=ev.target.files?.[0];
   if(!file)return;
   const reader=new FileReader();
   reader.onload=()=>{
    customPhotoDataUrl=String(reader.result||'');
    formState.photoPreset='custom';
    saveLastState();
    onRepaint();
    message('Etkinlik fotoğrafı şablona eklendi.');
   };
   reader.readAsDataURL(file);
   return;
  }
  const key=ev.target.dataset?.sf;
  if(key){
   formState[key]=ev.target.value;
   saveLastState();
   if(key==='photoPreset')onRepaint();else redraw();
  }
 });

 root.addEventListener('click',async ev=>{
  const filterBtn=ev.target.closest('[data-lab-filter]');
  if(filterBtn){
   themeFilter=filterBtn.dataset.labFilter;
   onRepaint();
   return;
  }
  const presetFilterBtn=ev.target.closest('[data-preset-filter]');
  if(presetFilterBtn){
   presetFilter=presetFilterBtn.dataset.presetFilter;
   onRepaint();
   return;
  }
  const themeBtn=ev.target.closest('[data-social-theme]');
  if(themeBtn){
   const nextTheme=themeBtn.dataset.socialTheme;
   formState.theme=nextTheme;
   if(nextTheme==='editorial'&&formState.photoPreset==='none')formState.photoPreset='prova.webp';
   if(THEMES[nextTheme]?.cat==='resim'&&formState.motif==='♪')formState.motif='✦';
   saveLastState();
   onRepaint();
   return;
  }
  const fmtBtn=ev.target.closest('[data-social-format]');
  if(fmtBtn){
   formState.format=fmtBtn.dataset.socialFormat;
   saveLastState();
   onRepaint();
   return;
  }
  const presetBtn=ev.target.closest('[data-social-preset]');
  if(presetBtn){
   const found=QUICK_TEMPLATES.find(q=>q.id===presetBtn.dataset.socialPreset);
   if(found){
    formState={...found.data};
    saveLastState();
    onRepaint();
    message(found.label+' şablonu yüklendi.');
   }
   return;
  }
  const loadDraftBtn=ev.target.closest('[data-social-load-draft]');
  if(loadDraftBtn){
   const found=loadDrafts().find(d=>d.id===loadDraftBtn.dataset.socialLoadDraft);
   if(found?.data){
    formState={...defaultState(),...found.data};
    saveLastState();
    onRepaint();
    message('Taslak yüklendi.');
   }
   return;
  }
  const delDraftBtn=ev.target.closest('[data-social-del-draft]');
  if(delDraftBtn){
   const next=loadDrafts().filter(d=>d.id!==delDraftBtn.dataset.socialDelDraft);
   saveDrafts(next);
   onRepaint();
   message('Taslak silindi.');
   return;
  }
  const exportFile=async(ext,mime,quality)=>{
   await renderStoryCanvas(canvas,{showGuides:false});
   const slug=String(formState.title||'duyuru').toLowerCase().replace(/[^a-z0-9ğüşıöç]+/gi,'-').replace(/^-|-$/g,'').slice(0,36)||'duyuru';
   const suffix=formState.format==='post'?'post-1080x1350':formState.format==='square'?'kare-1080x1080':'hikaye-1080x1920';
   const a=document.createElement('a');
   a.href=canvas.toDataURL(mime,quality);
   a.download=`csa-lab-${slug}-${suffix}.${ext}`;
   a.click();
   if(safeGuides)await redraw();
   message(`${ext.toUpperCase()} görseli indirildi.`);
  };
  if(ev.target.closest('#csa-download-png')){await exportFile('png','image/png');return}
  if(ev.target.closest('#csa-download-jpg')){await exportFile('jpg','image/jpeg',.94);return}
  if(ev.target.closest('#csa-copy-img')){
   try{
    await renderStoryCanvas(canvas,{showGuides:false});
    const blob=await new Promise(ok=>canvas.toBlob(ok,'image/png'));
    await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);
    if(safeGuides)await redraw();
    message('Görsel panoya kopyalandı — doğrudan yapıştırabilirsiniz.');
   }catch{
    message('Tarayıcınız görsel kopyalamayı desteklemiyor; PNG İndir kullanabilirsiniz.');
   }
   return;
  }
  if(ev.target.closest('#csa-copy-caption')){
   try{
    await navigator.clipboard.writeText(buildCaptionText());
    message('Instagram açıklama ve etiketleri panoya kopyalandı.');
   }catch{
    message('Kopyalama başarısız oldu.');
   }
   return;
  }
  if(ev.target.closest('#csa-save-draft')){
   const titleLine=String(formState.title||'').split('\n')[0].trim()||'Duyuru Taslağı';
   const drafts=loadDrafts();
   drafts.unshift({
    id:'dr-'+Date.now().toString(36),
    name:titleLine.slice(0,44),
    date:new Date().toLocaleDateString('tr-TR',{day:'2-digit',month:'short'}),
    data:{...formState,photoPreset:formState.photoPreset==='custom'?'none':formState.photoPreset}
   });
   saveDrafts(drafts);
   onRepaint();
   message('Taslak CSA Lab kütüphanesine kaydedildi.');
   return;
  }
  if(ev.target.closest('#csa-publish-site')){
   const btn=ev.target.closest('#csa-publish-site');
   const title=String(formState.title||'').replace(/\n+/g,' ').trim();
   if(!title){message('Önce bir başlık girin.');return}
   btn.disabled=true;
   try{
    await api('action/content',{kind:'event',title,body:String(formState.subtitle||'').trim(),media:''});
    await onReload();
    message('Duyuru web sitesindeki Duyuru ve Etkinlikler bölümüne eklendi.');
   }catch(err){
    message(err.message);
   }finally{
    btn.disabled=false;
   }
  }
 });
}
