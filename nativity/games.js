'use strict';
const titles=['The Journey','The Manger','Keeping Watch','Good Tidings','The Heavenly Host','In Bethlehem','His Star','The Gifts'];
const goals=[
  'Follow the sandals without lifting your finger.',
  'Catch straw in the middle of the basket.',
  'Find each little lamb before it starts to hide.',
  'Remember the pictures. Match pairs on the first try.',
  'Echo the flowers before a hint appears.',
  'Spot each detail before the light helps you.',
  'Stop the star in the middle of each beam.',
  'Match the gifts and choose the winding road without a miss.'
];
const questions=[
  'Which city was Joseph travelling to?',
  'Where did Mary lay her baby?',
  'What were the shepherds watching?',
  'How would the shepherds recognize the baby?',
  'Whom did the heavenly host praise?',
  'What did the shepherds do after their visit?',
  'Where did the star stop?',
  'What gifts can you remember?'
];
function shuffle(list){
  for(let i=list.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]];
  }return list;
}
let game;
function newGame(index){
  game={index,t:0,done:false,n:0,combo:0,bestCombo:0,precise:0,score:0,fx:[],star:553/822};
  $('sample').hidden=index!==5;
  $('reward').hidden=true;$('task').hidden=false;
  Object.assign(game,activities[index](game));
  report();
}
function report(){
  const g=game;
  $('hint').textContent=g.hint;
  $('count').textContent=g.n+' / '+g.total;
  $('points').textContent=g.score;
  $('streak').textContent='Perfect '+g.precise+' / '+g.total+'   ·   Streak '+g.combo;
  $('goal').textContent=goals[g.index];
  const n=stars(g);
  $('rating').innerHTML='★'.repeat(n)+'<span>'+'★'.repeat(3-n)+'</span>';
}
function stars(g){
  if(g.n<g.total)return 0;
  return 1+Number(g.precise>=g.total*.5)+Number(g.precise>=g.total*.8&&g.bestCombo>=4);
}
function miss(x,y){
  game.combo=0;report();tone(196,.13,.04);
  game.fx.push({x,y,time:game.t,word:'↻',bad:true});
}
function hit(x,y,precise){
  const g=game;
  if(g.done)return;
  g.n++;g.combo++;g.bestCombo=max(g.bestCombo,g.combo);
  if(precise)g.precise++;
  const value=100+(precise?50:0)+10*min(g.combo-1,10);
  g.score+=value;
  g.fx.push({x,y,time:g.t,precise,word:'+'+value+(g.combo>1?'  ×'+g.combo:'')});
  if(g.index!==4)tone([392,440,523,587,659,784,880,1046][(g.combo-1)%8],.29);
  report();
  if(g.n===g.total){
    g.done=true;
    [523,659,784,1046].forEach((f,i)=>tone(f,.55,.045,.14*(i+1)));
    finishGame();
  }
}
function drawGame(dt){
  const g=game;
  g.t+=dt;
  if(!g.done&&g.tick)g.tick(dt);
  paint(g.index,g.t,g.star);
  ctx.save();ctx.translate(view.x,view.y);ctx.scale(view.w/840,view.h/440);
  ctx.beginPath();ctx.rect(0,0,840,440);ctx.clip();
  if(!g.done)g.draw();
  g.fx=g.fx.filter(f=>g.t-f.time<1);
  for(const f of g.fx){
    const u=g.t-f.time;
    ctx.globalAlpha=min(1,2*(1-u));
    if(!f.bad)for(let j=0;j<12;j++){
      const a=j*2.4,d=(70+j*6)*Math.sqrt(u);
      oval(f.x+d*cos(a),f.y+d*sin(a)+u*u*80,6,3,j%2?'#ffcb51':'#fff2bf',a+u*3);
    }
    label(f.word,clamp(f.x,110,730),max(35,f.y-36-u*70),32,f.precise?'#ffdf73':cream);
  }ctx.restore();
}
const activities=[
  function journey(g){
    const path=Array.from({length:2},(_,k)=>Array.from({length:6},(_,i)=>[
      94+i*130, k?365-i*31+32*sin(i*1.7+random()):325+54*sin(i*1.16+random()*.7)
    ]));
    let traced=false;
    return {total:12,hint:'Slide along the sandals',
      draw(){
        const p=path[+(g.n>=6)];
        ctx.save();ctx.setLineDash([3,14]);ctx.lineCap='round';
        const line=new Path2D();for(const [x,y] of p)line.lineTo(x,y);
        shape(line,null,'#402719',9);shape(line,null,cream,5);ctx.restore();
        p.forEach(([x,y],i)=>{
          const d=i-g.n%6;
          if(d<0)bloom(x,y,.62,i%4);
          else foot(x,y,d?1:1.3+sin(g.t*5)*.08,g.n<6?1.42:1.26,!d);
        });
        const [x,y]=p[g.n%6];pointer(x,y,1.05,g.t);
      },
      input(x,y,down){
        const [tx,ty]=path[+(g.n>=6)][g.n%6];
        if(down)traced=false;
        if(hypot(x-tx,y-ty)<77){
          const perfect=traced||g.n%6===0;
          traced=true;
          if(g.n===5)g.hint='Follow the sandals uphill';
          hit(tx,ty,perfect);
        }else if(down)miss(x,y);
      }
    };
  },
  function gather(g){
    let bx=420,target=420,drops=[],next=.5,touched=false;
    return {total:8,hint:'Move the basket to catch straw',
      tick(dt){
        bx=mix(bx,target,1-Math.exp(-18*dt));
        if(g.t>=next){
          drops.push({x:110+random()*620,y:-30,phase:g.t});next=g.t+1.48-g.n*.061;
        }
        for(const p of drops){
          p.y+=dt*(125+g.n*7);p.x+=dt*32*cos(p.phase+g.t*3);
          if(touched&&p.y>=338&&p.y<400&&abs(p.x-bx)<106){
            hit(p.x,p.y,abs(p.x-bx)<44);p.caught=true;
          }else if(p.y>467){miss(p.x,390);p.caught=true}
        }
        drops=drops.filter(p=>!p.caught);
      },
      draw(){
        for(const p of drops){glow(p.x,p.y,65,'#ffef9dc9');straw(p.x,p.y,1.25,sin(g.t*3+p.phase)*.32)}
        basket(bx,364,g.n);
        if(!g.n)pointer(bx+sin(g.t*3)*54,369,.9,g.t);
      },
      input(x){touched=true;target=clamp(x,74,766)}
    };
  },
  function watch(g){
    let who=-1,start=0,spots=[[113,270],[310,261],[713,245],[215,383],[471,365],[708,376]];
    function change(){
      who=(who+1+Math.floor(random()*5))%6;start=g.t;
    }
    change();
    return {total:9,hint:'Tap the little lamb peeking out',
      tick(){
        if(g.t-start>3.5-g.n*.18){miss(...spots[who]);change()}
      },
      draw(){
        spots.forEach(([x,y],i)=>{
          const age=g.t-start;
          if(i===who){
            let up=clamp(min(age*6,(3.5-g.n*.18-age)*4),0,1);
            lamb(x,y-27*up+sin(age*6)*4,1.22*up,age%.95<.09);
          }
          grass(x,y+7,1);
        });
      },
      input(x,y,down){
        if(!down)return;
        const [a,b]=spots[who];
        if(hypot(a-x,b-25-y)<90){hit(a,b,g.t-start<1.18);change()}
        else miss(x,y);
      }
    };
  },
  function pairs(g){
    const deck=shuffle([0,0,1,1,2,2,3,3]),found=new Set();
    let face=[],delay=0,last=3,clean=true;
    const pos=i=>[[100,255,585,740][i%4],i<4?193:343];
    return {total:4,hint:'Find two matching pictures',
      tick(){
        if(delay&&g.t>delay){face=[];delay=0}
      },
      draw(){
        deck.forEach((k,i)=>{
          if(found.has(k))return;
          const [x,y]=pos(i);
          const shown=g.t<2.8||face.includes(i)||(g.t-last>5&&(!face.length||deck[face[0]]===k));
          save(x,y);shade(7);
          const arch='M-64 60V-10A64 56 0 0 1 64 -10V60Z';
          shape(arch,shown?grad(-60,120,'#fff7d4','#e8b476'):grad(-60,120,'#337975','#133844'),'#542c1e',10);
          shape(arch,null,'#ffda89',5);
          if(shown)token(k,0,1);
          else{bloom(0,2,.73,1);leaf(-49,42,37,-.45,'#dcab5f','#b98855');leaf(48,42,37,-2.7,'#dcab5f','#b98855')}
          ctx.restore();
        });
      },
      input(x,y,down){
        if(!down||delay)return;
        const i=deck.findIndex((_,i)=>hypot(x-pos(i)[0],y-pos(i)[1])<84);
        if(i<0||found.has(deck[i])||face.includes(i))return;
        if(g.t-last>5)clean=false;
        last=g.t;face.push(i);tone(330,.14);
        if(face.length===2){
          if(deck[face[0]]===deck[i]){
            found.add(deck[i]);face=[];hit(x,y,clean);clean=true;
          }else{delay=g.t+.83;clean=false;miss(x,y)}
        }
      }
    };
  },
  function echo(g){
    const seq=[Math.floor(random()*4)];
    while(seq.length<4)seq.push((seq[seq.length-1]+1+Math.floor(random()*3))%4);
    let length=2,step=0,start=.45,lit=-1,last=-1,ready=0,until=0;
    const play=k=>{lit=k;until=g.t+.48;tone([392,494,587,784][k],.6,.09)};
    return {total:9,hint:'Watch the flowers light up',
      tick(){
        if(g.t>until)lit=-1;
        if(!ready){
          const i=Math.floor((g.t-start)/.86);
          if(i>=length){
            ready=g.t;g.hint='Your turn! Tap the same pattern';report();
          }else if(i>=0&&i!==last){play(seq[i]);last=i}
        }
      },
      draw(){
        for(let i=0;i<4;i++){
          const x=143+i*184,hot=lit===i;
          save(x,350);
          shape('M0 100Q-20 60 0 0',null,'#405531',12);
          leaf(-6,70,74,-.52,'#8da254','#47613c');leaf(-5,63,69,-2.56,'#b3b76b','#586d41');
          bloom(0,hot?-32:0,hot?1.68:1.23,i,hot);
          if(ready&&g.t-ready>2.4&&seq[step]===i)pointer(0,0,1,g.t);
          ctx.restore();
        }
      },
      input(x,y,down){
        if(!down||!ready||y<211)return;
        const i=clamp(round((x-143)/184),0,3);
        if(seq[step]!==i){miss(x,y);ready=g.t-2.5;return}
        play(i);hit(x,y,g.t-ready<=2.4);ready=g.t;step++;
        if(step===length&&!g.done){
          length++;step=0;last=-1;start=g.t+1;ready=0;g.hint='Watch the flowers light up';report();
        }
      }
    };
  },
  function seek(g){
    const list=shuffle([[222,272],[724,247],[313,263],[703,392],[401,244],[804,362],[537,269],[413,434],[668,285]]);
    let since=0;
    function sample(){
      const [x,y]=list[g.n],c=$('sample').getContext('2d');
      c.clearRect(0,0,130,110);c.save();c.beginPath();c.roundRect(6,5,118,100,20);c.clip();
      c.drawImage(art[5],x-39,y-33,78,66,6,5,118,100);
      c.strokeStyle=ink;c.lineWidth=8;c.stroke();c.restore();
    }
    const target=()=>[(list[g.n][0]-57)*840/843,(list[g.n][1]-57)*440/431];
    if(art[5].naturalWidth)sample();else art[5].addEventListener('load',sample,{once:true});
    return {total:9,hint:'Find this detail in the picture',
      draw(){
        const [x,y]=target();
        if(g.t-since>5){glow(x,y,80,'#ffd569b0');pointer(x,y,1,g.t)}
      },
      input(x,y,down){
        if(!down)return;
        const [a,b]=target();
        if(hypot(a-x,b-y)<63){
          hit(x,y,g.t-since<5);since=g.t;if(!g.done)sample();
        }else miss(x,y);
      }
    };
  },
  function guide(g){
    const stops=[.19,.27,.34,.41,.49,.57,.61,553/822];
    let wave=0,rest=0,speed=1;
    return {total:stops.length,hint:'Tap when the star meets the light',
      tick(dt){
        if(g.t<rest)return;
        wave+=dt*(1.55+.13*g.n)*speed;
        const from=g.n?stops[g.n-1]:.08;
        const travel=min(.235,stops[g.n]-.07);
        g.star=stops[g.n]+travel*sin(wave+Math.asin((from-stops[g.n])/travel));
      },
      draw(){
        if(g.t<rest)return;
        save(stops[g.n]*840,0);
        shape('M-19 32L-50 221Q0 244 50 221L19 32Z',grad(30,205,'#fff7be21','#fff2adbf','#fff0bd05'));
        shape('M-32 93L-46 188M32 93L46 188',null,'#ffe1a3',4);
        shape('M-20 198L0 175L20 198',null,cream,8);ctx.restore();
      },
      input(x,y,down){
        if(!down||g.t<rest)return;
        const delta=abs(g.star-stops[g.n]);
        if(delta<.088){
          g.star=stops[g.n];hit(g.star*840,106,delta<.038);
          wave=0;rest=g.t+.66;speed=1;
        }else{miss(x,y);speed=max(.33,speed*.72)}
      }
    };
  },
  function gifts(g){
    const order=shuffle([4,5,6]),slots=shuffle([4,5,6]),placed=new Set();
    const names=['Gold','Frankincense','Myrrh'];
    let picked=null,drag=null,clean=true,route=false,since=0;
    const homeSide=random()<.5?1:-1;
    const center=i=>158+262*i;
    return {total:4,hint:'Match each gift to its shape',
      draw(){
        if(route){
          ctx.fillStyle=grad(95,345,'#271e1800','#583729f7','#603721');ctx.fillRect(0,95,840,345);
          for(const side of [-1,1]){
            save(420,440);ctx.scale(side,1);
            shape('M0 0C0 -100 270 -70 210 -190',null,ink,65);
            shape('M0 0C0 -100 270 -70 210 -190',null,'#d9ac75',52);
            for(let i=0;i<5;i++)grass(95+i*76,-180-40*sin(i*4),.45);
            ctx.restore();
          }
          label('Herod',420-210*homeSide,218,42);label('Home',420+210*homeSide,218,42);
          save(420,0);ctx.scale(homeSide,1);ctx.translate(-420,0);
          shape('M180 279L240 339M240 279L180 339',null,'#982f1d',15);
          foot(625,311,1.23,.49,true);
          if(g.t-since>3)pointer(630,323,1,g.t);
          ctx.restore();
          return;
        }
        for(let i=0;i<3;i++){
          const x=center(i),k=slots[i];
          save(x,46);shade(5);
          const carving='M-115 -44H115V28L99 44H-99L-115 28Z';
          shape(carving,grad(-44,88,'#91542f','#aa663d','#67391d'),ink,7);
          shape(carving,null,'#e8b771',2);
          shape('M-103 -34L-98 -29L-103 -24L-108 -29ZM103 -34L98 -29L103 -24L108 -29Z','#ffda8d');
          if(placed.has(k))token(k,0,-13,.64);
          else{
            ctx.save();ctx.filter='brightness(0.27) sepia(1)';token(k,0,-13,.65);ctx.restore();
          }
          label(names[k-4],0,27,26);ctx.restore();
          if(!placed.has(order[i])&&(!drag||picked!==order[i])){
            glow(x,364,99,picked===order[i]?'#fff591ff':'#ffe09ece');token(order[i],x,364,1.3);
          }
        }
        if(drag)token(picked,...drag,1.36);
        else if(!g.n&&picked===null)pointer(158,360,1,g.t);
        else if(picked!==null)pointer(center(slots.indexOf(picked)),69,1,g.t);
      },
      input(x,y,down,up){
        if(route){
          if(down&&y>140){
            if((x-420)*homeSide>0)hit(x,y,clean);
            else{miss(x,y);clean=false}
          }return;
        }
        const i=clamp(round((x-158)/262),0,2);
        if(down&&y>295&&!placed.has(order[i]))picked=order[i];
        if(picked===null)return;
        if(!up){drag=[x,y];return}
        drag=null;
        if(y>156)return;
        if(slots[i]!==picked){miss(x,y);clean=false;return}
        placed.add(picked);picked=null;hit(x,y,clean);clean=true;
        if(placed.size===3)dream(()=>{g.fx=[];route=true;since=g.t;g.hint='Choose the road home';report()});
      }
    };
  }
];
