import {fieldcraft} from './knots.js'
import {checklists,calendar} from './family.js'

export const chapters=[
 ['threats','Local threats','Know the risks for Jonesboro and Craighead County.'],
 ['water','Water','Find, treat, store, and manage safe water.'],
 ['radio','Radio & comms','Stay informed and in touch when networks are down.'],
 ['food','Food & garden','Build a resilient food supply at home.'],
 ['power','Off-grid power','Generate, store, and use power independently.'],
 ['aid','First aid','Be ready to assess, treat, and stabilize common injuries.'],
 ['craft','Fieldcraft','Practical outdoor skills for self-reliance and safety.'],
 ['family','Family checklists','Simple, practical checklists to get your household ready.']
]
const warn=s=>'<aside>'+s+'</aside>'
const steps=(...items)=>'<ol>'+items.map(i=>'<li>'+i+'</li>').join('')+'</ol>'
const tool='<section class="tool"></section>'
const head=(title,body)=>'<h3>'+title+'</h3><p>'+body+'</p>'
const co='Generators outdoors only, at least 20 ft from homes and openings, downwind with exhaust facing away from buildings. Never in a garage, carport, porch or tent. Use battery CO alarms on every level and outside sleeping areas.'
const poison='<a href="tel:18002221222">1-800-222-1222</a>'
export function guide(data){
 const {region:r,radio:{noaa:n,amateurRepeaters},seismic:s,waterDisinfection:w,wildEdiblesAndHazards:h}=data
 const hemlock=['Water hemlock · Cicuta maculata',warn('<strong>Possible ingestion? Call 911 immediately.</strong> '+h.waterHemlock.warning)+
 steps('Spit out fragments. Give nothing by mouth. Call Poison Control '+poison+' after dispatching help.',
 'During a seizure, clear nearby objects, protect the head and time it. Turn onto the side if safe. Never restrain or put anything in the mouth.',
 'Check breathing. If unresponsive and not breathing normally, follow dispatcher CPR instructions.')]
 return {
 threats:[
 ['Dixie Alley tornadoes',warn('<strong>Warning or approaching funnel — shelter now.</strong> Get below ground or into a small windowless interior room on the lowest safe floor of a sturdy building. Crouch low. Shield head and neck with arms and thick padding.')+
 head('Before the sirens','A watch means get ready. Leave a mobile home for a prearranged sturdy shelter early. Bring pets in carriers. Keep helmets and sturdy closed shoes for everyone in the safe room with a whistle, headlamp, radio and blankets. Never delay shelter to find gear.')+
 steps('Put as many walls as possible between you and outside. Avoid rooms under heavy appliances. Leave windows alone. Highway overpasses are dangerous.',
 'Listen to <a href="#radio/0">WXJ51 · 162.550 MHz</a> with SAME 005031 and a second warning source. Keep alerts loud overnight. Wait for the all-clear. More storms may follow.',
 'Account for everyone. Avoid damaged buildings, flooded roads and sagging limbs. Treat every downed line, wet surface or fence touching it as live. Stay well away and call 911 and the utility.')+
 head('Chain saw cleanup','Leave hung trees, loaded limbs and anything near lines to professionals. Trained operators only — helmet, eye and ear protection, gloves, chaps and boots. Clear bystanders and an escape path. Use both hands below shoulder level and keep the bar tip clear.')],
 ['New Madrid earthquake',warn('<strong>Drop, cover and hold on.</strong> Get on hands and knees, protect head and neck under a solid table and hold its leg. Stay inside, away from windows. No doorways or running outside.')+
 steps('In bed, stay and cover your head with a pillow. In a wheelchair, lock wheels, bend forward and cover. Outdoors move to open ground. Driving, stop clear of bridges, poles and wires and stay buckled.',
 'Expect aftershocks. Put shoes on. Check injuries, then exit damaged structures by stairs when safe. If trapped, cover your mouth and tap or whistle rather than stirring dust.',
 'Gas odor, hissing or broken pipe? Leave without flames, switches or phone use inside. Call from outside. Only shut off if trained and safe under utility guidance. Let the utility restore service.',
 'Check for broken supply and sewer lines. Stop using affected water and toilets. Use sealed reserves until cleared. Text the rally contact and check official road closures before moving.')+
 head(s.zone,s.geology+' Avoid steep loess bluffs and road cuts where shaking may release slides.')+
 head('Delta liquefaction',s.liquefaction+' '+s.bridges+' An intact span can hide a dropped approach. Mark two high-ground options on a paper map and turn back at pavement gaps, tilted piers or fresh sand vents.')],
 ['Ice storms · 2009-style outages',head('Before freezing rain','Plan for weeks without power and blocked roads. Charge batteries, fill food-grade jugs and arrange a warm destination for anyone dependent on electric heat or medical equipment. Park away from trees and wires.')+
 head('Protect pipes','Disconnect hoses and insulate exposed pipes. Locate the water shutoff. Open sink cabinets after moving cleaners away from kids. If service and drainage work, let vulnerable faucets trickle. If frozen, leave tap open and warm accessible pipe gently with warm towels. Never use flame. Shut water off for leaks and call a plumber.')+
 head('Tent inside a room','Choose a small interior room away from icy branches. Insulate the floor with pads, layer dry clothing and sleeping bags, and pitch a ventilated tent away from exits and heat. Keep infants on a separate firm flat sleep surface without loose bedding. Move to a warming center early.')+
 warn('Never heat with an oven, grill, camp stove or candles. Plug approved electric space heaters directly into wall outlets, at least 3 ft from fabrics and children. Switch off before sleep or leaving. '+co)],
 ['Delta heatwaves · grid-down cooling',warn('Confusion, collapse or seizure in heat? <a href="#aid/3">Call 911 and cool immediately.</a>')+
 steps('Move older adults, infants and people with chronic illness to air conditioning early. Plan a second cooling site before roads or fuel become a problem. Never leave anyone in a parked car.',
 'Shade east windows before morning and west windows by noon. Shut out hotter air, then cross-ventilate when outside is cooler and safe. Move activity to dawn.',
 'Wet skin and clothing with cool water. High Delta humidity slows evaporation. Use cool showers or wet cloths and relocate if still hot. Don’t depend on fans in high heat.',
 'Drink regularly while alert. Eat normal meals and use balanced electrolyte drinks during prolonged heavy sweating. Avoid salt tablets and alcohol. Follow clinician advice for fluid restrictions. Pair up for checks.')],
 ['Extended grid-down timeline',
 head('First 1 hour · stabilize','Check injuries, fire, CO and wires. Start battery support for medical devices and arrange transport before reserves run out. Note outage time on the fridge. Keep doors closed. Gather everyone, turn off stove and unplug sensitive loads. Check weather radio.')+
 head('First 24 hours · inventory','Text the out-of-area contact. Log potable gallons, medications, ice and fuel. Use coolers early. Check <a href="#food/2">food temperatures</a>. Set up a soap and safe-water handwash station. Keep waste sealed away from water and follow county sanitation notices.')+
 head('First 7 days · set a routine','Assign morning and evening radio, battery, temperature and neighbor checks. Log each jug opened. Separate raw and ready-to-eat food. Restock from official distribution points before supplies run low. Keep one route and fuel reserve for evacuation.')+
 head('30+ days · reassess','Compare daily usage to replenishment. Rotate cooking and child care, coordinate prescription refills and laundry, maintain filters and engines per manuals. Revisit relocation daily. Leave early for loss of safe water, shelter, sanitation or essential care. Follow evacuation orders immediately.')]
 ],
 water:[
 ['Water treatment · bleach calculator',warn('<strong>Germs only.</strong> For suspected chemical, fuel or agricultural contamination, find another source. Follow local advisories. Use bottled water or boil when possible. Chlorine alone is unreliable against parasites such as Cryptosporidium.')+
 '<p>'+w.bleachRules+' Check the label for disinfection use and concentration. Never mix with cleaners.</p>'+
 '<p>Let cloudy water settle. Pour off the top through clean cloth or a coffee filter. Double for cloudy, colored or very cold water using the selector. Reject unusual color or odor.</p>'+tool+
 '<small>EPA emergency table · 8 drops at 6% or 6 at 8.25% per clear gallon. Spoon alternatives only for 2, 4 or 8 gal. CDC also publishes a general 5–9% table. Follow one method throughout. Timers are visual and use the device clock.</small>','treat'],
 ['Rolling boil · 1-minute timer','<p>Settle and pre-filter cloudy water. Bring to a full rolling boil that stirring won’t stop. Start the timer now. If the boil stops, restart it.</p>'+tool+
 '<p>At Jonesboro elevation boil for at least 1 minute. Above 5,000 ft use 3 minutes under EPA guidance. Cool naturally under cover. Store in sanitized, capped jugs and pour without dipping. Use treated water for ice, brushing teeth, preparing food and washing dishes.</p>','boil'],
 ['Family water storage calculator',tool+'<p>CDC baseline — at least 1 gallon per person daily for drinking, cooking and sanitation. Store at least 3 days, ideally 2 weeks. The split is for planning only. Never restrict drinking to it. Add more for heat, illness, pregnancy, nursing and pets.</p>'+
 head('Rotate and protect','Use sealed bottled water first. Clean and sanitize food-grade jugs before filling from safe tap water. Never reuse chemical containers. Date and replace home-filled water every six months. Store cool, dark and off the floor away from fuels.'),'store'],
 ['Water finder · runoff, springs & rain',warn('<strong>Skip Delta ditches and ponds near rice, soybeans and cotton.</strong> Spray and runoff may carry pesticides or herbicides. Boiling and bleach cannot clear chemical pollution. Sediment pre-filtering followed by activated carbon can reduce specific chemicals only with a filter certified for them. It cannot establish that unknown runoff is safe.')+
 head('Start at home','Use sealed reserves, ice made before contamination or official distribution. A flooded well needs professional disinfection and testing. Do not open a hot or energized water tank.')+
 head('Crowley’s Ridge catchment','Keep rain systems separate from plumbing. Screen debris, divert the first flush, cover the barrel and prevent mosquito entry. Roof metals, droppings and smoke can contaminate even clear rain. Reserve untested catchment for non-drinking chores such as toilet flushing if sewers work.')+
 head('Upland spring check','Look uphill for livestock, septic systems, spraying and flood debris. Reject suspect sites. Clear flowing water can carry germs and dissolved chemicals. Prefer a protected source with current testing. Carry raw water separately and treat microbial risk before drinking.')]
 ],
 radio:[
 ['NOAA Weather Radio · WXJ51','<div class="panel"><strong>'+n.frequencyMHz+' · '+n.callsign+'</strong><br>'+n.transmitterLocation+'<br>Craighead County SAME <strong>'+n.craigheadSameCode+'</strong></div>'+
 steps('Install fresh backup batteries. Tune Weather Band to 162.550 MHz. Move for the clearest voice signal.',
 'In SAME location setup choose single county and enter all six digits, including both leading zeros. Add travel counties in multiple mode only where broadcast.',
 'Enable the audible alert, check volume from bedrooms and confirm reception during a routine test. Keep a second alert method. This manual receives no live warnings.')],
 ['County SAME directory · AR / MO','<p>Craighead and 12 nearby counties. A code does not guarantee WXJ51 coverage. Verify the transmitter serving each destination.</p><label>Filter county or code<input id="county" type="search"></label><table><thead><tr><th>County</th><th>SAME</th></tr></thead><tbody>'+n.neighborSameCodes.map(c=>'<tr><td>'+c.county+'</td><td>'+c.code+'</td></tr>').join('')+'</tbody></table><small id="countyStatus"></small>'],
 ['Amateur repeaters · Skywarn & ARES','<p>Listen on output. Input and PL tone are for licensed amateur operators. Confirm current net and tone locally. Repeaters may lose power.</p>'+amateurRepeaters.map(a=>head(a.callsign+' · '+a.output,a.role+'<br>Input '+a.input+' · PL '+a.tone)).join('')+
 '<p>Listen before transmitting. Give your call sign, precise location, time, observed conditions and assistance needed. Leave pauses for urgent traffic.</p>'],
 ['FRS / GMRS · 3-3-3 check-ins',head('Channel 3 · 462.6125 MHz','Every 3 hours on local clock time, listen on channel 3 for 3 minutes — midnight, 3, 6, 9, noon, 3, 6 and 9. Agree in advance. This family convention has no guaranteed monitor.')+
 steps('Shared simplex channels 1–7 and 15–22 use 462 MHz. Channels 8–14 use 467 MHz at low power. Certified FRS radios are license-free in the US. GMRS transmission requires a license.',
 'Use simplex, turn privacy codes off on both ends and test before leaving. Codes only filter what you hear. Anyone can listen.',
 'Hold the antenna upright, move clear of metal and use safe high ground. Ridge folds block signals. Open Delta fields help line of sight but trees, buildings and low ditches reduce range. Stay sheltered during storms.',
 'Say who, where, status, destination and next check. If missed, retry from a safe spot and send a short text to the contact. Follow the rally plan. Call 911 directly for emergencies.')],
 ['Family rally & out-of-area contact card','<p>Agree on safe locations, then copy to paper and other phones. This stays in this browser’s localStorage. Anyone with device access may see it. Clearing site data removes it.</p>'+tool,'rally']
 ],
 food:[
 ['Family food & calorie planner',tool+head('Planning assumptions','2,000 kcal per adult and 1,400 per child daily as examples. Adjust to age, activity, medical needs and package labels. Calorie shares are 40% rice, 25% beans, 20% oats and 15% oil at roughly 1,650 / 1,500 / 1,700 / 4,000 kcal per pound. Weights round up to tenths.')+
 '<p>This is a staple estimate, not a complete diet. Add canned proteins, fruit, vegetables, infant supplies and familiar no-cook foods. Count cooking fuel and safe water. Keep ready-to-eat cans and a manual opener for outages.</p>','food'],
 ['Jonesboro planting calendar · MP422',head('USDA Zone '+r.usdaZone,'Last spring frost '+r.lastSpringFrost+' · First fall frost '+r.firstFallFrost+' · '+r.growingSeasonDays+' growing season.')+
 '<p>Approximate Craighead County windows adapted from U of A Extension MP422 and local notes. Adjust for wet soil, late freezes, variety and days to maturity. Start tender crops after frost in warm soil.</p>'+tool,'calendar',calendar.flat().join(' ')],
 ['Food preservation & outage timeline',warn('Keep doors shut. An unopened refrigerator buys about <strong>4 hours</strong>, a full freezer <strong>48 hours</strong> and half-full about <strong>24 hours</strong>. Move perishables to ice at 40°F or below before time runs out.')+
 '<p>After 4 hours without power or a safe cold source, discard refrigerated perishables. Discard perishables above 40°F for 2 hours, or 1 hour above 90°F. Frozen food with ice crystals or still at 40°F or below can be cooked or refrozen. Never taste to check safety.</p>'+
 head('Canning · prevent botulism','Use a tested USDA or Extension recipe with exact jar size, acidity, altitude, time and pressure. Water-bath only tested high-acid or properly acidified foods, including tomatoes acidified as directed. Low-acid meat, beans, corn and vegetables MUST use a pressure canner. A multicooker is no substitute. Discard suspect, bulging, leaking or spurting jars without tasting.')+
 head('Dehydrating & dry-pack','Use tested food-specific temperatures. Cool fully and check for condensation before sealing. For long storage, seal commercially dry low-moisture staples such as white rice in food-grade mylar with correctly sized oxygen absorbers inside pest-proof buckets. Never use absorbers with moist foods. Label and rotate oldest first.')+
 head('Root cellar','Cure sound crops according to type. Store Irish potatoes cool and dark, separate from onions. Sweet potatoes and winter squash need warmer frost-free, ventilated storage. Inspect weekly and remove rot.')],
 ['Crowley’s Ridge wild edibles',warn(h.foragingRule+' Avoid runoff and flood deposits. These seasonal notes cannot establish identification. Never taste-test unfamiliar plants.')+
 h.crowleysRidgeEdibles.map((p,i)=>head(p.name+' · '+p.season,p.note+' '+['Discard moldy or fouled fruit.','Avoid look-alike moonseed vines.','Wear gloves to remove staining hulls. Reject moldy kernels.','Eat ripe flesh only. Discard skin and seeds.','Rule out toxic buckeyes before collecting.','Strip off stems. Avoid pokeweed and all uncertain clusters.'][i])).join('')],
 hemlock
 ],
 power:[
 ['Generator & battery wattage calculator',warn(co)+tool+
 '<p>Illustrative loads only. Check nameplates, voltage, motor starting requirements, inverter surge duration and circuit ratings. Staggered peak adds the largest single start increment. Automatic motors may overlap. Never count on manual sequencing alone.</p>'+
 '<p>Enter usable watt-hours after inverter losses and the manufacturer’s gal/hour at your expected load. Actual cycling, temperature, altitude and humidifier use change runtime. Confirm CPAP compatibility and maintain a separate medical backup.</p>','power'],
 ['Run cycles & fuel planning',head('Measure before cycling','A possible charging window is 2–3 hours every 8 hours, or 6–9 hours/day. At the same burn rate, 8 running hours use one third of continuous fuel. This is arithmetic, not a refrigeration guarantee. A 5–6 hour gap can spoil food.')+
 steps('Use appliance thermometers. Keep the fridge at or below 40°F and freezer near 0°F. Transfer food to safe cold storage or supply continuous power if needed. Never interrupt essential medical loads or active flood pumps.',
 'Outdoors, inspect oil and cords. Start unloaded as directed. Add largest motor first, then lighter loads within limits. Charge battery packs while running. Disconnect loads before shutdown.',
 'Stop and cool completely before refueling. Record hours, gallons and maintenance. Store approved fuel cans outside living areas in a suitable detached, ventilated location away from ignition, heat and children. Follow local limits. Date stabilized fuel, review rotation at 6–12 months or sooner per label.')],
 ['Carbon monoxide & electrical safety',warn(co)+
 head('Alarm, headache, dizziness or nausea','Get everyone and pets into fresh air immediately. Call 911 from outside. Stay out until cleared. CO has no smell. Never run an engine inside even with doors open.')+
 steps('Keep generator dry on a level surface under an open-sided cover approved for the unit. Never handle plugs with wet hands or in standing water.',
 'Use intact outdoor-rated grounded cords sized for load and length. Keep connections dry. Never backfeed through a wall or dryer outlet. House connections require a qualified electrician and approved transfer equipment.',
 'Test smoke and CO alarms before use. Keep a fire extinguisher near an exit and escape routes clear.')]
 ],
 aid:[
 ['Severe bleeding',warn('<strong>Call 911 now.</strong> Spurting, pooling, continuous heavy flow or signs of shock are life-threatening. Use gloves or a barrier if available.')+
 steps('Expose the source. Press hard and steadily with gauze or clean cloth. Keep pressure without lifting to peek. Leave the original pad in place. Press around embedded objects without removing them.',
 'For life-threatening arm or leg bleeding only, use a commercial tourniquet promptly if trained or dispatcher-directed. Place 2–3 inches above the wound toward the torso, never on a joint or the wound. Tighten until bleeding stops. Secure, record the time and leave visible. Never loosen or remove it.',
 'If trained, pack a deep bleeding groin or shoulder wound, or limb wound without a tourniquet, tightly with gauze at the bleeding point. Maintain direct pressure. Never pack the chest or abdomen.',
 'Elevation does not replace pressure. Do not delay control to raise a limb or move a possible fracture. Keep the person warm and still, give nothing by mouth and watch breathing until EMS takes over.')],
 ['Burns',steps('Make the scene safe and stop the burning. Disconnect power before touching an electrical casualty. Call 911 for deep, extensive, encircling, electrical, chemical or explosive burns, burns to face, airway, hands, feet, groin or joints, smoke inhalation or breathing trouble. Also call for burns in very young or elderly people or those with medical conditions.',
 'For heat burns, remove nearby jewelry and loose clothing, leave anything stuck. Cool promptly under clean cool running water for 5–20 minutes. Keep the rest of the body warm.',
 'Cover loosely with a sterile nonstick dressing. No ice, butter, oils, creams or breaking blisters. Watch for chilling, especially with large burns.')],
 ['Oral rehydration solution · ORS',warn('<strong>1 liter safe water + 6 level teaspoons sugar + ½ level teaspoon salt.</strong> Measure exactly. Too much salt is dangerous.')+
 '<p>WHO emergency home mixture for diarrheal losses when commercial ORS is unavailable. Prefer packets mixed with the exact water volume on the packet. Stir until dissolved. Give frequent small sips to an alert person who can swallow. Continue breastfeeding. Keep covered and discard after 24 hours.</p>'+
 '<p>Seek care promptly for infants, persistent vomiting, bloody stool or little urine. Call 911 for confusion, severe weakness, fainting or inability to drink. Give nothing by mouth if consciousness is impaired.</p>'],
 ['Heat exhaustion vs. heatstroke',warn('<strong>Heatstroke — call 911 and cool now.</strong> Confusion, slurred speech, seizure or collapse with overheating is an emergency. Skin can be sweaty or dry. Give nothing to drink.')+
 steps('Move to shade or AC and remove excess clothing. Cool rapidly with cold-water immersion if safe with continuous support keeping the airway above water. Otherwise soak skin, fan and apply cold wet cloths, especially neck, armpits and groin.',
 'Stay with them. Monitor breathing. Follow dispatcher instructions. Do not wait for a temperature reading.')+
 head('Heat exhaustion','Heavy sweating, headache, nausea, cramps, dizziness and weakness while mentally clear. Stop work, cool in shade, loosen clothes and apply wet cloths. Sip cool water if fully alert. Seek medical evaluation. Escalate immediately if vomiting, worsening or not improving.')],
 ['Hypothermia & frostbite',warn('Shivering, fumbling, confusion, drowsiness or slurred speech after exposure — <strong>call 911</strong>. Shivering can stop as hypothermia worsens.')+
 steps('Handle gently. Move to shelter, remove wet layers and insulate above and below. Warm the torso first with dry blankets. Cover head and neck, leave face clear. No alcohol, rubbing or direct heat.',
 'Monitor for normal breathing. Follow dispatcher CPR instructions if unresponsive and not breathing normally.',
 'White, waxy, firm or numb skin suggests frostbite. Treat hypothermia first and seek urgent care. Protect loosely, separate digits, avoid walking on frozen feet. Never rub or use a stove. Only if care is delayed and refreezing impossible, warm in comfortably warm, never hot water.')],
 ['Venomous snakebite · Arkansas',warn('<strong>911 immediately.</strong> Do not drive yourself, chase or handle the snake, even dead. Do not wait for symptoms.')+
 head('Do','Rest with the bite supported in a neutral position of comfort. Loosely cover with a clean dry dressing. Mark swelling edge and time if possible.')+
 steps(...h.snakebiteProtocol.do)+warn(h.snakebiteProtocol.dont.join('. ')+'. Avoid aspirin and ibuprofen.')+
 h.venomousSnakes.map(a=>head(a.name,a.id)).join('')],
 ['Brown recluse spider',warn('Poison Control '+poison+' · Call 911 for trouble breathing, collapse or seizure.')+
 '<p>'+h.brownRecluse.firstAid+'</p><p>Get prompt medical evaluation, especially for children, worsening pain, fever, dark urine or spreading skin changes. Many infections resemble bites.</p>'+
 head('Prevention',h.brownRecluse.range+' '+h.brownRecluse.id+' Markings alone are unreliable. Shake out gear, wear gloves and avoid reaching blindly.')],
 hemlock
 ],
 craft:fieldcraft,
 family:checklists.map(([title,items],i)=>[title,tool,'kit'+i,items.join(' ')])
 }
}
