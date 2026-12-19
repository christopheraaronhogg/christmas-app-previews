'use strict';
const chapters=JSON.parse($('pce').textContent);
if(location.protocol==='http:'||location.protocol==='https:'){
  fetch('scripture-pce.json').then(r=>r.json()).then(data=>{
    if(JSON.stringify(data)===JSON.stringify(chapters))chapters.splice(0,8,...data);
  }).catch(()=>{}); // The original bytes in index.html are always available offline.
}
for(const chapter of chapters){
  const img=new Image();img.src='art/'+chapter.id+'.jpg';art.push(img);
}
const key='birth-of-christ.v3';
let memory={};
try{memory=JSON.parse(localStorage.getItem(key))||{}}catch{}
const records=chapters.map((_,i)=>memory.records?.[i]||{score:0,stars:0,complete:false});
let sound=memory.sound!==false;
function saveBook(){
  try{localStorage.setItem(key,JSON.stringify({records,sound}))}catch{}
}
function unlocked(){
  const first=records.findIndex(r=>!r.complete);
  return first===-1?7:first;
}
let audioContext;
function enableAudio(){
  if(!sound||!window.AudioContext)return;
  audioContext??=new AudioContext();
  if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
}
function tone(f,duration,volume=.055,delay=0){
  if(!audioContext||!sound)return;
  const c=audioContext,t=c.currentTime+delay;
  for(const [multiple,level] of [[1,1],[2,.18],[3,.045]]){
    const oscillator=c.createOscillator(),gain=c.createGain();
    oscillator.frequency.value=f*multiple;
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(volume*level,t+.014);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    oscillator.connect(gain).connect(c.destination);oscillator.start(t);oscillator.stop(t+duration+.02);
  }
}
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
function soundIcon(){
  $('sound').innerHTML=icon(sound?'volume':'mute');
  $('sound').ariaPressed=String(sound);$('sound').title='Sound effects '+(sound?'on':'off');
}
soundIcon();
$('sound').onclick=()=>{sound=!sound;soundIcon();saveBook();enableAudio();tone(659,.25)};
let current=-1,voice,heard=false,blocked=false,failed=false,shown=-1,weights=[],pointerId=null;
const sheet=$('sheet');
function show(title,body,required=false){
  pointerId=null;
  $('heading').textContent=title;$('page').innerHTML=body;
  $('close').hidden=required;
  if(!sheet.open)sheet.showModal();
  sheet.scrollTop=0;
}
sheet.oncancel=e=>{if($('close').hidden)e.preventDefault()};
$('close').onclick=()=>sheet.close();
function textVerse(v){
  return '<span class="verse">'+v.t+'</span>';
}
function chapterList(){
  let html='';
  chapters.forEach((c,i)=>{
    const r=records[i],locked=i>unlocked();
    if(i===0||i===6)html+='<h3>'+c.part+'</h3><div class="chapters">';
    html+='<button class="chapter" data-index="'+i+'" style="--art:url(art/'+c.id+'.jpg)" '+(locked?'disabled':'')+'>'+
      (i+1)+' · '+titles[i]+(locked?'<span>'+icon('lock')+'</span>':
      '<span class="stars">'+'★'.repeat(r.stars)+'☆'.repeat(3-r.stars)+'</span><span>'+(r.score?'Best '+r.score:'Play')+'</span>')+'</button>';
    if(i===5||i===7)html+='</div>';
  });
  show('Chapters',html+'<button id="home">Storybook cover</button>');
  for(const b of sheet.querySelectorAll('.chapter'))b.onclick=()=>enter(Number(b.dataset.index));
  $('home').onclick=home;
}
document.querySelectorAll('.contents').forEach(b=>b.onclick=chapterList);
function reader(){
  const chapter=chapters[current];
  show(chapter.ref,'<h3>'+questions[current]+'</h3><article>'+chapter.verses.map((v,i)=>'<p class="'+(i===shown?'active':'')+'"><b>'+v.ref+'</b> '+textVerse(v)+'</p>').join('')+'</article>');
  sheet.querySelector('.active')?.scrollIntoView({block:'nearest'});
}
$('read').onclick=$('banner').onclick=reader;
$('score').onclick=()=>{
  show('Earn three stars','<p>'+goals[current]+'</p><p>★ Finish the game<br>★★ Get at least half perfect<br>★★★ Get 80% perfect and a streak of 4</p><p>Perfect moves earn 50 extra points. Each hit in a streak adds 10 more, up to 100.</p><p>Perfect moves '+game.precise+' / '+game.total+' · Best streak '+game.bestCombo+'</p><b>High score '+records[current].score+'</b>');
};
function prologue(){
  const later=chapters[6];
  show(later.part,'<small style="color:#7a4023">Part II</small><h3>The chief priests and scribes</h3><p>The prophet’s answer</p>'+
    later.verses.slice(4,6).map(v=>'<p>'+textVerse(v)+' <b>'+v.ref+'</b></p>').join('')+
    '<button class="jewel" id="follow">Follow the star '+icon('next')+'</button>',true);
  $('follow').onclick=()=>startChapter(6);
}
function dream(onward){
  const v=chapters[7].verses[1];
  show('A dream','<p>'+textVerse(v)+'</p><b>'+v.ref+'</b><br><button class="jewel" id="road">Find the way home '+icon('next')+'</button>',true);
  $('road').onclick=()=>{sheet.close();onward()};
}
function home(){
  stopVoice();current=-1;game=null;sheet.close();
  $('story').hidden=true;$('cover').hidden=false;
  $('start').querySelector('span').textContent=records[7].complete?'Play Again':unlocked()?'Continue':'Begin Story';
  resize();
}
$('start').onclick=()=>enter(records[7].complete?0:unlocked());
function enter(i){
  if(!Number.isInteger(i)||i<0||i>unlocked())return;
  enableAudio();
  if(i===6){voice?.pause();prologue()}else startChapter(i);
}
function stopVoice(){
  const old=voice;voice=null;
  if(old){old.pause();old.removeAttribute('src');old.load()}
}
function startChapter(i){
  if(i>unlocked())return;
  pointerId=null;
  sheet.close();stopVoice();current=i;heard=false;blocked=false;failed=false;shown=-1;
  $('cover').hidden=true;$('story').hidden=false;
  const c=chapters[i];
  $('chapter').textContent='Chapter '+(i+1)+' · '+(i>=6?'Later · ':'')+c.ref.split(':')[0];
  $('name').textContent=titles[i];
  // Estimate page turns by word count. The media clock alone controls completion.
  let words=0;
  weights=c.verses.map(v=>words+=v.t.split(/\s+/).length);
  weights=weights.map(n=>n/words);
  newGame(i);resize();
  const audio=voice=new Audio(c.audioFile);
  audio.preload='auto';
  // Some lock screens can seek even when no scrubber is shown in the book.
  // Follow only the continuous portion heard from the beginning.
  function playedThrough(){
    const ranges=audio.played;
    let end=0;
    for(let j=0;j<ranges.length&&ranges.start(j)<=end+.1;j++){
      end=max(end,ranges.end(j));
    }
    return end;
  }
  audio.addEventListener('seeking',()=>{
    if(audio!==voice||heard)return;
    const end=playedThrough();
    if(audio.currentTime>end+.1)audio.currentTime=end;
  });
  for(const event of ['loadedmetadata','timeupdate','playing','pause','waiting','ended','error']){
    audio.addEventListener(event,e=>{
      if(voice!==audio)return;
      if(event==='ended'&&audio.ended&&e.isTrusted){
        const end=playedThrough();
        if(end+.25<audio.duration){
          audio.currentTime=end;
          blocked=true;
        }else{
          heard=true;complete();
        }
      }
      if(event==='playing')blocked=failed=false;
      if(event==='error')failed=true;
      displayVoice();
    });
  }
  displayVoice();playVoice();
}
function playVoice(){
  const audio=voice;
  if(failed){audio.load();failed=false}
  audio.play().catch(()=>{
    if(audio===voice&&!audio.error){blocked=true;displayVoice()}
  });
}
$('listen').onclick=()=>{
  enableAudio();
  if(voice.paused||voice.ended||failed)playVoice();else voice.pause();
};
function displayVoice(){
  const audio=voice;
  const seconds=Number.isFinite(audio.duration)?audio.duration:0;
  const fraction=seconds?clamp(audio.currentTime/seconds,0,1):0;
  const label=failed?'Retry audio':blocked?'Tap to listen':audio.ended?'Replay':audio.paused?(audio.currentTime?'Resume':'Listen'):'Pause';
  const b=$('listen');
  if(b.dataset.label!==label){
    b.dataset.label=label;
    b.innerHTML=icon(label==='Pause'?'pause':label==='Replay'?'again':'play')+'<span>'+label+'</span>';
  }
  $('track').firstChild.style.width=fraction*100+'%';
  $('left').textContent=seconds?Math.ceil(max(0,seconds-audio.currentTime))+'s':'…';
  const list=chapters[current].verses;
  const i=weights.findIndex(n=>n>fraction);
  const page=i<0?list.length-1:i;
  if(page!==shown){
    shown=page;
    $('banner').innerHTML=textVerse(list[shown])+' <span class="ref">'+list[shown].ref+' · KJV PCE</span>';
    for(const [k,p] of sheet.querySelectorAll('article p').entries())p.classList.toggle('active',k===shown);
    fitBanner();
  }
}
function fitBanner(){
  const b=$('banner');
  b.style.fontSize='';b.style.height='';
  if(!b.offsetHeight)return;
  const height=b.offsetHeight;
  b.style.height=height+'px';
  let size=parseFloat(getComputedStyle(b).fontSize);
  while(b.scrollHeight>height+1&&size>13)b.style.fontSize=--size+'px';
}
function finishGame(){
  const r=records[current],rating=stars(game);
  r.stars=max(r.stars,rating);r.score=max(r.score,game.score);
  saveBook();
  $('task').hidden=true;$('reward').hidden=false;
  $('result').textContent='Best '+r.score;
  $('goal').textContent=questions[current];
  complete();
}
function complete(){
  if(!game.done)return;
  const next=$('continue');
  next.disabled=!heard;
  next.innerHTML=!heard?icon('lock')+'Finish listening':(current===7?'Finish':'Next chapter')+icon('next');
  if(heard){records[current].complete=true;saveBook()}
}
$('continue').onclick=()=>{
  if(!heard||!game.done)return;
  if(current<7)enter(current+1);
  else{
    const total=records.reduce((s,r)=>s+r.stars,0);
    show('The Birth of Christ','<h3>All eight chapters complete</h3><p>★ '+total+' / 24</p><p>Luke 2 · Matthew 2<br>King James Bible · Pure Cambridge Edition</p><button id="library" class="jewel">Chapters</button>');
    $('library').onclick=chapterList;
  }
};
$('retry').onclick=()=>{newGame(current);resize()};
function point(e){
  const x=(e.clientX-view.x)*840/view.w,y=(e.clientY-view.y)*440/view.h;
  tilt=clamp(x/420-1,-1,1);
  return [x,y];
}
canvas.onpointerdown=e=>{
  if(!game||game.done||sheet.open||pointerId!==null)return;
  const [x,y]=point(e);
  if(x<0||y<0||x>840||y>440)return;
  enableAudio();
  pointerId=e.pointerId;canvas.setPointerCapture(pointerId);
  game.input(x,y,true,false);
};
canvas.onpointermove=e=>{
  const [x,y]=point(e);
  if(pointerId===e.pointerId&&!game.done)game.input(x,y,false,false);
};
canvas.onpointerup=e=>{
  if(e.pointerId===pointerId){
    pointerId=null;
    if(!game.done&&game.index===7)game.input(...point(e),false,true);
  }
};
canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(pointerId===e.pointerId)pointerId=null};
new ResizeObserver(()=>{resize()}).observe($('stage'));
window.addEventListener('resize',()=>{resize();fitBanner()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)voice?.pause()});
home();
let lastFrame=0;
function frame(time){
  const dt=clamp((time-lastFrame)/1000,0,.06);lastFrame=time;
  if(current===-1)paint(0,time/1000);
  else if(!sheet.open)drawGame(dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
