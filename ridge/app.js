import {files,prepare,volume,stats,pinned,togglePin} from './book.js'
import {indexEntry,search} from './search.js'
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

const mast=ridge+'<div class="mast"><p class="label">Northeast Arkansas</p><h1>Crowley’s Ridge<br>Field Manual</h1><p>'+icon('pin')+'Jonesboro · Craighead County, AR</p></div>'
const shortcuts=[
 ['water/0','water','Water Calculator'],['power/0','power','Power & Generator Planner'],
 ['radio/0','radio','Radio Directory'],['craft/0','knot','Knot Diagrams'],
 ['radio/4','family','Family Rally Card'],['aid','cross','First Aid'],
 ['food/0','food','Food & Garden'],['threats','threats','Local Threats']
]
const lists=[['family/0','pack','72-Hour Go-Bag'],['family/1','home','2-Week Home Supply'],
 ['family/2','truck','Vehicle & Winter Kit'],['family/3','family','Kids & Little Ones']]
const links=items=>items.map(([path,i,title])=>`<a href="#${path}">${icon(i)}${title}${icon('next')}</a>`).join('')
const back='<a href="#" class="back">'+icon('back')+'Volume Index</a>'
const library=new Map()
const entries=[]
const books=new Map()
const cards=[]
const desktop=matchMedia('(min-width: 900px)')
function home(){
 const available=[...library.values()]
 const count=available.reduce((total,v)=>total+v.sections.length,0)
 const rows=available.map(v=>`<a href="#${v.number}"><b class="vol">VOL ${v.number}</b>
  <span><strong>${escape(v.title)}</strong><small>${stats(v)}</small></span>${icon('arrow')}</a>`).join('')
 const tools=books.size?`<nav class="quick" aria-label="Emergency quick-action tools">
 <details ${desktop.matches?'open':''}><summary class="section">${icon('power')}Emergency Tools${icon('next')}</summary>${links(shortcuts)}</details>
 <details ${desktop.matches?'open':''}><summary class="section">${icon('list')}Family Checklists${icon('next')}</summary>${links(lists)}</details>
 </nav>`:''
 return pinned(library)+`<div class="library">
 <div><h2 class="section">${icon('book')}Volume Index<small>${library.size} volumes · ${count} sections</small></h2>
 <nav class="index" aria-label="Volume index">${rows}</nav></div>${tools}</div>`
}
desktop.onchange=()=>document.querySelectorAll('.quick details').forEach(node=>node.open=desktop.matches)

function buildTools(data){
 const contents=guide(data)
 for(const [id,title] of chapters){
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
   const path=id+'/'+i
   const link=shortcuts.find(row=>row[0]===path)
   const label=link?.[2]||title
   cards.push({node,name,path,label,extra,kind})
  })
 }
 const radio=books.get('radio')
 const county=radio.querySelector('#county')
 county.oninput=()=>{
  let count=0
  for(const row of radio.querySelectorAll('tbody tr')){
   row.hidden=!row.textContent.toLowerCase().includes(county.value.toLowerCase().trim())
   if(!row.hidden)count++
  }
  radio.querySelector('#countyStatus').textContent=count+' counties'
 }
}

// Include edits to checklists, calculator output and rally details in local searches.
function toolEntry({node,name,path,label,extra='',kind}){
 const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT)
 const parts=[extra]
 while(walker.nextNode())parts.push(walker.currentNode.nodeValue)
 for(const f of node.querySelectorAll('.tool input:not([type=checkbox])'))parts.push(f.value)
 if(kind==='treat')parts.push('disinfection teaspoons sodium hypochlorite')
 if(kind==='store')parts.push('jug containers gallons per day')
 if(path.startsWith('craft/'))parts.push('knots rope')
 return indexEntry({name,path,label,parts})
}
function showTool(page,id,num,month){
 main.replaceChildren(page)
 const selected=page.querySelectorAll('details')[Number(num)]
 if(!selected)return
 for(const item of page.querySelectorAll('details[open]'))item.open=false
 selected.open=true
 if(id==='radio'){
  const county=page.querySelector('#county')
  county.value=''
  county.oninput()
 }
 if(id==='food'&&num==='1'&&calendar[Number(month)])plant(selected.querySelector('.tool'),Number(month))
 if(+num>0)selected.scrollIntoView()
}

