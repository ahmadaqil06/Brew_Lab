import { changeDose, changeRatio, changeWater, stageTargets, icedSplit, coldBrewCalc, coldDripCalc, parseTime, fmtTime } from '../src/lib/calc.ts'
import { BUILTIN_RECIPES } from '../src/data/methods.ts'
const eq = (a:any,b:any,m:string)=>{ if (JSON.stringify(a)!==JSON.stringify(b)) { console.log('FAIL',m,a,b); process.exitCode=1 } else console.log('ok  ',m) }
const base = BUILTIN_RECIPES.find(r=>r.id==='v60-baseline')!
const t = (r:any)=>stageTargets(r,'percolation').filter(s=>s.cumulative!==null).map(s=>[s.cumulative,s.increment])
eq(t(base), [[45,45],[150,105],[250,100]], 'baseline 45/150/250 increments 45/105/100')
const d20 = changeDose(base,20); eq(d20.water, 333, 'dose 20 -> water 333')
eq(t(d20), [[60,60],[200,140],[333,133]], 'dose 20 stages scale')
const r15 = changeRatio(base,15); eq(r15.water, 225, 'ratio 15 lock dose -> 225')
const lw = {...base, lock:'water' as const}
eq(changeRatio(lw,15).dose, 16.7, 'lock water ratio 15 -> dose 16.7')
eq(changeDose(lw,20).ratio, 12.5, 'lock water dose 20 -> ratio 12.5')
eq(changeWater(base,300).ratio, 20, 'lock dose water 300 -> ratio 20')
eq(changeWater(lw,300).dose, 18, 'lock water water 300 -> dose 18')
const pct = {...base, bloomMode:'pct' as const}
eq(t(pct)[0], [45,45], 'bloom pct 18% of 250 = 45')
const ji = BUILTIN_RECIPES.find(r=>r.id==='japanese-iced-baseline')!
const s = icedSplit(ji); eq([s.hot,s.ice,s.finalTheoretical], [180,120,300], 'japanese iced split 180/120/300')
eq(stageTargets(ji,'japaneseIced').filter(x=>x.cumulative!==null).map(x=>x.cumulative), [50,117,180], 'iced stages on hot water')
const cb = coldBrewCalc(BUILTIN_RECIPES.find(r=>r.id==='cold-brew-baseline')!); eq([cb.yieldConc,cb.dilutionWater,cb.final], [750,750,1500], 'cold brew conc yield + 1:1')
const cd = coldDripCalc(BUILTIN_RECIPES.find(r=>r.id==='cold-drip-baseline')!); eq([cd.prewetG, cd.gPerMin, Math.round(cd.minutes)], [50,3,150], 'cold drip 450g @3g/min = 150 min')
eq([parseTime('2:30'),parseTime('1:00:00'),parseTime('45'),parseTime('x')],[150,3600,45,null],'parseTime')
eq([fmtTime(195),fmtTime(50400)],['03:15','14:00:00'],'fmtTime')
eq(changeDose(base,0).water, 0, 'dose 0 safe')
