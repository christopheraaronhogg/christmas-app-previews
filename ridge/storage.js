const memory=new Map()
export function read(key,fallback){
  if(memory.has(key))return memory.get(key)
  try{return JSON.parse(localStorage.getItem('ridge:'+key)) ?? fallback}
  catch{document.querySelector('#storage').hidden=false;return fallback}
}
export function save(key,value){
  memory.set(key,value)
  try{localStorage.setItem('ridge:'+key,JSON.stringify(value))}
  catch{document.querySelector('#storage').hidden=false;return false}
  return true
}
export function escape(text){
  return String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
}
