import {bleach,power,loads,pantry} from './math.js'
import {read,save,escape} from './storage.js'

const number=(name,label,value,min=1,max=365,step=1)=>
  `<label>${label}<input name="${name}" type="number" required min="${min}" max="${max}" step="${step}" value="${value}" inputmode="${step===1?'numeric':'decimal'}"></label>`
const select=(name,label,items)=>`<label>${label}<select name="${name}">${items.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`
const days=number('days','Days',14)
const format=n=>n.toLocaleString('en-US',{maximumFractionDigits:2})
const timer=(name,label)=>`<div class="actions"><button class="primary" data-start="${name}">${label}</button><button data-stop="${name}">Reset</button><b data-time="${name}"></b></div>`
const calculators={
 treat:{
  fields:number('amount','Whole units',1,1,100)+select('unit','Volume',[['gal','US gallons'],['L','Liters']])+select('clarity','Clarity',[[0,'Clear'],[1,'Cloudy / very cold']])+select('strength','Bleach',[[6,'6%'],[8.25,'8.25%']]),
  calc:({amount,unit,strength,clarity})=>{
    const dose=bleach(+amount,unit,+strength,+clarity)
    if(!dose)return 'Use whole units only.'
    return `<strong>${dose.drops} drops${dose.tsp?' OR '+dose.tsp+' tsp':''}</strong> of ${strength}% for ${amount} ${unit}. ${+clarity?'Double dose included.':''} ${unit==='L'?'Treat in separate 1 L batches of '+(+clarity?4:2)+' drops each.':''} Use a clean dropper. Stir well and wait 30 minutes.`
  }
 },
 store:{
  fields:number('people','People',4,1,100)+days+number('container','Jug size (gal)',5,.25,500,.25),
  calc:({people,days,container})=>{
    const n=people*days
    return `<strong>${format(n)} gal minimum total</strong> · ${Math.ceil(n/container)} full jugs. Example split — ${n/2} gal for drinking and ${n/2} gal for cooking and basic hygiene. A larger 2 gal/person/day reserve takes ${Math.ceil(2*n/container)} jugs (${2*n} gal).`
  }
 },
 food:{
  fields:number('adults','Adults',2,0,100)+number('kids','Kids',2,0,100)+days,
  calc:({adults,kids,days})=>{
    const {daily,total,lbs}=pantry(adults,kids,days)
    return daily?`<strong>${format(daily)} kcal/day · ${format(total)} kcal total</strong><br>Dry rice ${lbs[0]} lb · Dry beans ${lbs[1]} lb · Oats ${lbs[2]} lb · Fats (oil) ${lbs[3]} lb`:'Add at least one person.'
  }
 },
 power:{
  before:'<strong>Loads · running / starting watts</strong>'+loads.map(([name,w,s],i)=>`<label class="task"><input type="checkbox" name="load" value="${i}" ${[0,5,6].includes(i)?'checked':''}><span>${name}</span>${w} / ${s} W</label>`).join(''),
  fields:number('hours','Run hours/day',8,.5,24,.5)+number('rate','Gas gal/hour',.5,.01,20,.01)+number('wh','Usable AC Wh',1000,1,1000000),
  calc:({hours,rate,wh},data)=>{
    const chosen=data.getAll('load').map(i=>loads[i])
    const p=power(chosen,+hours,+rate,+wh)
    return `<strong>${format(p.running)} W running · ${format(p.staggered)} W staggered start</strong><br>${format(p.simultaneous)} W if all start together. Generator fuel ≈ ${format(p.fuel)} gal/day at your rate. ${p.running?'Battery ≈ '+format(p.batteryHours)+' hours at continuous load.':'Select a load for battery runtime.'}${data.getAll('load').includes('7')?'<aside>Space heater draws 1,500 W continuously. Avoid on backup power. Never use a power strip or extension cord with a heater.</aside>':''}`
  }
 }
}
const clocks={chlorine:[1800,'Bleach'],repeat:[900,'Recheck'],boil:[60,'Boil']}
export const widgets={
 treat:timer('chlorine','Start 30 min')+'<p>Check for a faint chlorine smell. If absent, repeat the same dose once and wait 15 more minutes. If still absent, switch sources.</p>'+timer('repeat','Start 15 min'),
 boil:timer('boil','Start 1 min boil')
}
const rallyFields=['Meeting point outside home','Backup outside neighborhood','Out-of-area contact','Contact phone','School pickup & authorized adults','Radio channel & check-in time','Alternate routes / notes']
export function mount(el,kind){
  const spec=calculators[kind]
  if(spec){
    el.innerHTML=(spec.before||'')+'<div class="fields">'+spec.fields+'</div><output aria-live="polite"></output>'+(widgets[kind]||'')
    const fields=el.querySelectorAll('input,select')
    const prev=read('form-'+kind,[])
    fields.forEach((f,i)=>{if(prev[i]!==undefined){if(f.type==='checkbox')f.checked=prev[i];else f.value=prev[i]}})
    el.oninput=()=>{
      const data=new FormData()
      fields.forEach(f=>{if(f.type!=='checkbox'||f.checked)data.append(f.name,f.value)})
      const valid=Array.from(fields).every(f=>f.validity.valid)
      el.querySelector('output').innerHTML=valid?spec.calc(Object.fromEntries(data),data):'Check amounts and allowed increments. Use whole units for water treatment.'
      if(valid)save('form-'+kind,Array.from(fields,f=>f.type==='checkbox'?f.checked:f.value))
      el.querySelectorAll('[data-start]').forEach(b=>b.disabled=!valid)
    }
    el.oninput()
  }else if(kind==='rally'){
    const record=read('rally',[])
    el.innerHTML=rallyFields.map((field,i)=>`<label>${field}<input autocomplete="off" maxlength="250" value="${escape(record[i]||'')}"></label>`).join('')+'<small role="status">Auto-saves on this device only.</small>'
    el.oninput=()=>{el.querySelector('small').textContent=save('rally',Array.from(el.querySelectorAll('input'),i=>i.value))?'Saved on this device ✓':'Unable to save'}
  }else el.innerHTML=widgets[kind]||''
  el.querySelectorAll('[data-start]').forEach(b=>{
    const name=b.dataset.start
    b.onclick=()=>{
      const batch=kind==='treat'?el.querySelector('output').textContent.split('. ')[0]:''
      save(name,{end:Date.now()+clocks[name][0]*1000,batch})
      tick()
    }
    el.querySelector('[data-stop="'+name+'"]').onclick=()=>{save(name,null);tick()}
  })
}
export function tick(){
  let html=''
  for(const [key,[seconds,label]] of Object.entries(clocks)){
    const clock=read(key,null)
    const left=clock?Math.max(0,Math.ceil((clock.end-Date.now())/1000)):seconds
    const time=left?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'Time up · check batch'
    if(clock)html+=`<a href="#water/${key==='boil'?1:0}">${label} · ${time} ${escape(clock.batch)}</a>`
    const display=document.querySelector('[data-time="'+key+'"]')
    if(display){
      display.textContent=time
      display.parentElement.querySelector('[data-start]').hidden=!!clock
      display.parentElement.querySelector('[data-stop]').hidden=!clock
    }
  }
  const area=document.querySelector('#running')
  if(area.innerHTML!==html)area.innerHTML=html
}
