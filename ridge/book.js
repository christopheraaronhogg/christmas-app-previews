import {escape as e,read,save} from './storage.js'
import {icon} from './icons.js'

export const files=[
 '01-scripture-stewardship','02-water-sanitation','03-growing-homestead','04-hunting-fishing-meat',
 '05-food-preservation-foraging','06-regional-catastrophe','07-power-comms-fieldcraft','08-austere-medicine'
].map(name=>'./volumes/'+name+'.json')

const labels={danger:'Danger',warning:'Warning',local:'Jonesboro · Local note',tip:'Field tip'}
function block(b){
 const title='<h3>'+e(b.title)+'</h3>'
 switch(b.type){
  case 'prose':return '<p>'+e(b.text)+'</p>'
  case 'steps':return '<div class="steps">'+title+'<ol>'+b.items.map(item=>'<li>'+e(item)+'</li>').join('')+'</ol></div>'
  case 'callout':return `<aside class="${b.level}"><b class="label">${icon(({local:'pin',tip:'book'})[b.level]||'threats')}${labels[b.level]}</b>${title}<p>${e(b.text)}</p></aside>`
  case 'table':return title+`<div class="sheet" tabindex="0" role="region" aria-label="${e(b.title)}"><table><thead><tr>`+
   b.headers.map(h=>'<th scope="col">'+e(h)+'</th>').join('')+'</tr></thead><tbody>'+
   b.rows.map(row=>'<tr>'+row.map(cell=>'<td>'+e(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
  default:throw Error('Unknown block '+b.type)
 }
}
const getPins=()=>new Set(read('pins',[]))
function pinLabel(active){
 return icon('bookmark')+(active?'Pinned':'Pin for Emergency')
}
export function togglePin(button){
 const pins=getPins()
 const key=button.dataset.pin
 if(pins.has(key))pins.delete(key)
 else pins.add(key)
 save('pins',[...pins])
 button.setAttribute('aria-pressed',pins.has(key))
 button.innerHTML=pinLabel(pins.has(key))
}
export function pinned(books){
 const links=[]
 for(const key of getPins()){
  const [num,id]=key.split('/')
  const s=books.get(num)?.sections.find(s=>s.id===id)
  if(s)links.push(`<a href="#${key}"><b>${s.code}</b>${e(s.name)}${icon('next')}</a>`)
 }
 return links.length?'<nav class="pins"><h2>'+icon('bookmark')+'Pinned Sections</h2>'+links.join('')+'</nav>':''
}

// Keep the source order, including separate entries for each Scripture passage.
export function prepare(v,index){
 const {number:num,title,subtitle,summary,scripture,sources}=v
 let words=0
 function add(id,name,parts,section=''){
  words+=[name,...parts].join(' ').trim().split(/\s+/).length
  index.push({path:num+(id?'/'+id:''),label:'VOL '+num+' · '+title,name,section,parts})
 }
 add('',title,[subtitle,summary])
 const sections=v.sections.map((s,i)=>{
  const code=num+'.'+(i+1)
  const name=s.heading.replace(/^\d+\. /,'')
  const content=s.blocks.flatMap(b=>[b.title,b.text,b.items,b.headers,b.rows].flat(2).filter(t=>t!=null))
  add(s.id,s.heading,[s.lead,...content],code)
  return {...s,name,code}
 })
 scripture.forEach(({ref,text,application},i)=>add('verse-'+i,ref,[text,application],'KJV PCE'))
 add('sources','Sources',sources)
 return {...v,sections,words}
}
export const stats=v=>v.sections.length+' sections · '+v.words.toLocaleString('en-US')+' words'

export function volume(v){
 const pins=getPins()
 const {number:num,title,subtitle,summary,sections,scripture,sources}=v
 const toc=sections.map(s=>`<a href="#${num}/${s.id}"><b>${s.code}</b>${e(s.name)}</a>`).join('')
 const outline=`<nav class="outline" aria-label="Volume contents">
  <div class="bar"><a href="#" aria-label="Volume index">${icon('back')}<span>Index</span></a>
  <button id="contents" aria-expanded="false" aria-controls="toc">${icon('list')} Vol ${num} · Contents ${icon('next')}</button>
  <button id="print" aria-label="Print Volume" title="Print Volume">${icon('print')}<span>Print Volume</span></button></div>
  <div id="toc"><a href="#${num}">Volume ${num} · Overview</a>${toc}
  <a href="#${num}/scripture">Scripture · KJV PCE</a><a href="#${num}/sources">Sources</a></div></nav>`
 const body=sections.map(s=>{
  const key=num+'/'+s.id
  return `<section id="${s.id}" class="chapter">
  <div class="chapter-top"><b class="label">Section ${s.code}</b>
  <button data-pin="${key}" aria-pressed="${pins.has(key)}">${pinLabel(pins.has(key))}</button></div>
  <h2>${e(s.heading)}</h2><p class="lead">${e(s.lead)}</p>
  ${s.blocks.map(b=>'<div class="block">'+block(b)+'</div>').join('')}</section>`
 }).join('')
 const verses=scripture.map(({ref,text,application},i)=>`<div class="passage" id="verse-${i}">
  <h3>${e(ref)}</h3><blockquote>${e(text)}</blockquote><p>${e(application)}</p></div>`).join('')
 const citations=sources.map(s=>'<li>'+e(s).replace(/https?:\/\/[^\s)]+/g,url=>'<a href="'+url+'" target="_blank" rel="noreferrer">'+url+'</a>')+'</li>').join('')
 return `<div class="reader">${outline}<article class="volume">
  <div class="label">Vol ${num} &nbsp; / &nbsp; ${stats(v)}</div><h1>${e(title)}</h1>
  <p class="subtitle">${e(subtitle)}</p><p>${e(summary)}</p>
  <div class="binder"><h2>Contents</h2>${toc}<p>Scripture &amp; application · Sources</p></div>
  ${body}<section id="scripture"><b class="label">King James Bible · Pure Cambridge Edition</b>
  <h2>Scripture &amp; application</h2>${verses}</section>
  <section id="sources"><h2>Sources</h2><ol>${citations}</ol></section>
  <a class="back" href="#">${icon('back')}Volume index</a></article></div>`
}
