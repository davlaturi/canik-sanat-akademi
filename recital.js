const movements=[
  "vivaldi-1.mp3",
  "vivaldi-2.mp3",
  "https://upload.wikimedia.org/wikipedia/commons/d/d9/Vivaldi_-_Four_Seasons_1_Spring_mvt_3_Allegro_-_John_Harrison_violin.oga",
  "https://upload.wikimedia.org/wikipedia/commons/a/a5/Vivaldi_-_Four_Seasons_2_Summer_mvt_1_Allegro_non_molto_-_John_Harrison_violin.oga",
  "https://upload.wikimedia.org/wikipedia/commons/5/55/Vivaldi_-_Four_Seasons_2_Summer_mvt_2_Adagio_-_John_Harrison_violin.oga",
  "https://upload.wikimedia.org/wikipedia/commons/f/fa/Vivaldi_-_Four_Seasons_2_Summer_mvt_3_Presto_-_John_Harrison_violin.oga",
  "https://upload.wikimedia.org/wikipedia/commons/0/0f/Vivaldi_-_Four_Seasons_3_Autumn_mvt_1_Allegro_-_John_Harrison_violin.oga",
  "https://upload.wikimedia.org/wikipedia/commons/8/8b/Vivaldi_-_Four_Seasons_3_Autumn_mvt_2_Adagio_molto_-_John_Harrison_violin.oga",
  "https://upload.wikimedia.org/wikipedia/commons/c/cf/Vivaldi_-_Four_Seasons_3_Autumn_mvt_3_Allegro_-_John_Harrison_violin.oga",
  "https://upload.wikimedia.org/wikipedia/commons/2/2a/Vivaldi_-_Four_Seasons_4_Winter_mvt_1_Allegro_non_molto_-_John_Harrison_violin.oga",
  "https://upload.wikimedia.org/wikipedia/commons/b/b1/11_-_Vivaldi_Winter_mvt_2_Largo_-_John_Harrison_violin.ogg",
  "https://upload.wikimedia.org/wikipedia/commons/2/21/12_-_Vivaldi_Winter_mvt_3_Allegro_-_John_Harrison_violin.ogg"
];
let currentMovement=0;
const recitalAudio=new Audio(movements[0]);
recitalAudio.addEventListener("ended",()=>{currentMovement=(currentMovement+1)%movements.length;recitalAudio.src=movements[currentMovement];playScore()});
recitalAudio.preload='none';
recitalAudio.volume=.34;
const motionSetting=matchMedia('(prefers-reduced-motion: reduce)');
let filmEnabled=!motionSetting.matches,filmPosition=0;
let soundEnabled=true,needsGesture=false;
try{soundEnabled=localStorage.getItem('canik-recital-sound')!=='off'}catch{}
function film(){return document.querySelector('.recital-film')}
function rememberFilmPosition(){const v=film();if(v && v.readyState>=1)filmPosition=v.currentTime}
function stopRecital(){recitalAudio.pause();needsGesture=false}
const controlsArt={
  sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
  silent:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6 M22 9l-6 6',
  pause:'M8 5v14 M16 5v14',play:'M7 4l13 8-13 8z'
};
function controlLabel(id,icon,text){
  const control=document.getElementById(id);if(!control)return;
  control.setAttribute('aria-label',text);
  control.title=text;
  control.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+controlsArt[icon]+'"/></svg>';
}
function refreshControls(){
  controlLabel('score-sound',recitalAudio.paused?'silent':'sound',recitalAudio.paused?'Dört Mevsim’i dinle':'Sesi kapat');
  const v=film();controlLabel('score-motion',v?.paused?'play':'pause',v?.paused?'Videoyu oynat':'Videoyu duraklat');
}
async function playScore(){
  if(!film()||!soundEnabled||document.hidden)return;
  try{await recitalAudio.play();needsGesture=false}catch(e){needsGesture=e.name==='NotAllowedError'}
  refreshControls();
}
async function playFilm(v){
  if(!v.hasAttribute('src')){v.src='piyano-loop.mp4';v.addEventListener('loadedmetadata',()=>{if(filmPosition>0&&v.duration>0)v.currentTime=filmPosition%v.duration},{once:true})}
  try{await v.play()}catch{}refreshControls();
}
function mountRecital(){
  const v=film();v.muted=true;
  for(const event of ['playing','pause','error'])v.addEventListener(event,refreshControls);
  if(filmEnabled&&!document.hidden)playFilm(v);
  if(soundEnabled&&!needsGesture)playScore();
  refreshControls();
}
for(const event of ['playing','pause','error'])recitalAudio.addEventListener(event,refreshControls);
document.addEventListener('click',e=>{
  if(!film())return;
  if(e.target.closest('#score-sound')){
    soundEnabled=recitalAudio.paused;
    try{localStorage.setItem('canik-recital-sound',soundEnabled?'on':'off')}catch{}
    if(soundEnabled){if(recitalAudio.error)recitalAudio.load();playScore()}else{needsGesture=false;recitalAudio.pause()}
  }else if(e.target.closest('#score-motion')){
    const v=film();filmEnabled=v.paused;
    if(filmEnabled)playFilm(v);else v.pause();
  }else if(needsGesture&&soundEnabled&&!e.target.closest('[href="#defter"]'))playScore();
});
document.addEventListener('visibilitychange',()=>{
  const v=film();if(!v)return;
  if(document.hidden){v.pause();recitalAudio.pause()}
  else{if(filmEnabled)playFilm(v);if(soundEnabled&&!needsGesture)playScore()}
});
motionSetting.addEventListener('change',e=>{filmEnabled=!e.matches;const v=film();if(v){if(filmEnabled)playFilm(v);else v.pause()}});