function showVolume(v,target){
 main.innerHTML=volume(v)
 const button=$('#contents')
 button.onclick=()=>button.setAttribute('aria-expanded',button.getAttribute('aria-expanded')!=='true')
 $('#print').onclick=()=>window.print()
 const section=target&&document.getElementById(target)
 if(section&&$('.volume').contains(section))section.scrollIntoView()
 const sections=[...document.querySelectorAll('.volume section')]
 const links=[...document.querySelectorAll('#toc a')]
 function track(){
  const index=sections.filter(s=>s.getBoundingClientRect().top<=100).length
  if(links[index].hasAttribute('aria-current'))return
  links.forEach(a=>a.removeAttribute('aria-current'))
  links[index].setAttribute('aria-current','location')
 }
 window.onscroll=track
 track()
}

function render(){
 const [id,num,month]=location.hash.slice(1).split('/')
 const page=books.get(id)
 const v=library.get(id)
 const q=query.value.trim()
 window.onscroll=null
 window.scrollTo(0,0)
 cover.innerHTML=q||page||id==='about'?back:v?'':mast
 if(q)main.innerHTML=search(q,[...cards.map(toolEntry),...entries])
 else if(id==='about')main.innerHTML=about
 else if(page)showTool(page,id,num,month)
 else if(v)showVolume(v,num)
 else main.innerHTML=home()
 tick()
}
function navigate(){
 query.value=''
 query.blur()
 render()
}
async function load(path){
 const response=await fetch(path)
 if(!response.ok)throw Error(path)
 return response.json()
}
async function start(){
 query.disabled=true
 const missing=[]
 const [data,...volumes]=await Promise.all(['./local.json',...files].map(async path=>{
  try{return await load(path)}
  catch{
   missing.push(path==='./local.json'?'Emergency tools':'Vol '+path.split('/').pop().slice(0,2))
   return null
  }
 }))
 if(missing.length){
  const alert=document.createElement('aside')
  alert.setAttribute('role','alert')
  alert.innerHTML=missing.sort().join(', ')+' unavailable. Reconnect and reload to restore missing files. <button>Retry</button>'
  alert.querySelector('button').onclick=()=>location.reload()
  main.before(alert)
 }
 const docs=[]
 for(const v of volumes)if(v)library.set(v.number,prepare(v,docs))
 entries.push(...docs.map(indexEntry))
 if(data)buildTools(data)
 query.disabled=false
 history.scrollRestoration='manual'
 window.onhashchange=navigate
 document.addEventListener('click',e=>{
  const pin=e.target.closest('[data-pin]')
  if(pin)togglePin(pin)
  const link=e.target.closest('a[href^="#"]')
  if(link&&link.hash===location.hash){e.preventDefault();navigate()}
 })
 query.oninput=render
 document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!e.target.matches('input,select,textarea')){e.preventDefault();query.focus();query.scrollIntoView()}
  if(e.key==='Escape'){
   if(document.activeElement===query)navigate()
   $('#contents')?.setAttribute('aria-expanded','false')
  }
 })
 navigate()
 setInterval(tick,1000)
}
start().catch(()=>{
 main.innerHTML='<aside>Could not open the full manual. Reconnect and reload to restore missing files. <button>Retry</button></aside>'
 $('main button').onclick=()=>location.reload()
})

const status=$('#ready')
async function checkCache(){
 try{
  if(!navigator.serviceWorker.controller)return
  const channel=new MessageChannel()
  channel.port1.onmessage=({data})=>{
   status.classList.toggle('good',data)
   status.textContent=data?'Offline Ready':'Offline incomplete'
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
