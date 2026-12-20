import {readFile,writeFile,copyFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {publicSections,programInfo} from '../src/showcase.js';

const root=fileURLToPath(new URL('../',import.meta.url));
const [snapshot,destination]=process.argv.slice(2);
if(!snapshot||!destination)throw Error('Kullanım: node scripts/export-pages.mjs <public-snapshot.json> <output-directory>');
const out=path.resolve(destination);
if(out===path.resolve(root))throw Error('Ayrı bir yayın klasörü seçin.');
await mkdir(out,{recursive:true});
const assets=['academy.js','recital.js','style.css','academy.css','panel.css','piyano-loop.mp4','piyano-kapak.webp','prova.webp','piano.jpg','grain.webp','logo-crest.webp','logo-light.webp','logo-dark.webp','favicon.png','cormorant.ttf','cormorant-license.txt','vivaldi-1.mp3','vivaldi-2.mp3'];
for(const file of assets)await copyFile(path.join(root,file),path.join(out,file));
const data=JSON.parse(await readFile(snapshot,'utf8'));
const facts=Object.fromEntries(data.programs.map(p=>[p.name,programInfo(data,p.name).replace(/<button[^>]*data-trial[^>]*>[\s\S]*?<\/button>/,'')]));
const contact=data.settings.wa?'Deneme dersi için akademiye WhatsApp üzerinden ulaşabilirsiniz.':'Çevrim içi deneme dersi başvuruları henüz açılmadı.';
const showcase=publicSections({...data,content:data.content.map(c=>c.kind==='faq'&&c.title==='Deneme dersine nasıl başvurabilirim?'?{...c,body:contact}:c)})
.replace(/<button[^>]*data-trial[^>]*>[\s\S]*?<\/button>/g,'')
.replace('Eğitmen ve branş eşleşmesi hakkında deneme dersi başvurusuyla bilgi alabilirsiniz.','Eğitmen profilleri yakında yayımlanacak.');
const index=(await readFile(path.join(root,'index.html'),'utf8')).replace('href="#defter"><span aria-hidden="true">♬</span> Akademi Defteri','href="#branslar"><span aria-hidden="true">♬</span> Programlar')
.replace('href="#defter">Akademi Defteri','href="#branslar">Programlar')
.replace('<div id="page"></div>','<div id="page"></div>'+showcase)
.replace('<script type="module" src="src/main.js"></script>','<script src="vitrin.js"></script>');
await writeFile(path.join(out,'index.html'),index);
await writeFile(path.join(out,'vitrin.js'),`const $=id=>document.getElementById(id);
const programFacts=${JSON.stringify(facts)};
$('page').innerHTML=academyHome();
function refreshBranch(){
 const panel=$('branch-detail');const extra=document.createElement('div');extra.className='branch-extras';extra.innerHTML=programFacts[activeBranch]||'';panel.append(extra);
}
showBranch(activeBranch);refreshBranch();mountRecital();
document.addEventListener('click',event=>{if(event.target.closest('[data-branch]'))refreshBranch()});
function route(){
 const id=['branslar','resim','egitim','egitmenler','duyurular','iletisim'].includes(location.hash.slice(1))?location.hash.slice(1):'genel';
 drawNavigation(id);if(id==='genel')window.scrollTo(0,0);else requestAnimationFrame(()=>$(id)?.scrollIntoView());
}
window.addEventListener('hashchange',route);route();`);
await writeFile(path.join(out,'.nojekyll'),'');

