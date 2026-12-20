import {api,e,message} from './ui.js';

const DRAFT_KEY='canik-csa-social-drafts-v1';
const LAST_KEY='canik-csa-social-last-v1';

const THEMES={
 bordo:{
  name:'Bordo Konservatuvar',
  desc:'İmza kadife bordo, piyano & keman fonu',
  bgTop:'#2b101b',bgMid:'#1d0b12',bgBot:'#12060b',
  baseArt:'social-bg-konservatuvar.jpg',baseArtAlpha:.86,
  glow:'rgba(164,68,100,.24)',
  gold1:'#c9a063',gold2:'#f5e2ba',gold3:'#a87d43',
  frameAlpha:.52,
  text:'#fffaf2',muted:'rgba(247,235,218,.88)',eyebrow:'#f0d9ae',
  cardBg:'rgba(24,10,16,.58)',cardBorder:'rgba(236,216,180,.34)',
  ctaBg1:'#f2d6a4',ctaBg2:'#d8b172',ctaText:'#221016',
  watermark:'logo-light.webp',crest:'logo-crest.webp',lightMode:false
 },
 porselen:{
  name:'Porselen & Altın',
  desc:'Suluboya, altın varak & resim atölyesi',
  bgTop:'#fdfbf7',bgMid:'#f6f0e5',bgBot:'#ece3d3',
  baseArt:'social-bg-atolye.jpg',baseArtAlpha:.94,
  glow:'rgba(218,184,126,.14)',
  gold1:'#9a7346',gold2:'#cca66d',gold3:'#865f34',
  frameAlpha:.50,
  text:'#2a131c',muted:'#533f44',eyebrow:'#825a2e',
  cardBg:'rgba(255,253,249,.78)',cardBorder:'rgba(154,115,70,.36)',
  ctaBg1:'#4e2133',ctaBg2:'#2d111c',ctaText:'#fff8ec',
  watermark:'logo-dark.webp',crest:'logo-crest.webp',lightMode:true
 },
 sahne:{
  name:'Gece Sahnesi',
  desc:'Dinleti, konser & özel davetler',
  bgTop:'#171319',bgMid:'#0e0b0f',bgBot:'#080608',
  glow:'rgba(230,196,140,.20)',
  gold1:'#b88c4f',gold2:'#f7e4bc',gold3:'#9e743b',
  frameAlpha:.52,
  text:'#fffbf4',muted:'rgba(240,232,222,.80)',eyebrow:'#ecd5a6',
  cardBg:'rgba(236,216,180,.07)',cardBorder:'rgba(236,216,180,.28)',
  ctaBg1:'#ecd2a0',ctaBg2:'#cfa565',ctaText:'#180d11',
  watermark:'logo-light.webp',crest:'logo-crest.webp',lightMode:false
 },
 editorial:{
  name:'Fotoğraflı Vitrin',
  desc:'Tam ekran etkinlik fotoğrafı & sinematik vurgu',
  bgTop:'#1d0e14',bgMid:'#160a0f',bgBot:'#10060a',
  glow:'rgba(230,196,140,.24)',
  gold1:'#cfa669',gold2:'#f8e6c2',gold3:'#a87d43',
  frameAlpha:.55,
  text:'#fffaf2',muted:'rgba(250,242,231,.90)',eyebrow:'#f2dbb0',
  cardBg:'rgba(20,10,14,.56)',cardBorder:'rgba(236,216,180,.38)',
  ctaBg1:'#f3d8a7',ctaBg2:'#d8b06f',ctaText:'#221016',
  watermark:'logo-light.webp',crest:'logo-crest.webp',lightMode:false,fullBleed:true
 }
};

