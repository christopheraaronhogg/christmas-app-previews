// EPA table uses separate liter and gallon rows. Its spoon measures are
// published alternatives, not a universal drops-per-teaspoon conversion.
export function bleach(amount, unit, strength, cloudy) {
  if (!Number.isInteger(amount) || amount < 1 || amount > 100 ||
      !['gal','L'].includes(unit) || ![6,8.25].includes(strength)) return null
  const factor = cloudy ? 2 : 1
  const rate = unit === 'L' ? 2 : strength === 6 ? 8 : 6
  const spoons = strength === 6 ? {2:['¼','½'],4:['⅓','⅔'],8:['⅔','1⅓']} :
                                {2:['⅛','¼'],4:['¼','½'],8:['½','1']}
  return {drops: amount * rate * factor, tsp: unit === 'gal' ? spoons[amount]?.[factor-1] : undefined}
}

export const loads = [
  ['Fridge',150,900],['Chest freezer',200,1200],['CPAP',60,60],
  ['Sump pump',800,2000],['Well pump',1000,3000],['LED lights',30,30],
  ['Phone / radio charger',20,20],['Space heater',1500,1500]
]
export function power(selected, hours, rate, usableWh) {
  let running=0, simultaneous=0, extra=0
  for (const [,watts,start] of selected) {
    running += watts
    simultaneous += start
    extra = Math.max(extra,start-watts)
  }
  return {running, simultaneous, staggered:running+extra, fuel:hours*rate,
    batteryHours:running ? usableWh/running : 0}
}

export function pantry(adults,kids,days){
  const daily=adults*2000+kids*1400
  const total=daily*days
  const lbs=[.4/1650,.25/1500,.2/1700,.15/4000].map(n=>Math.ceil(total*n*10)/10)
  return {daily,total,lbs}
}
