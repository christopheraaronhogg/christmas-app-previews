import {icon} from './icons.js'
import {ridge} from './ridge.js'
import {chapters,guide} from './guide.js'
import {plant,kit,calendar} from './family.js'
import {mount,tick} from './tools.js'
import {read,save,escape} from './storage.js'
import {about} from './sources.js'

const $=selector=>document.querySelector(selector)
const query=$('#query'),main=$('main'),cover=$('#cover')
$('.brand').insertAdjacentHTML('afterbegin',icon('compass'))
$('.search').insertAdjacentHTML('afterbegin',icon('magnify'))
for(const [id,label] of [['moon','Field Night'],['red','Red-Light Night Mode'],['sun','Daylight Paper']]){
 const b=document.createElement('button')
 b.title=label
 b.setAttribute('aria-label',label)
 b.innerHTML=icon(id)
 b.onclick=()=>{save('mode',id);light(id)}
 $('#modes').append(b)
 b.dataset.id=id
}
function light(id){
 document.documentElement.dataset.mode=id
 for(const b of $('#modes').children)b.setAttribute('aria-pressed',b.dataset.id===id)
 $('meta[name="theme-color"]').content=getComputedStyle(document.body).backgroundColor
}
light(read('mode','moon'))

const mast=ridge+'<div class="mast"><h1>Crowley’s Ridge<br>Field Manual</h1><p>'+icon('pin')+'JONESBORO · CRAIGHEAD COUNTY, AR</p></div>'
const shortcuts=[['aid','cross','First aid'],['water/0','water','Water treatment'],['radio/0','radio','Radio'],['power/0','power','Power'],['family','list','Checklists']]
const home='<h2 class="section">Quick access</h2><nav class="quick">'+shortcuts.map(([link,i,name])=>`<a href="#${link}">${icon(i)}<span>${name}</span></a>`).join('')+
 '</nav><h2 class="section">Field chapters</h2><nav class="index">'+chapters.map(([id,title,desc],i)=>`<a href="#${id}">${icon(id)}<span><strong><b>0${i+1}</b>${title}</strong><small>${desc}</small></span>${icon('next')}</a>`).join('')+'</nav>'