const QUICK_TEMPLATES=[
 {
  id:'kayit',label:'Yeni Dönem Kayıt',
  data:{
   theme:'bordo',format:'story',
   eyebrow:'YENİ DÖNEM KAYITLARI',
   title:'Müzik ve Resim\nKurslarımız Başlıyor',
   subtitle:'Piyano, keman, gitar, bağlama, ney, kanun, ud, şan ve resim atölyelerinde bireysel ve grup eğitimleri.',
   meta1Label:'YAŞ GRUBU',meta1Value:'+6 Yaş',
   meta2Label:'DERS SÜRESİ',meta2Value:'60 Dakika',
   meta3Label:'KONUM',meta3Value:'Hasköy, Canik',
   cta:'Bilgi & Kayıt · 0551 875 86 56',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:42
  }
 },
 {
  id:'dinleti',label:'Dinleti / Konser',
  data:{
   theme:'sahne',format:'story',
   eyebrow:'SAHNE & DİNLETİ DAVETİ',
   title:'Öğrenci Dinletisi\nve Müzik Akşamı',
   subtitle:'Öğrencilerimizin dönem boyunca özenle hazırladığı seçkin eserleri birlikte dinlemeye tüm velilerimiz davetlidir.',
   meta1Label:'TARİH',meta1Value:'Cumartesi',
   meta2Label:'SAAT',meta2Value:'18.00',
   meta3Label:'YER',meta3Value:'Canik Sanat Akademi',
   cta:'Rezervasyon · 0551 875 86 56',
   handle:'@caniksanatakademi',
   photoPreset:'prova.webp',photoOpacity:48
  }
 },
 {
  id:'resim',label:'Resim Atölyesi',
  data:{
   theme:'porselen',format:'story',
   eyebrow:'GÖRSEL SANATLAR',
   title:'Resim Kursları\nve Atölye Günleri',
   subtitle:'Temel çizim, karakalem desen, suluboya ve akrilik teknikleriyle her öğrencinin kendi çizgisini keşfettiği atölye ortamı.',
   meta1Label:'YAŞ GRUBU',meta1Value:'+6 Yaş',
   meta2Label:'DERS SÜRESİ',meta2Value:'60 Dakika',
   meta3Label:'EĞİTİM',meta3Value:'Birebir & Grup',
   cta:'WhatsApp & Bilgi · 0551 875 86 56',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:40
  }
 },
 {
  id:'etkinlik',label:'Etkinlik Fotoğrafı',
  data:{
   theme:'editorial',format:'story',
   eyebrow:'ATÖLYE & ETKİNLİK',
   title:'Sanatla Dolu\nBir Hafta Sonu',
   subtitle:'Canik Sanat Akademi’de müzik provaları ve resim atölyelerinden güzel kareler. Yeni gruplarımıza kayıtlar devam ediyor.',
   meta1Label:'BRANŞLAR',meta1Value:'11 Müzik + Resim',
   meta2Label:'DERS SÜRESİ',meta2Value:'+6 Yaş · 60 Dk',
   meta3Label:'ADRES',meta3Value:'Hasköy, Canik',
   cta:'İletişim · 0551 875 86 56',
   handle:'@caniksanatakademi',
   photoPreset:'prova.webp',photoOpacity:56
  }
 },
 {
  id:'duyuru',label:'Genel Duyuru',
  data:{
   theme:'bordo',format:'story',
   eyebrow:'KURUM DUYURUSU',
   title:'Haftalık Ders\nProgramı Bilgilendirmesi',
   subtitle:'Velilerimizin ve öğrencilerimizin bilgisine: Güncel ders saatleri ve telafi planlamaları için akademimizle iletişime geçebilirsiniz.',
   meta1Label:'İLETİŞİM',meta1Value:'0551 875 86 56',
   meta2Label:'DERS SÜRESİ',meta2Value:'60 Dakika',
   meta3Label:'YERLEŞKE',meta3Value:'Hasköy, Canik',
   cta:'WhatsApp Hattımız Aktif',
   handle:'@caniksanatakademi',
   photoPreset:'none',photoOpacity:42
  }
 }
];

const imgCache=new Map();
let customPhotoDataUrl='';
let safeGuides=false;
let formState=loadLastState();

