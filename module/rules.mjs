// PHB printed p. 27 (PDF p. 30), Table 1-2; CHAR.ABILITY.MODIFIER.
export function abilityModifier(score) {
  if (!Number.isInteger(score) || score < 0) throw new RangeError("Ability score must be a nonnegative integer");
  return Math.floor((score - 10) / 2);
}

// PHB printed p. 50; the first character level receives a maximized class HD.
// OPEN-03B approves the minimum of 1 HP per level after applying CON.
export function firstLevelHitPoints(hitDie,constitution) {
  if (!Number.isInteger(hitDie) || hitDie<1 || !Number.isInteger(constitution) || constitution<1) return null;
  return Math.max(1,hitDie+abilityModifier(constitution));
}

// PHB printed p. 26, Table 1-1: 27 points, purchased scores up to 18.
export function pointBuyCost(score) {
  if (!Number.isInteger(score) || score<1 || score>18) return null;
  if (score<=8) return 0;
  return score<=16?score-8:score===17?10:12;
}

export function pointBuySummary(scores) {
  const keys=["str","dex","con","int","wis","cha"];
  const costs=keys.map(key=>pointBuyCost(scores?.[key]));
  if (costs.some(cost=>cost===null)) return null;
  const spent=costs.reduce((a,b)=>a+b,0);
  return {spent,remaining:27-spent,valid:spent<=27};
}

import {CLASS_TABLES} from "./class-tables.mjs";

// PHB printed p. 105, Table 4-1 and racial traits pp. 38, 41.
// This records earned points; rank purchases and training are separate.
export function skillPointsForLevel(className,race,effectiveInt,firstCharacterLevel=false) {
  const reference=classReferenceAt(className,1);
  if (!reference || !Number.isInteger(effectiveInt) || effectiveInt<1) return null;
  const classPoints=Math.max(1,reference.skillBase+abilityModifier(effectiveInt));
  const racialExtra=firstCharacterLevel?(race==="Human"||race==="Half Elf"?4:0):(race==="Human"?1:0);
  return {classPoints:firstCharacterLevel?4*classPoints:classPoints,racialExtra,total:(firstCharacterLevel?4*classPoints:classPoints)+racialExtra};
}

export function classReferenceAt(name, level) {
  const key=String(name??"").toLowerCase().replace(/[\s-]/g,"");
  const reference=CLASS_TABLES[key];
  if (!reference || !Number.isInteger(level) || level<1 || level>30) return null;
  return {...reference, row:reference.levels[level-1], levels:undefined};
}

// Only recorded ordered levels are authoritative for a character's base totals.
// A sheet's free-text class and level fields are not evidence of advancement.
export function progressionForHistory(history) {
  if (!Array.isArray(history) || !history.length || history.length>30) return null;
  const counts=new Map();
  const totals={bab:0,fort:0,reflex:0,will:0};
  for (const event of history) {
    const name=event?.className;
    const key=String(name??"").toLowerCase().replace(/[\s-]/g,"");
    const level=(counts.get(key)??0)+1;
    const current=classReferenceAt(name,level);
    if (!current) return null;
    const prior=level>1?classReferenceAt(name,level-1).row:null;
    for (const field of Object.keys(totals)) totals[field]+=current.row[field]-(prior?.[field]??0);
    counts.set(key,level);
  }
  return {level:history.length,...totals,classes:[...counts].map(([name,level])=>({name:CLASS_TABLES[name].name,level}))};
}