const back='<a href="#" class="back">'+icon('back')+'Field chapters</a>'
const books=new Map()
const cards=[]
const data=await fetch('./local.json').then(r=>r.json())
const contents=guide(data)
for(const [id,title,desc] of chapters){
 const page=document.createElement('article')
 page.className='read'
 page.innerHTML='<h1>'+icon(id)+title+'</h1>'+(id==='aid'?'<aside>Check scene safety. Call <a href="tel:911">911</a> for emergencies. Follow dispatcher instructions. Poison Control <a href="tel:18002221222">1-800-222-1222</a>.</aside>':'')
 books.set(id,page)
 contents[id].forEach(([name,body,kind,extra],i)=>{
  const node=document.createElement('details')
  node.innerHTML='<summary>'+name+icon('next')+'</summary><div class="copy">'+body+'</div>'
  const el=node.querySelector('.tool')
  if(kind==='calendar')plant(el)
  else if(kind?.startsWith('kit'))kit(el,kind)
  else if(el)mount(el,kind)
  page.append(node)
  cards.push({node,name,id,title,desc,i,kind,extra})
 })
}
const county=books.get('radio').querySelector('#county')
county.oninput=()=>{
 let count=0
 for(const row of books.get('radio').querySelectorAll('tbody tr')){
  row.hidden=!row.textContent.toLowerCase().includes(county.value.toLowerCase().trim())
  if(!row.hidden)count++
 }
 books.get('radio').querySelector('#countyStatus').textContent=count+' counties'
}
const normalize=t=>t.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
function search(q){
 const terms=normalize(q).split(' ').filter(Boolean)
 let hits=[]
 for(const {node,name,title,id,i,desc,extra='',kind} of cards){
  const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT)
  const parts=[extra]
  while(walker.nextNode())parts.push(walker.currentNode.nodeValue)
  for(const f of node.querySelectorAll('input'))if(f.type!=='checkbox')parts.push(f.value)
  const text=parts.join(' ').replace(/\s+/g,' ')
  const index=normalize([title,desc,text,kind==='treat'?'disinfection teaspoons sodium hypochlorite':'',kind==='store'?'jug containers gallons per day':'',id==='craft'?'knots rope':'',id==='family'?'checklist kit':''].join(' '))
  if(!terms.length||!terms.every(term=>index.includes(term)))continue
  const offset=Math.max(0,normalize(text).indexOf(terms.at(-1))-38)
  let month=-1
  if(kind==='calendar'){
   month=calendar.findIndex(row=>terms.some(t=>t.length>=3&&row[0].toLowerCase().startsWith(t)))
   if(month<0){
    const scores=calendar.map(row=>{
     const crops=normalize(row.slice(1).join(' '))
     return terms.filter(t=>crops.includes(t)).length
    })
    const best=Math.max(...scores)
    if(best)month=scores.indexOf(best)
   }
  }
  const url='#'+id+'/'+i+(month>=0?'/'+month:'')
  hits.push([terms.filter(t=>normalize(name).includes(t)).length,`<a class="hit" href="${url}"><em>${title}</em><h3>${name}</h3><small>${offset?'…':''}${escape(text.slice(offset,offset+145))}…</small></a>`])
 }
 return '<div class="read"><h2 class="section" role="status">'+hits.length+' matches</h2>'+(hits.sort((a,b)=>b[0]-a[0]).map(h=>h[1]).join('')||'<p>Try a shorter word, channel or county code.</p>')+'</div>'
}
function render(){
 const [id,num,month]=location.hash.slice(1).split('/')
 const page=books.get(id)
 const q=query.value.trim()
 cover.innerHTML=q||page||id==='about'?back:mast
 if(q)main.innerHTML=search(q)
 else if(id==='about')main.innerHTML=about
 else if(!page)main.innerHTML=home
 else{
  main.replaceChildren(page)
  const selected=page.querySelectorAll('details')[Number(num)]
  if(selected){
   selected.open=true
   if(id==='radio'){county.value='';county.oninput()}
   if(id==='food'&&num==='1'&&calendar[Number(month)])plant(selected.querySelector('.tool'),Number(month))
   if(+num>0)selected.scrollIntoView()
  }
 }
 tick()
}
function navigate(){
 query.value=''
 query.blur()
 window.scrollTo(0,0)
 render()
}
window.onhashchange=navigate
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]')
 if(link&&link.hash===location.hash){e.preventDefault();navigate()}
})
query.oninput=render
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!e.target.matches('input,select,textarea')){e.preventDefault();query.focus()}
 if(e.key==='Escape'&&document.activeElement===query)navigate()
})
navigate()
setInterval(tick,1000)

const status=$('#ready')
async function checkCache(){
 try{
  if(!navigator.serviceWorker.controller)return
  const channel=new MessageChannel()
  channel.port1.onmessage=({data})=>{
   status.classList.toggle('good',data)
   status.textContent=data?'Offline Ready ✓':'Offline incomplete'
   channel.port1.close()
  }
  navigator.serviceWorker.controller.postMessage('verify',[channel.port2])
 }catch{status.textContent='Offline unavailable'}
}
if('serviceWorker' in navigator){
 navigator.serviceWorker.oncontrollerchange=checkCache
 window.addEventListener('online',checkCache)
 window.addEventListener('offline',checkCache)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkCache()})
 navigator.serviceWorker.register('./sw.js').then(reg=>{
  const worker=reg.installing
  if(worker)worker.addEventListener('statechange',()=>{
   if(worker.state==='redundant'&&!navigator.serviceWorker.controller)status.textContent='Cache failed · reload'
  })
  checkCache()
 }).catch(()=>status.textContent='Offline unavailable')
}else status.textContent='Offline unavailable'