function defaultState(){return {...QUICK_TEMPLATES[0].data}}
function loadLastState(){
 try{
  const raw=localStorage.getItem(LAST_KEY);
  if(raw)return {...defaultState(),...JSON.parse(raw)};
 }catch{}
 return defaultState();
}
function saveLastState(){
 try{localStorage.setItem(LAST_KEY,JSON.stringify(formState))}catch{}
}
function loadDrafts(){
 try{return JSON.parse(localStorage.getItem(DRAFT_KEY)||'[]')}catch{return []}
}
function saveDrafts(list){
 try{localStorage.setItem(DRAFT_KEY,JSON.stringify(list.slice(0,24)))}catch{}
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
 ctx.moveTo(0,38);ctx.lineTo(0,0);ctx.lineTo(38,0);
 ctx.stroke();
 ctx.fillStyle=gold;
 ctx.beginPath();
 ctx.moveTo(14,14);ctx.lineTo(20,14);ctx.lineTo(14,20);ctx.closePath();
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

export async function renderStoryCanvas(canvas,opts={showGuides:false}){
 if(!canvas)return;
 const isPost=formState.format==='post';
 const W=1080,H=isPost?1350:1920;
 canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d');
 const theme=THEMES[formState.theme]||THEMES.bordo;

 if(document.fonts?.load){
  await Promise.allSettled([
   document.fonts.load('500 84px CanikDisplay'),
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

 // Bespoke Conservatory / Atelier Artwork Layer
 if(baseArtImg&&!theme.fullBleed){
  ctx.save();
  ctx.globalAlpha=theme.baseArtAlpha??.88;
  drawCoverImage(ctx,baseArtImg,0,0,W,H);
  ctx.restore();
  if(!theme.lightMode){
   const veil=ctx.createLinearGradient(0,0,0,H);
   veil.addColorStop(0,'rgba(22,9,14,.32)');
   veil.addColorStop(.45,'rgba(22,9,14,.42)');
   veil.addColorStop(.82,'rgba(16,6,10,.36)');
   veil.addColorStop(1,'rgba(14,5,9,.56)');
   ctx.fillStyle=veil;
   ctx.fillRect(0,0,W,H);
  }
 }

 // Radial conservatory spotlight glow
 const spot=ctx.createRadialGradient(W/2,H*.26,40,W/2,H*.28,W*.78);
 spot.addColorStop(0,theme.glow);
 spot.addColorStop(1,'rgba(0,0,0,0)');
 ctx.fillStyle=spot;
 ctx.fillRect(0,0,W,H);

 // Subtle lower aura
 const spot2=ctx.createRadialGradient(W*.82,H*.82,20,W*.82,H*.82,W*.65);
 spot2.addColorStop(0,theme.lightMode?'rgba(154,115,70,.10)':'rgba(230,196,140,.08)');
 spot2.addColorStop(1,'rgba(0,0,0,0)');
 ctx.fillStyle=spot2;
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
  ctx.globalAlpha=theme.lightMode?0.045:0.05;
  const wmSize=isPost?660:780;
  ctx.drawImage(wmImg,W-wmSize*.62,H-wmSize*.68,wmSize,wmSize);
  ctx.restore();
 }

 // Subtle print grain overlay
 ctx.save();
 ctx.globalAlpha=theme.lightMode?0.35:0.55;
 ctx.fillStyle=ctx.createPattern(getGrainCanvas(),'repeat');
 ctx.fillRect(0,0,W,H);
 ctx.restore();

 // Metallic Gold Gradient
 const gold=ctx.createLinearGradient(60,60,W-60,H-60);
 gold.addColorStop(0,theme.gold1);
 gold.addColorStop(.35,theme.gold2);
 gold.addColorStop(.68,theme.gold3);
 gold.addColorStop(1,theme.gold2);

 // 2. Double Architectural Luxury Frame
 ctx.save();
 ctx.strokeStyle=gold;
 ctx.globalAlpha=theme.frameAlpha;
 ctx.lineWidth=2.4;
 roundRect(ctx,40,40,W-80,H-80,26);
 ctx.stroke();
 ctx.globalAlpha=theme.frameAlpha*.52;
 ctx.lineWidth=1.2;
 roundRect(ctx,56,56,W-112,H-112,18);
 ctx.stroke();
 ctx.globalAlpha=theme.frameAlpha+.18;
 drawCornerFiligree(ctx,74,74,1,1,gold);
 drawCornerFiligree(ctx,W-74,74,-1,1,gold);
 drawCornerFiligree(ctx,74,H-74,1,-1,gold);
 drawCornerFiligree(ctx,W-74,H-74,-1,-1,gold);
 ctx.restore();

 // Layout coordinates (respecting Instagram Story safe zones!)
 const topStart=isPost?112:182;
 const bottomLimit=isPost?H-110:H-168;
 let y=topStart;

 // 3. Top Conservatory Crest & Brand Lockup
 const crestSize=isPost?118:144;
 if(crestImg){
  ctx.save();
  ctx.beginPath();
  ctx.arc(W/2,y+crestSize/2,crestSize/2+10,0,Math.PI*2);
  ctx.strokeStyle=gold;
  ctx.globalAlpha=.42;
  ctx.lineWidth=1.8;
  ctx.stroke();
  ctx.restore();
  ctx.drawImage(crestImg,W/2-crestSize/2,y,crestSize,crestSize);
 }
 y+=crestSize+(isPost?34:42);

 ctx.fillStyle=theme.eyebrow;
 ctx.font='600 22px "Segoe UI", Arial, sans-serif';
 drawTrackedText(ctx,'CANİK SANAT AKADEMİ',W/2,y,8.5);
 y+=30;
 ctx.fillStyle=theme.muted;
 ctx.font='500 17px "Segoe UI", Arial, sans-serif';
 drawTrackedText(ctx,'HASKÖY · CANİK · SAMSUN',W/2,y,5.5);

 // Top subtle staff divider
 y+=isPost?34:46;
 ctx.save();
 ctx.strokeStyle=gold;
 ctx.globalAlpha=.45;
 ctx.lineWidth=1.4;
 ctx.beginPath();ctx.moveTo(W/2-210,y);ctx.lineTo(W/2-28,y);ctx.stroke();
 ctx.beginPath();ctx.moveTo(W/2+28,y);ctx.lineTo(W/2+210,y);ctx.stroke();
 ctx.fillStyle=theme.eyebrow;
 ctx.font='400 24px CanikDisplay, Georgia, serif';
 ctx.textAlign='center';
 ctx.fillText('✦',W/2,y+8);
 ctx.restore();

 // 4. Optional Framed Photo Window (non-fullBleed themes)
 const hasFramedPhoto=!!(photoImg&&!isFullBleed);
 const metas=[
  [formState.meta1Label,formState.meta1Value],
  [formState.meta2Label,formState.meta2Value],
  [formState.meta3Label,formState.meta3Value]
 ].filter(([,v])=>String(v||'').trim());
 const ctaText=String(formState.cta||'').trim();
 const handleText=String(formState.handle||'').trim();

 // First reserve the bottom block (handle -> rule -> CTA pill -> 3-col info card)
 // so middle content can NEVER overlap the info box or CTA pill.
 let bottomCursor=bottomLimit;
 const handleY=handleText?bottomCursor:null;
 if(handleText)bottomCursor-=42;
 const ruleY=bottomCursor;
 bottomCursor-=isPost?32:42;

 const ctaH=isPost?72:82;
 const ctaY=ctaText?bottomCursor-ctaH:null;
 if(ctaText)bottomCursor=ctaY-(isPost?28:38);

 const metaBoxH=isPost?118:136;
 const metaY=metas.length?bottomCursor-metaBoxH:null;
 if(metas.length)bottomCursor=metaY-(isPost?26:34);

 const contentMaxBottom=bottomCursor;

 // Draw optional framed photo, dynamically sizing height if needed so text always fits
 if(hasFramedPhoto){
  y+=isPost?26:34;
  const maxPhotoH=Math.max(180,Math.min(isPost?250:380,contentMaxBottom-y-(isPost?290:360)));
  const pw=W-190,ph=maxPhotoH,px=(W-pw)/2;
  ctx.save();
  ctx.shadowColor='rgba(0,0,0,.38)';
  ctx.shadowBlur=34;
  ctx.shadowOffsetY=14;
  roundRect(ctx,px,y,pw,ph,20);
  ctx.fillStyle='#190c11';
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRect(ctx,px,y,pw,ph,20);
  ctx.clip();
  drawCoverImage(ctx,photoImg,px,y,pw,ph);
  const ov=ctx.createLinearGradient(0,y,0,y+ph);
  ov.addColorStop(0,'rgba(16,7,10,.08)');
  ov.addColorStop(1,'rgba(16,7,10,.26)');
  ctx.fillStyle=ov;
  ctx.fillRect(px,y,pw,ph);
  ctx.restore();

  ctx.save();
  roundRect(ctx,px,y,pw,ph,20);
  ctx.strokeStyle=gold;
  ctx.globalAlpha=.62;
  ctx.lineWidth=2;
  ctx.stroke();
  ctx.restore();
  y+=ph+(isPost?24:32);
 }else{
  y+=isPost?26:34;
 }

 // 5–7. Two-pass auto-fitting layout for Eyebrow + Title + Divider + Subtitle
 const contentTop=y;
 const availH=Math.max(160,contentMaxBottom-contentTop);
 const eyebrowText=String(formState.eyebrow||'').trim().toLocaleUpperCase('tr-TR');
 const rawTitle=String(formState.title||'').trim()||'Canik Sanat Akademi';
 const rawSub=String(formState.subtitle||'').trim();

 const baseTitleSize=hasFramedPhoto?(isPost?64:76):(isPost?76:92);
 const baseSubSize=hasFramedPhoto?(isPost?28:32):(isPost?31:35);

 function measureBlock(scale){
  const pillH=eyebrowText?Math.round(48*Math.max(.84,scale)):0;
  const pillGap=eyebrowText?Math.round((isPost?34:44)*scale):0;
  const tSize=Math.round(baseTitleSize*scale);
  const tLH=tSize*1.08;
  ctx.font=`500 ${tSize}px CanikDisplay, Georgia, serif`;
  const tLines=wrapLines(ctx,rawTitle,W-190,6);
  let tBlockH=0;
  for(const ln of tLines)tBlockH+=ln===''?tLH*.45:tLH;

  const divGapTop=Math.round((isPost?14:22)*scale);
  const divGapBot=Math.round((isPost?30:42)*scale);

  const sSize=Math.round(baseSubSize*scale);
  const sLH=sSize*1.48;
  ctx.font=`400 ${sSize}px "Segoe UI", Arial, sans-serif`;
  const sLines=rawSub?wrapLines(ctx,rawSub,W-216,12):[];
  let sBlockH=0;
  for(const ln of sLines)sBlockH+=ln===''?sLH*.45:sLH;

  const totalH=pillH+pillGap+tBlockH+divGapTop+divGapBot+sBlockH;
  return {scale,pillH,pillGap,tSize,tLH,tLines,tBlockH,divGapTop,divGapBot,sSize,sLH,sLines,sBlockH,totalH};
 }

 let layout=measureBlock(1);
 for(const sc of [.94,.88,.82,.76,.70,.64,.58]){
  if(layout.totalH<=availH)break;
  layout=measureBlock(sc);
 }
 // Final safeguard: if text is still taller than availH even at min scale, trim excess subtitle lines with ellipsis
 if(layout.totalH>availH&&layout.sLines.length){
  const fixedH=layout.pillH+layout.pillGap+layout.tBlockH+layout.divGapTop+layout.divGapBot;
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
 // Editorial full-bleed biases slightly lower when there is room, and rises smoothly as text grows
 const bias=isFullBleed?.60:.46;
 let cy=contentTop+slack*bias;

 // Draw Eyebrow Pill
 if(eyebrowText){
  const eFont=Math.round(21*Math.max(.85,layout.scale));
  ctx.font=`600 ${eFont}px "Segoe UI", Arial, sans-serif`;
  const track=4.2*Math.max(.85,layout.scale);
  const tw=ctx.measureText(eyebrowText).width+eyebrowText.length*track;
  const pillW=Math.min(W-180,Math.max(270,tw+64));
  const pillH=layout.pillH;
  ctx.save();
  roundRect(ctx,W/2-pillW/2,cy,pillW,pillH,pillH/2);
  ctx.fillStyle=theme.cardBg;
  ctx.fill();
  ctx.strokeStyle=gold;
  ctx.globalAlpha=.55;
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

 // Draw Gold Musical Divider
 const divY=cy-layout.tLH*.45+layout.divGapTop;
 ctx.save();
 ctx.strokeStyle=gold;
 ctx.globalAlpha=.68;
 ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(W/2-110,divY);ctx.lineTo(W/2-24,divY);ctx.stroke();
 ctx.beginPath();ctx.moveTo(W/2+24,divY);ctx.lineTo(W/2+110,divY);ctx.stroke();
 ctx.fillStyle=theme.eyebrow;
 ctx.font=`500 ${Math.round(26*Math.max(.82,layout.scale))}px CanikDisplay, Georgia, serif`;
 ctx.fillText('♪',W/2,divY+9);
 ctx.restore();

 // Draw Subtitle / Announcement Body
 if(layout.sLines.length){
  let sy=divY+layout.divGapBot+layout.sSize*.35;
  ctx.font=`400 ${layout.sSize}px "Segoe UI", Arial, sans-serif`;
  ctx.fillStyle=theme.muted;
  ctx.textAlign='center';
  for(const ln of layout.sLines){
   if(ln===''){sy+=layout.sLH*.45;continue}
   ctx.fillText(ln,W/2,sy);
   sy+=layout.sLH;
  }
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
    ctx.beginPath();ctx.moveTo(bx+colW*idx,by+24);ctx.lineTo(bx+colW*idx,by+metaBoxH-24);ctx.stroke();
    ctx.restore();
   }
   ctx.fillStyle=theme.eyebrow;
   ctx.font='600 17px "Segoe UI", Arial, sans-serif';
   drawTrackedText(ctx,String(lbl||'').toLocaleUpperCase('tr-TR'),cx,by+(isPost?44:50),3.5);
   ctx.fillStyle=theme.text;
   let valFont=isPost?30:34;
   ctx.font=`600 ${valFont}px CanikDisplay, Georgia, serif`;
   while(valFont>22&&ctx.measureText(val).width>colW-26){
    valFont-=2;
    ctx.font=`600 ${valFont}px CanikDisplay, Georgia, serif`;
   }
   ctx.textAlign='center';
   ctx.fillText(String(val),cx,by+(isPost?88:100));
  });
 }

 if(ctaText&&ctaY!==null){
  const pillW=Math.min(W-180,Math.max(540,ctaText.length*20+120));
  const px=W/2-pillW/2;
  ctx.save();
  ctx.shadowColor='rgba(0,0,0,.32)';
  ctx.shadowBlur=26;
  ctx.shadowOffsetY=10;
  roundRect(ctx,px,ctaY,pillW,ctaH,ctaH/2);
  const ctaG=ctx.createLinearGradient(px,ctaY,px,ctaY+ctaH);
  ctaG.addColorStop(0,theme.ctaBg1);
  ctaG.addColorStop(1,theme.ctaBg2);
  ctx.fillStyle=ctaG;
  ctx.fill();
  ctx.restore();

  ctx.fillStyle=theme.ctaText;
  ctx.font=`600 ${isPost?28:31}px "Segoe UI", Arial, sans-serif`;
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
  ctx.font='600 24px "Segoe UI", Arial, sans-serif';
  drawTrackedText(ctx,handleText,W/2,handleY,2.5);
 }

 // Optional Instagram Safe Zone Guide Overlay (preview only, NEVER exported)
 if(opts.showGuides&&!isPost){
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
 const lines=[
  formState.eyebrow?'✨ '+formState.eyebrow.toLocaleUpperCase('tr-TR'):'',
  '',
  String(formState.title||'').replace(/\n/g,' '),
  formState.subtitle||'',
  '',
  ...[
   [formState.meta1Label,formState.meta1Value],
   [formState.meta2Label,formState.meta2Value],
   [formState.meta3Label,formState.meta3Value]
  ].filter(([,v])=>String(v||'').trim()).map(([l,v])=>`• ${l}: ${v}`),
  '',
  '📞 Bilgi ve Kayıt: 0551 875 86 56',
  '💬 WhatsApp: https://wa.me/message/RNFDSIGIQPIOC1',
  '📍 Canik Sanat Akademi C.S.A., Hasköy, 55080 Canik / Samsun',
  '',
  '#CanikSanatAkademi #SamsunSanat #CanikMüzikKursu #SamsunMüzikKursu #CanikResimKursu #SamsunResimKursu #MüzikEğitimi #GörselSanatlar'
 ];
 return lines.join('\n').replace(/\n{3,}/g,'\n\n').trim();
}

export function renderSocialStudio(panelState){
 const events=(panelState?.content||[]).filter(c=>c.kind==='event'||c.kind==='gallery');
 const drafts=loadDrafts();
 const themeButtons=Object.entries(THEMES).map(([key,t])=>
  `<button type="button" class="social-theme-btn${formState.theme===key?' on':''}" aria-pressed="${formState.theme===key}" data-social-theme="${key}"><span class="theme-swatch swatch-${key}" aria-hidden="true"></span><span><strong>${e(t.name)}</strong><small>${e(t.desc)}</small></span></button>`
 ).join('');

 const quickButtons=QUICK_TEMPLATES.map(q=>
  `<button type="button" class="secondary social-preset-btn" data-social-preset="${q.id}">${e(q.label)}</button>`
 ).join('');

 const eventOptions=events.length
  ?`<label class="social-import-row"><span>Mevcut site duyurusundan doldur</span><select id="csa-load-event"><option value="">— Duyuru seçin —</option>${events.map(ev=>`<option value="${e(ev.id)}">${e(ev.title)}</option>`).join('')}</select></label>`
  :'';

 const draftHtml=drafts.length
  ?`<div class="social-drafts-list">${drafts.map(d=>`<div class="social-draft-chip"><button type="button" class="social-draft-load" data-social-load-draft="${e(d.id)}"><strong>${e(d.name)}</strong><small>${e(THEMES[d.data?.theme]?.name||'Şablon')} · ${e(d.date||'')}</small></button><button type="button" class="social-draft-del" data-social-del-draft="${e(d.id)}" aria-label="Taslağı sil">×</button></div>`).join('')}</div>`
  :'<p class="social-muted">Henüz kayıtlı şablon yok. Hazırladığınız duyuruyu “Taslak olarak kaydet” ile daha sonra tekrar kullanmak üzere saklayabilirsiniz.</p>';

 return `<section class="panel-block csa-social-shell">
  <div class="block-head">
   <div>
    <span class="section-eyebrow">CSA Sosyal · Instagram Tasarım Stüdyosu</span>
    <h2>Kurumsal Instagram Hikaye &amp; Duyuru Şablonu</h2>
   </div>
   <div class="social-format-toggle" role="group" aria-label="Görsel boyutu">
    <button type="button" class="${formState.format!=='post'?'on':''}" aria-pressed="${formState.format!=='post'}" data-social-format="story">Hikaye (9:16)</button>
    <button type="button" class="${formState.format==='post'?'on':''}" aria-pressed="${formState.format==='post'}" data-social-format="post">Gönderi (4:5)</button>
   </div>
  </div>

  <div class="social-presets-bar">
   <span class="social-bar-label">Hızlı şablonlar:</span>
   ${quickButtons}
  </div>

  <div class="social-workspace">
   <form class="social-editor" aria-label="Instagram şablon düzenleyici">
    <fieldset class="social-group">
     <legend>1. Kurumsal Tema</legend>
     <div class="social-themes-grid">${themeButtons}</div>
    </fieldset>

    ${eventOptions}

    <fieldset class="social-group">
     <legend>2. Duyuru Metinleri</legend>
     <label>Üst etiket / kategori<input type="text" name="eyebrow" data-sf="eyebrow" maxlength="48" enterkeyhint="next" value="${e(formState.eyebrow)}"></label>
     <label>Ana başlık (satır kırılımı için Enter kullanın)<textarea rows="2" name="title" data-sf="title" maxlength="120">${e(formState.title)}</textarea></label>
     <label>Duyuru / etkinlik açıklaması<textarea rows="3" name="subtitle" data-sf="subtitle" maxlength="320">${e(formState.subtitle)}</textarea></label>
    </fieldset>

    <fieldset class="social-group">
     <legend>3. Bilgi Şeridi (Tarih · Saat · Konum)</legend>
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
     <legend>4. Alt Çağrı &amp; Fotoğraf</legend>
     <div class="social-two-col">
      <label>Alt buton / iletişim metni<input type="text" name="cta" data-sf="cta" maxlength="56" value="${e(formState.cta)}"></label>
      <label>Instagram kullanıcı adı<input type="text" name="handle" data-sf="handle" maxlength="40" autocorrect="off" autocapitalize="none" spellcheck="false" value="${e(formState.handle)}"></label>
     </div>
     <div class="social-two-col">
      <label>Etkinlik görseli
       <select name="photoPreset" data-sf="photoPreset">
        <option value="none" ${formState.photoPreset==='none'?'selected':''}>Tema arka planı (Özel tasarım)</option>
        <option value="social-bg-konservatuvar.jpg" ${formState.photoPreset==='social-bg-konservatuvar.jpg'?'selected':''}>Konservatuvar Sahne Işığı</option>
        <option value="social-bg-atolye.jpg" ${formState.photoPreset==='social-bg-atolye.jpg'?'selected':''}>Suluboya &amp; Altın Varak Atölye</option>
        <option value="prova.webp" ${formState.photoPreset==='prova.webp'?'selected':''}>Konservatuvar Sahnesi (Çello &amp; Piyano)</option>
        <option value="piano.jpg" ${formState.photoPreset==='piano.jpg'?'selected':''}>Klasik Piyano Tuşları</option>
        <option value="custom" ${formState.photoPreset==='custom'?'selected':''}>Özel fotoğraf yükle…</option>
       </select>
      </label>
      <label>Fotoğraf yükle (PNG / JPG / WebP)
       <input type="file" id="csa-photo-file" name="photoFile" accept="image/*">
      </label>
     </div>
     ${formState.theme==='editorial'?`<label>Fotoğraf parlaklığı (${formState.photoOpacity}%)<input type="range" name="photoOpacity" min="15" max="80" data-sf="photoOpacity" value="${e(formState.photoOpacity)}"></label>`:''}
    </fieldset>

    <fieldset class="social-group">
     <legend>5. Kayıtlı Duyuru Taslakları</legend>
     ${draftHtml}
    </fieldset>
   </form>

   <aside class="social-preview-col">
    <div class="social-phone-frame${formState.format==='post'?' is-post':''}">
     <div class="social-phone-notch" aria-hidden="true"></div>
     <canvas id="csa-story-canvas" width="1080" height="${formState.format==='post'?1350:1920}" aria-label="Instagram hikaye önizlemesi"></canvas>
    </div>
    <div class="social-preview-meta">
     <span>Çözünürlük: <strong>${formState.format==='post'?'1080 × 1350 px (4:5)':'1080 × 1920 px (9:16 HD)'}</strong></span>
     ${formState.format!=='post'?`<label class="tick social-guide-tick"><input type="checkbox" id="csa-safe-guides" ${safeGuides?'checked':''}>Instagram güvenli alan kılavuzu</label>`:''}
    </div>
    <div class="social-export-actions">
     <button type="button" class="primary" id="csa-download-png">↓ Yüksek Kalite PNG İndir</button>
     <button type="button" class="secondary" id="csa-copy-caption">Instagram Açıklamasını Kopyala</button>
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
  if(ev.target.id==='csa-load-event'){
   const id=ev.target.value;if(!id)return;
   const item=(panelState?.content||[]).find(c=>c.id===id);
   if(item){
    formState.eyebrow=item.kind==='gallery'?'SAHNE & SERGİ':'KURS DUYURUSU';
    formState.title=item.title;
    formState.subtitle=item.body||'';
    if(item.media&&/\.(jpg|jpeg|png|webp)(\?|$)/i.test(item.media)){
     if(['prova.webp','piano.jpg'].includes(item.media)){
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
  const themeBtn=ev.target.closest('[data-social-theme]');
  if(themeBtn){
   formState.theme=themeBtn.dataset.socialTheme;
   if(formState.theme==='editorial'&&formState.photoPreset==='none')formState.photoPreset='prova.webp';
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
  if(ev.target.closest('#csa-download-png')){
   await renderStoryCanvas(canvas,{showGuides:false});
   const slug=String(formState.title||'duyuru').toLowerCase().replace(/[^a-z0-9ğüşıöç]+/gi,'-').replace(/^-|-$/g,'').slice(0,36)||'duyuru';
   const suffix=formState.format==='post'?'post-1080x1350':'hikaye-1080x1920';
   const a=document.createElement('a');
   a.href=canvas.toDataURL('image/png');
   a.download=`csa-sosyal-${slug}-${suffix}.png`;
   a.click();
   if(safeGuides)await redraw();
   message('Yüksek çözünürlüklü PNG indirildi.');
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
   message('Taslak kaydedildi.');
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
