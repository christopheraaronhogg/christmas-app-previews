// Focus on a single tying action in each schematic. A dark gap marks an overpass.
const knots=[
 ['Bowline','Fixed loop for a tarp corner','Form a small eye with the tail crossing on top, leaving plenty of rope for the big loop.','Bring the tail up through the eye, behind the standing line and back down through the eye.','Hold tail and big loop together and pull the long line. The tail should finish inside the loop.',
 'M117 8V65C117 114 48 82 79 52C107 27 162 84 201 111C250 145 279 65 205 52','M201 111C165 86 126 55 107 50','M205 52Q167 36 96 66'],
 ['Clove hitch','Quick temporary attachment to a pole under steady tension','Wrap once around the pole and cross the standing part to make an X on the front.','Wrap around again in the same direction. Tuck the tail under the diagonal at the front.','Pull the two ends apart. Back up with a half hitch and check often for rolling or slipping.',
 'M54 119L122 22Q140 3 159 22L196 108Q213 130 228 103L258 18','M159 22L196 108','M220 110L139 35',true],
 ['Taut-line hitch','Adjustable tent guyline','Take the free end around the stake and return alongside the long line.','Make two turns around the long line inside the loop, working toward the stake.','Cross outside those turns and add one more half hitch in the same wrapping direction. Dress snug. Slide unloaded, then test for slip.',
 'M14 53H254C314 53 291 114 255 114H194Q178 114 178 72C178 20 151 20 151 58L158 78Q165 89 174 74','M178 70C178 20 151 20 151 58','M145 79C155 14 118 15 118 57Q118 84 87 76'],
 ['Trucker’s hitch','Tension a ridgeline between sound anchors','Tie one end to the first anchor. Make a fixed midline loop such as a figure-eight on a bight short of the far anchor.','Pass the tail around the far anchor, back through the loop and pull toward the anchor to tension.','Pinch to hold. Finish with two half hitches around the tensioned strands. Avoid overtightening.',
 'M10 39H92C172 120 166 11 92 39L258 37C300 37 300 91 258 91H165','M92 39Q117 65 132 62','M165 91C112 91 108 49 138 49L244 65'],
 ['Square knot','Bundle a rolled blanket with equal cord ends','Cross right end over left and tuck it under.','Now cross the end on the left over the right and tuck it under.','Draw all four strands tight. Ends lie beside their own standing parts. Never join load-bearing ropes with this knot.',
 'M24 28C96 28 207 126 209 57Q210 12 135 54L21 110','M85 91L158 44','M294 27C240 27 99 118 109 56Q115 20 161 55L294 108'],
 ['Figure-eight loop','Fixed equipment loop on a doubled section','Fold a long bight (a U of doubled rope). Treat it as a single end.','Cross the bight over the standing pair to form an eye. Sweep it all the way behind the pair.','Bring the bight back through the first eye. Straighten parallel strands into an eight and snug each strand.',
 'M22 39C88 39 156 122 199 79C246 26 170 16 128 64C83 115 56 78 82 50Q111 20 153 65L226 102Q286 127 285 84Q284 55 208 61','M116 76L145 49','M208 61L177 61']
]
function diagram([name,,,,,rope,top,tail,pole]){
 const line=(d,color,width)=>`<path d="${d}" stroke="${color}" stroke-width="${width}"/>`
 return `<svg class="diagram" viewBox="0 0 320 134" role="img" aria-label="${name} tying detail" stroke-linecap="round" fill="none">
 ${pole?'<rect x="108" y="5" width="123" height="124" rx="10" stroke="var(--line)" fill="var(--bg)"/>':''}
 ${line(rope,'currentColor',6)}${line(tail,'var(--bg)',11)}${line(tail,'var(--ink)',5)}
 ${line(top,'var(--bg)',11)}${line(top,'currentColor',6)}</svg>`
}
export const fieldcraft=knots.map(k=>[k[0],'<strong>'+k[1]+'</strong>'+diagram(k)+'<small>Shape study · lighter strand shows the working end. Follow the steps for all turns.</small><ol>'+k.slice(2,5).map(s=>'<li>'+s+'</li>').join('')+'</ol><p>Leave a generous tail and test at ground level. Utility knots only. Never use for climbing, rescue or supporting people.</p>'])
fieldcraft.push(
 ['Tarp & ridge-line shelters','<aside>Check for dead overhead limbs, runoff channels, floodplain rises and downed wires. A tarp offers no protection from tornadoes or lightning. Move to a substantial building.</aside>'+
 '<h3>A-frame · rain</h3><p>Choose two healthy trees on well-drained ground. Protect bark with broad straps. Secure a low ridgeline and tension with a trucker’s hitch. Center the tarp over it. Stake opposite corners out evenly with taut-line hitches. Keep edges low toward the wind and leave both ends ventilated. Fold groundsheet edges under to avoid collecting water.</p>'+
 '<h3>Lean-to · windbreak</h3><p>Fasten the high edge to the line. Stake the opposite edge low into prevailing wind so the opening faces away. Brace side edges and mark lines for visibility. Recheck after wet cord stretches.</p>'+
 '<h3>Indoor micro-shelter</h3><p>Use an ordinary ventilated tent on insulated pads in a small room. Keep air vents and escape paths clear. No burners, lamps with flames or heaters inside. See the <a href="#threats/2">ice storm plan</a>.</p>'],
 ['Wet-wood firecraft','<aside>Outdoors only where legal. Check local burn bans and wind. If conditions or permission are uncertain, skip the fire. Keep water and a shovel ready.</aside>'+
 '<ol><li>Use an established fire ring away from roots, brush, tarps and overhanging branches. Gather permitted dead twigs held above damp ground. Avoid unstable standing deadwood and never fell a snag.</li><li>Sort tinder, matchstick twigs, pencil sticks and larger splits under dry cover away from flame. Look inside downed pine for resinous fatwood or shred loose dead cedar bark. Never strip living trees.</li><li>Split to expose a dry core. On a stable support carve thin attached curls away from your body to make feather sticks. Use a noncombustible wind shield with airflow. Never add gasoline.</li><li>Light tinder beneath a loose cone of small twigs. Feed gradually as wood catches. Keep children back and assign a continuous watch.</li><li>Drown embers, stir through ash, drown again and verify everything is cold before leaving or sleeping.</li></ol>']
)
