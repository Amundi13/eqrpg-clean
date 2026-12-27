import {SPELL_INDEX} from "./spell-index.mjs";

export const REVIEWED_SPELLS=Object.freeze({
  "Minor Healing":{classes:["druid","ranger","shaman"],level:1,mana:2,source:"PHB pp. 293-294; spell-core-v1/03-representative-spells.md"},
  "Minor Shielding":{classes:["necromancer"],level:1,mana:2,source:"PHB p. 294; spell-core-v1/03-representative-spells.md"},
  "Lifetap":{classes:["necromancer","shadowknight"],level:1,mana:2,source:"PHB p. 288; spell-core-v1/58-lifetaps-and-hp-transfers.md"}
});

export function classSpellChoices(className,classLevel) {
  const key=String(className??"").toLowerCase().replace(/[\s-]/g,"");
  const dedicated=new Set(["druid","necromancer","shaman"]);
  const hybrid=new Set(["ranger","shadowknight"]);
  if ((!dedicated.has(key)&&!hybrid.has(key)) || !Number.isInteger(classLevel) || classLevel<1) return [];
  const max=dedicated.has(key)?Math.floor((classLevel+1)/2):Math.max(0,Math.floor((classLevel-3)/2));
  return (SPELL_INDEX[key]??[]).filter(s=>s.level<=max).map((s,index)=>({...s,index,reviewed:!!(REVIEWED_SPELLS[s.name]?.classes.includes(key) && REVIEWED_SPELLS[s.name].level===s.level)}));
}

export function reviewedSpell(className,name,level) {
  const key=String(className??"").toLowerCase().replace(/[\s-]/g,"");
  const reviewed=REVIEWED_SPELLS[name];
  return reviewed?.classes.includes(key)&&reviewed.level===level?reviewed:null;
}

