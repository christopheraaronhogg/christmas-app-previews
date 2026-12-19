import {escape} from './storage.js'
import {calendar} from './family.js'

const normalize=text=>text.toLowerCase().replace(/['’]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
export function indexEntry({path,label,name,section='',parts}){
 const text=parts.join(' ').replace(/\s+/g,' ')
 return {path,label,name,section,text,heading:normalize(name),body:normalize(text),context:normalize(section+' '+label)}
}

function calendarMonth(terms){
 const month=calendar.findIndex(([name])=>terms.some(t=>t.length>=3&&name.toLowerCase().startsWith(t)))
 if(month>=0)return month
 const scores=calendar.map(row=>terms.filter(t=>normalize(row.slice(1).join(' ')).includes(t)).length)
 return Math.max(...scores)?scores.indexOf(Math.max(...scores)):-1
}

export function search(q,index){
 const phrase=normalize(q)
 const terms=phrase?phrase.split(' '):[]
 const hits=[]
 if(terms.length){
  for(const doc of index){
   const {heading,body,context}=doc
   if(!terms.every(t=>heading.includes(t)||body.includes(t)||context.includes(t)))continue
   let score=heading===phrase?100:heading.includes(phrase)?50:body.includes(phrase)?20:0
   if(score===20&&body.indexOf(phrase)!==body.lastIndexOf(phrase))score+=3
   if(score&&/^[a-z]/.test(doc.path))score+=4
   for(const t of terms)score+=heading.includes(t)?6:body.includes(t)?2:0
   hits.push({doc,score})
  }
 }
 // Derive match positions in the original text, including punctuation in references.
 const patterns=terms.map(t=>[...t].join("['’]?"))
 const exact=new RegExp(patterns.join('[^\\p{L}\\p{N}]+'),'iu')
 const any=new RegExp(patterns.join('|'),'igu')
 function mark(str){
  let html='',offset=0
  for(const match of str.matchAll(any)){
   html+=escape(str.slice(offset,match.index))+'<mark>'+escape(match[0])+'</mark>'
   offset=match.index+match[0].length
  }
  return html+escape(str.slice(offset))
 }
 const results=hits.sort((a,b)=>b.score-a.score).map(({doc})=>{
  const {label,name,section,text}=doc
  let path=doc.path
  if(path==='food/1'){
   const month=calendarMonth(terms)
   if(month>=0)path+='/'+month
  }
  const match=text.search(exact)
  const start=Math.max(0,(match>=0?match:text.search(any))-56)
  const end=start+190
  return `<a class="hit" href="#${path}"><div class="label">${mark(label)}</div>
   <h3>${section?mark(section)+' · ':''}${mark(name)}</h3>
   <small>${start?'…':''}${mark(text.slice(start,end))}${end<text.length?'…':''}</small></a>`
 }).join('')
 return '<div class="read"><h2 class="section" role="status">'+hits.length+' matches</h2>'+(results||'<p>Try a shorter word, channel or county code.</p>')+'</div>'
}
