'use strict';
// Paper pieces share the same ink, cut edges and folded highlights.
const ink='#583621', cream='#fff2c9';
function bloom(x,y,s,hue=0,lit=false){
  save(x,y,s);
  if(lit)glow(0,0,105,'#fff9b9ff');
  const colors=[['#ffd0ac','#db5741'],['#fff5d5','#de9843'],['#c1ebee','#287c9a'],['#f3cbea','#a16099']][hue];
  shade(4);
  for(let i=0;i<5+hue;i++){
    ctx.rotate(TAU/(5+hue));
    shape('M0 2Q-31 -33 -11 -46Q-2 -51 0 -45Q10 -55 18 -40Q26 -25 0 2',grad(-48,47,...colors),cream,1.8);
    shape('M0 0L-5 -38L0 -21L6 -35Z','#fff4d678');
  }
  oval(0,0,17,17,'#9a5521');oval(0,-2,15,15,'#ffca4d');
  for(let i=0;i<8;i++)oval(10*cos(i*TAU/8),10*sin(i*TAU/8)-2,2,2,cream);
  ctx.restore();
}
function foot(x,y,s,angle,hot){
  save(x,y,s,angle);
  if(hot)glow(0,0,75,'#ffde6bff');
  shade(5);
  for(let side of [-1,1]){
    save(side*16,-side*10,1,side*.16);
    shape('M-9 18C-7 3 -17 -10 -12 -21C-8 -30 11 -29 13 -19C17 -3 8 6 10 17Q10 26 0 26Q-11 26 -9 18',grad(-26,52,'#ce8747','#793b20'),cream,3);
    shape('M-11 -12L12 0M11 -12L-11 0M-8 13L8 13',null,'#ffc776',5);ctx.restore();
  }ctx.restore();
}
function pointer(x,y,s,t){
  save(x+12,y+8+sin(t*5)*6,s,-.36);shade(5);
  shape('M-6 26V0C-6 -9 6 -9 6 0V18Q11 11 17 19Q24 14 29 23Q40 19 39 34L34 55H4L-18 32Q-21 23 -13 23Z','#ffefc7',ink,3);
  shape('M3 51H36V63H3Z','#35867b',cream,2);ctx.restore();
}
function straw(x,y,s,angle=0){
  save(x,y,s,angle);shade(4);
  shape('M-16 -26L16 -31L9 1L21 28L-21 28L-9 0Z','#c27b24',ink,3);
  for(let i=-4;i<5;i++){
    save(i*1.6,0,1,i*.084);
    shape('M0 0L0 -34M0 0L0 29',null,i%2?'#ffca57':'#ffe391',4);
    oval(0,-32,4,9,'#ffdf85');ctx.restore();
  }
  shape('M-13 -6H13V6H-13Z','#b24029',ink,2);
  shape('M-12 -3L13 2',null,'#ff9160',3);ctx.restore();
}
function basket(x,y,n){
  save(x,y);shade(6);
  oval(0,11,78,23,'#573221');
  for(let i=0;i<n;i++)straw(-45+i*13,4,.82,(i-3)*.3);
  shape('M-79 5Q0 23 79 5L63 56Q0 77 -63 56Z',grad(0,64,'#f7c167','#aa5728'),ink,4);
  ctx.save();ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  for(let i=-6;i<=6;i++)shape('M'+11*i+' 12l'+(-i*2)+' 48',null,'#8d451e',5);
  for(let i=0;i<5;i++){
    save(0,i*10,1-i*.045);
    shape('M-79 8Q0 28 79 8',null,ink,9);
    shape('M-79 7Q0 27 79 7',null,i%2?'#d99747':'#ffcd76',6);ctx.restore();
  }
  ctx.restore();ctx.restore();
}
function lamb(x,y,s,blink=false){
  save(x,y,s);shade(5);
  oval(0,17,46,36,'#ebd6b4');
  for(let j of [-1,1]){
    oval(j*41,-12,24,12,ink,-j*.18);
    oval(j*41,-14,22,11,'#f5dbad',-j*.18);
    oval(j*44,-11,15,6,'#d88a78',-j*.18);
  }
  oval(0,-7,34,36,ink);oval(0,-9,32,35,'#ffe1b3');
  ctx.shadowColor='transparent';
  for(let i=-2;i<=2;i++)oval(13*i,-36+i*i*2,14,16,'#fff8d9');
  for(let j of [-1,1]){
    oval(j*14,-8,5,blink?1:7,'#2c201e');
    if(!blink)oval(j*14+1,-11,1.8,2,'white');
    oval(j*22,3,6,3,'#ed9f80');
  }
  shape('M-6 4Q0 1 6 4Q0 16 -6 4',ink);
  shape('M-8 13Q-2 17 0 9Q2 17 8 13',null,ink,2);ctx.restore();
}
function grass(x,y,s){
  save(x,y,s);
  shape('M-80 18Q0 -21 80 18Q0 36 -80 18','#294130');
  for(let i=-5;i<6;i++)leaf(i*10,17,26+9*sin(i*13),-1.5+i*.29,i%2?'#acc16a':'#91a356','#455d34');
  ctx.restore();
}
function token(k,x,y,s=1,shadow=false){
  save(x,y,s);shade(4);
  if(k===0)lamb(0,6,.73);
  if(k===1){
    shape('M-47 0Q0 15 44 -10L28 24H-31Z',grad(0,23,'#f9a551','#a23f1e'),ink,3);
    shape('M-32 8C-73 -23 -60 25 -28 16',null,'#af5228',8);
    shape('M27 -6Q7 -17 29 -49Q27 -34 36 -27Q46 -7 27 -6','#ffb519','#fff5be',4);
    oval(28,-17,6,10,cream);
  }
  if(k===2){
    shape('M-35 32L30 -12M35 32L-30 -12',null,ink,10);
    shape('M-46 -16H46L33 15H-33Z','#b86d35',ink,3);
    for(let i=-3;i<=3;i++)straw(i*10,-19,.36,1.1*sin(i*4));
  }
  if(k===3){
    ctx.rotate(.46);oval(0,0,29,47,'#fdf6e0');
    oval(0,-18,19,19,'#eab887');
    shape('M-25 -8L24 21M26 -9L-19 29',null,'#b7cdd4',10);
    shape('M-12 -17q4 4 8 0M4 -17q4 4 8 0',null,ink,2);
  }
  if(k===4){
    shape('M-44 -14Q-46 -47 0 -47Q43 -47 44 -14V33H-44Z','#974920',ink,4);
    shape('M-46 -12H46V34H-46ZM-29 -39V33M29 -39V33',null,'#f4bb57',7);
    for(let j=-2;j<=2;j++)oval(j*15,-18-7*(j%2),11,7,'#ffda56');
    shape('M-10 -7H10V12H-10Z','#ffdf78',ink,2);
  }
  if(k===5){
    shape('M-15 38L-9 23Q-37 19 -38 -14H38Q36 19 9 23L15 38Z',grad(-14,48,'#ffeabc','#885735'),ink,4);
    for(let i=0;i<11;i++)oval(-27+i*5,-19-abs(16*sin(i*4)),8,9,i%2?'#fff5d0':'#e5b263');
    shape('M-40 -14H40M-12 35H12',null,'#ffc65b',7);
  }
  if(k===6){
    shape('M-13 -34H13V-20C51 -3 32 38 16 41H-16C-32 38 -51 -3 -13 -20Z',grad(-21,65,'#ffab70','#933524'),ink,4);
    shape('M-17 -40H17V-30H-17ZM-32 1H32V18H-32Z','#eaba66',ink,2);
    shape('M-30 4L-15 14L0 4L15 14L30 4',null,'#984629',4);
  }
  ctx.restore();
}
