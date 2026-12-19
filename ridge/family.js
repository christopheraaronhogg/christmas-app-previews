import {read,save,escape} from './storage.js'

export const calendar=[
 ['January','Onions and early cabbage under lights','Protected salad greens only','Wait for workable soil','Overwintered kale and spinach under cover'],
 ['February','Broccoli, cabbage, peppers late','English peas, carrots, radishes, spinach when soil drains','Onion sets, early Irish potatoes in late February if workable','Protected greens'],
 ['March','Tomatoes, peppers and sweet potato slips','Carrots, English peas, spinach, radishes, Irish potatoes','Hardened cabbage, broccoli, onions','Early radishes, salad greens'],
 ['April','Winter squash, cucumbers in individual pots','Sweet corn in blocks, snap & pole beans, squash after soil warms','Tomatoes after frost, protect from cold nights','Spinach, lettuce, radishes'],
 ['May','Extra squash starts for gaps','Okra, southern peas / cowpeas, winter squash, cucumbers, sweet corn','Sweet potatoes from slips, tomatoes and peppers','Peas, broccoli, cabbage and early potatoes'],
 ['June','Fall tomatoes for July','Cowpeas, okra, beans and heat-tolerant squash','Last sweet potato slips early','Irish potatoes when tops die back, cucumbers, squash'],
 ['July','Fall broccoli and cabbage in a cool bright spot','Early fall sweet corn, bush beans, cucumbers and summer squash','Fall tomatoes with afternoon shade','Sweet corn, peppers, tomatoes and cowpeas'],
 ['August','Lettuce, kale, collards in shade','Early bush beans, fast cucumbers and summer squash, late turnips and mustard greens','Fall broccoli and cabbage','Okra, cowpeas, mature winter squash'],
 ['September','Protected lettuce starts','Kale, mustard greens, turnips, collards, spinach, lettuce and radishes','Greens and early fall brassicas','Sweet potatoes before frost, winter squash with hard rind'],
 ['October','Herbs under lights','Garlic cloves, spinach under cover','Protected lettuce','Remaining tender crops before frost, fall beans, greens and turnips'],
 ['November','Microgreens in clean trays','Late garlic if soil workable','Pause outdoor planting','Collards, kale and protected lettuce'],
 ['December','Order seed, test stored seed germination','Rest beds under mulch','Clean tools and plan rotations','Protected spinach and hardy greens']
]
export function plant(el,index=new Date().getMonth()){
 el.innerHTML='<div class="months">'+calendar.map(([month])=>'<button title="'+month+'">'+month.slice(0,3)+'</button>').join('')+'</div><div class="panel" aria-live="polite"></div>'
 const buttons=el.querySelectorAll('button')
 function show(i){
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',i===k))
  el.lastElementChild.innerHTML='<h3>'+calendar[i][0]+'</h3>'+['Start indoors','Direct-sow','Transplant','Harvest'].map((s,k)=>'<p><strong>'+s+'</strong> · '+calendar[i][k+1]+'</p>').join('')
 }
 buttons.forEach((b,k)=>b.onclick=()=>show(k))
 show(index)
}
export const checklists=[
 ['72-Hour Go-Bag',['3 days of drinking water and a safe refill plan','No-cook meals, snacks and manual opener','Prescriptions, glasses and medication list','First aid, gloves and emergency blanket','Headlamp, spare batteries and whistle','Weather radio and power bank with cables','Rain shell, dry socks and sturdy shoes','Paper map, rally card and spare keys','Cash and waterproof copies of IDs','Soap, wipes, hygiene supplies and trash bags','Pet food, leash and carrier']],
 ['2-Week Bug-In Home Supply',['14 gallons of water per person minimum plus extra for pets','Two weeks of shelf-stable food and manual opener','Water filter, clean dropper and fresh unscented bleach','Safe outdoor cooking plan and fuel','Fridge and freezer thermometers, cooler and ice','Medication refills and medical power backup','First aid, soap, toilet paper and trash bags','Battery CO and smoke alarms tested','Weather radio set to WXJ51 and batteries','Lanterns, power banks and charging schedule','Warm bedding, sleeping pads and room tent','Fire extinguisher, shutoff tools and work gloves','Paper contacts and evacuation routes']],
 ['Truck / Vehicle Storm & Winter Kit',['Maintain fuel reserve and check antifreeze','Spare tire, jack, tire gauge and jumper pack','Scraper, small shovel and traction material','Reflective vest, warning triangles and flashlight','Blankets, knit hats, gloves and dry boots','Water, snacks and essential medicines','First aid and seat belt cutter','Phone charger, battery radio and map','Check exhaust clear of snow and debris before starting outdoors']],
 ['Kids & Little Ones Comfort & Safety Kit',['Contact cards, current photo and caregiver pickup plan','Child-specific prescriptions and allergy instructions','Ready-to-feed formula, clean feeding supplies and familiar snacks','Diapers, wipes, rash cream and disposal bags','Clothes in current sizes and weather layers','Comfort toy, books, crayons and quiet games','Child ear protection and flashlight','Age-appropriate car seats and safe infant sleep space','Practice safe-room route and rally points together']]
]
export function kit(el,key){
 const base=checklists[+key.slice(3)][1]
 const state=read(key,{custom:[],checked:[]})
 const store=()=>save(key,state)
 function draw(){
  const all=[...base,...state.custom]
  el.innerHTML='<b role="status"></b><progress aria-label="Packed"></progress><div>'+all.map((item,i)=>`<div class="task"><label class="actions"><input type="checkbox" ${state.checked.includes(item)?'checked':''}><span>${escape(item)}</span></label>${i>=base.length?'<button type="button">Remove</button>':''}</div>`).join('')+'</div><form class="actions"><input aria-label="Custom family item" maxlength="160" placeholder="Custom family item" required><button class="primary">Add item</button></form><button>Reset checks</button>'
  function progress(){
   el.firstChild.textContent=state.checked.length+' of '+all.length+' packed'
   el.querySelector('progress').max=all.length
   el.querySelector('progress').value=state.checked.length
  }
  progress()
  el.querySelectorAll('.task').forEach((line,i)=>{
   const item=all[i]
   line.querySelector('input').onchange=e=>{
    state.checked=state.checked.filter(t=>t!==item)
    if(e.target.checked)state.checked.push(item)
    store();progress()
   }
   if(i>=base.length)line.querySelector('button').onclick=()=>{
    state.custom=state.custom.filter(t=>t!==item)
    state.checked=state.checked.filter(t=>t!==item)
    store();draw()
   }
  })
  const input=el.querySelector('form input')
  input.oninput=()=>input.setCustomValidity('')
  el.querySelector('form').onsubmit=e=>{
   e.preventDefault()
   const value=input.value.trim()
   if(!value||all.includes(value)){input.setCustomValidity('Enter a new item.');input.reportValidity();return}
   state.custom.push(value);store();draw();el.querySelector('form input').focus()
  }
  el.lastChild.onclick=()=>{if(confirm('Clear all checks in this kit? Custom items stay.')){state.checked=[];store();draw()}}
 }
 draw()
}
