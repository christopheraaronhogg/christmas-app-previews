'use strict';
const $ = id => document.getElementById(id);
const canvas = $('world'), ctx = canvas.getContext('2d');
const TAU = Math.PI * 2;
const {sin,cos,abs,min,max,round,random,hypot} = Math;
const clamp = (n,a,b) => max(a,min(b,n));
const mix = (a,b,t) => a+(b-a)*t;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const art = [], crops = [
  [54,61,832,431],[65,58,829,432],[55,45,846,454],[63,56,834,434],
  [47,42,864,462],[57,57,843,431],[69,65,822,421],[161,88,639,370]
];
// Coordinates on the original paintings, before the mat is trimmed away.
const layers = [
 'M54 61H318L365 119 270 185 185 270 205 321 290 337 300 266 325 232 335 199 360 195 374 244 400 239 414 210 436 219 456 306 452 355 546 364 580 439 647 417 774 394 810 330 886 300V492H54Z',
 'M65 140L342 168 365 215 420 224 438 378 558 381 602 239 894 120V490H65Z',
 'M55 302L437 370 472 315 500 309 534 259 566 302 560 350 619 343 652 303 707 330 722 372 901 307V499H55Z',
 'M63 267L225 308 282 291 337 337 370 307 422 360 563 390 610 297 649 321 681 251 751 323 897 280V490H63Z',
 'M47 371L190 388 235 312 266 369 308 329 351 370 522 408 598 355 620 323 664 355 702 305 737 378 911 315V504H47Z',
 'M57 57H900V488H57Z M510 152L515 246 573 254 641 287 700 273 779 289 819 190 737 106 650 90Z',
 'M69 173L195 188 291 277 447 297 540 323 671 291 742 339 891 252V486H69Z',
 'M161 88H800V458H161Z M431 203L428 340 523 351 536 277 531 191 481 152Z'
].map(p=>new Path2D(p));
const lamps = [
 [[415,286,46],[610,214,13],[673,188,14],[726,169,14]],
 [[690,351,89],[198,201,35],[282,212,27],[329,222,24]],
 [[585,411,122]], [[471,166,183]], [[474,117,240]],
 [[231,266,106]], [], [[190,224,47],[667,183,49],[378,235,35]]
];
let W,H,view,paper,foliage,pan=0,tilt=0;
function save(x,y,scale=1,angle=0) {
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
}
function shape(d,fill,edge,width=1) {
  const p=typeof d==='string'?new Path2D(d):d;
  if(fill){ctx.fillStyle=fill;ctx.fill(p)}
  if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke(p)}
}
function oval(x,y,w,h,fill,angle=0) {
  ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,TAU);ctx.fillStyle=fill;ctx.fill();
}
function grad(y,h,...colors){
  const g=ctx.createLinearGradient(0,y,0,y+h);
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
}
function glow(x,y,r,c) {
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function shade(amount=6) {
  ctx.shadowColor='#190c087d';ctx.shadowOffsetY=amount*.7;ctx.shadowBlur=amount;
}
function label(word,x,y,size,color='#fff3cb') {
  ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='bold '+size+'px Georgia,serif';ctx.fillStyle=color;shade(4);
  ctx.fillText(word,x,y);ctx.restore();
}
function leaf(x,y,len,a,light,dark){
  save(x,y,len/50,a);
  shape('M0 0 Q17 -18 50 0 Q19 15 0 0',dark);
  shape('M0 0 Q17 -18 50 0 Q22 -4 0 0',light);
  shape('M0 0 Q18 -2 42 0',null,'#ffdf934a',.7);ctx.restore();
}
function branch(x,y,s,a,side){
  save(x,y,s,a);ctx.scale(side,1);
  shape('M-20 8Q108 -55 255 58Q114 -44 -20 24','#442f21','#957249',1);
  for(let i=0;i<12;i++){
    let u=i/12,bx=235*u,by=13-102*u+139*u*u,dir=1.15*u-.46;
    const l=(78-38*u)*(1+.17*sin(i*9));
    leaf(bx,by,l,dir-1.02,'#658071','#28483e');
    leaf(bx,by,l*.92,dir+.98,'#466459','#142e30');
    if(i%3===1){
      leaf(bx,by,l,dir-.44,'#9a985e','#53644a');
      for(let j=0;j<3;j++){
        const px=bx+14+j*8,py=by+5*sin(j*5);
        oval(px,py,5,6,'#482533');oval(px-1,py-2,3,3,'#976043');
      }
    }
  }ctx.restore();
}
function resize(){
  W=canvas.clientWidth;H=canvas.clientHeight;
  const d=min(devicePixelRatio||1,2,2400/max(W,H));
  canvas.width=round(W*d);canvas.height=round(H*d);
  ctx.setTransform(d,0,0,d,0,0);
  const box=$('stage').getBoundingClientRect();
  const w=min(W,box.height*2.14),h=min(box.height,w*.60);
  view={x:(W-w)/2,y:box.top+(box.height-h)/2,w,h};
  if(!paper){
    const noise=document.createElement('canvas');noise.width=noise.height=180;
    const n=noise.getContext('2d');
    for(let i=0;i<15000;i++){
      n.fillStyle=random()<.5?'#ffefd217':'#25130e1c';
      n.fillRect(random()*180,random()*180,1.3,1.3);
    }
    paper=ctx.createPattern(noise,'repeat');
  }
  const bitmap=document.createElement('canvas');
  bitmap.width=canvas.width;bitmap.height=canvas.height;
  const cover=!$('cover').hidden, s=min(W/960,H/600);
  ctx.save();ctx.clearRect(0,0,W,H);shade(6);
  for(const side of [1,-1]){
    let x=side===1?0:W;
    if(cover){
      branch(x,-4,s*.87,side*.22,side);
      branch(x,H*.1,s*.8,side*.88,side);
      branch(x,H*.83,s*1.1,side*.68,side);
      branch(x,H*.99,s*1.22,-side*.59,side);
      branch(x,H*1.03,s*1.46,-side*.32,side);
    }else{
      const x0=side===1?view.x:view.x+w;
      branch(x0,view.y+h+6,s*.67,-side*.32,side);
      branch(x0,view.y+1,s*.42,side*.2,side);
    }
  }
  bitmap.getContext('2d').drawImage(canvas,0,0);foliage=bitmap;ctx.restore();
}
function paint(index,t,star){
  const cover=!$('cover').hidden;
  const img=art[index], [sx,sy,sw,sh]=crops[index];
  const a=still?0:t;
  pan=mix(pan,still?0:tilt,.045);
  const xShift=pan*3+sin(a*.38)*1.7;
  const {x,y,w,h}=cover?{x:0,y:0,w:W,h:H}:view;
  const ww=cover?max(W,H*1.42):w,hh=cover?ww*sh/sw:h;
  const left=cover?(W-ww)*.375:x,top=cover?H*.403-hh*.31:y;
  ctx.clearRect(0,0,W,H);
  ctx.save();
  if(cover){
    ctx.fillStyle=grad(0,H,'#051326','#154061','#a4795e','#182727','#061421');
    ctx.fillRect(0,0,W,H);
  }
  ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  ctx.translate(left,top);ctx.scale(ww/sw,hh/sh);ctx.translate(-sx,-sy);
  if(img?.naturalWidth){
    ctx.drawImage(img,xShift-1,0);
    ctx.save();ctx.translate(-xShift*.48,0);ctx.clip(layers[index],'evenodd');
    ctx.drawImage(img,0,0);ctx.restore();
    if(index===6){
      // Replace the painted star with its moving cutout and a soft patch of sky.
      ctx.save();ctx.translate(622+xShift-1,122);ctx.scale(1.12,1);
      const sky=ctx.createRadialGradient(0,0,45,0,0,104);
      sky.addColorStop(0,'#17243b');sky.addColorStop(1,'#17243b00');
      ctx.fillStyle=sky;ctx.fillRect(-105,-105,210,210);ctx.restore();
      const px=sx+star*sw;
      glow(px,122,100,'#ffe196ae');
      ctx.save();ctx.translate(px,122);
      const rays=new Path2D();
      for(let j=0;j<24;j++){
        const r=j%2?15:j%6?28:j%12?44:47;
        rays.lineTo(r*sin(j*TAU/24),r*cos(j*TAU/24));
      }
      rays.closePath();
      ctx.clip(rays);ctx.drawImage(img,-622,-122);ctx.restore();
    }
  }
  ctx.globalCompositeOperation='screen';
  for(const [i,[lx,ly,r]] of lamps[index].entries()){
    const f=.89+.06*sin(a*12+i)+.05*sin(a*23);
    glow(lx,ly,r*f,'#ff9c307b');
    if(r<150&&i===0 || index===7){
      glow(lx,ly,r*.23*f,'#ffad317a');
      if(r>30)oval(lx,ly-2,2.5,7*f,'#ffda7699',sin(a*8)*.22);
    }
    if(index===2)for(let j=0;j<14;j++){
      const v=(j*.31+a*.54)%1;
      oval(lx+sin(j*7+v*5)*17,ly-10-v*85,1,2,'#ffc051aa');
    }
  }
  ctx.restore();
  if(cover){
    ctx.fillStyle=grad(0,H*.475,'#041324','#0c2542','#183655e8','#1b35564f','#10284300');
    ctx.fillRect(0,0,W,H*.475);
    ctx.fillStyle=grad(H*.64,H*.36,'#15171300','#10191c6a','#071723e8','#04121e');
    ctx.fillRect(0,H*.64,W,H*.36);
    const edge=ctx.createRadialGradient(W*.5,H*.49,H*.28,W*.5,H*.49,hypot(W,H)*.54);
    edge.addColorStop(0,'#05102100');edge.addColorStop(1,'#03111ce8');
    ctx.fillStyle=edge;ctx.fillRect(0,0,W,H);
    for(let i=0;i<185;i++){
      ctx.globalAlpha=.52+.34*sin(i*7+a*1.6);
      oval((i*71.917%1)*W,(i*33.137%1)*H*.32,.4+i%4*.27,.4+i%4*.27,'#fff3cc');
    }
    ctx.globalAlpha=1;
  }else{
    ctx.save();ctx.strokeStyle='#e6bf7d';ctx.lineWidth=2;
    ctx.strokeRect(x,y,w,h);ctx.restore();
  }
  ctx.fillStyle=paper;ctx.globalAlpha=.23;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
  ctx.drawImage(foliage,pan*5-4,0,W+8,H);
  for(let i=1;i<(cover?36:17);i++){
    let u=(i*.618+a*.045)%1;
    let dx=x+(i*.7567%1)*w+sin(a+i)*9,dy=y+h*(1-.63*u);
    ctx.globalAlpha=.75*sin(u*Math.PI);
    glow(dx,dy,9,'#ffb5398c');oval(dx,dy,1.5,1.5,'#fff1ab');
  }
  ctx.globalAlpha=1;
}
