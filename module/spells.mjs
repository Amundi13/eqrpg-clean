import {SPELL_INDEX} from "./spell-index.mjs";
import {PROVISIONAL_SPELL_COSTS} from "./provisional-spell-costs.mjs";

export const REVIEWED_SPELLS=Object.freeze({
  "Minor Healing":{classes:["druid","ranger","shaman"],level:1,mana:2,formula:"1d10",effect:"Heal a creature up to its normal maximum HP. Will negates (harmless); SR applies (harmless). First casting each round is free; another uses an attack action.",source:"PHB pp. 293-294; spell-core-v1/03-representative-spells.md"},
  "Minor Shielding":{classes:["necromancer"],level:1,mana:2,formula:"",effect:"Personal; +2 armor AC and +2 temporary HP for 10 minutes per caster level. Track duration and nonstacking armor/temporary HP manually.",source:"PHB p. 294; spell-core-v1/03-representative-spells.md"},
  "Lifetap":{classes:["necromancer","shadowknight"],level:1,mana:2,formula:"2",effect:"Close; one creature; Fortitude half, SR yes. Any temporary HP on the victim prevents the lifetap without consuming it. Heal caster only for real HP actually lost, capped at normal maximum. Resolve target defenses and transfer with GM.",source:"PHB p. 288; spell-core-v1/58-lifetaps-and-hp-transfers.md"}
});

export function maximumSpellLevel(className,classLevel) {
  const key=String(className??"").toLowerCase().replace(/[\s-]/g,"");
  const dedicated=new Set(["bard","cleric","druid","enchanter","magician","necromancer","shaman","wizard"]);
  const hybrid=new Set(["beastlord","paladin","ranger","shadowknight"]);
  if ((!dedicated.has(key)&&!hybrid.has(key)) || !Number.isInteger(classLevel) || classLevel<1) return 0;
  return dedicated.has(key)?Math.floor((classLevel+1)/2):Math.max(0,Math.floor((classLevel-3)/2));
}

export function classSpellChoices(className,classLevel) {
  const key=String(className??"").toLowerCase().replace(/[\s-]/g,"");
  const max=maximumSpellLevel(className,classLevel);
  if(!max) return [];
  return (SPELL_INDEX[key]??[]).filter(s=>s.level<=max).map((s,index)=>({...s,index,reviewed:!!(REVIEWED_SPELLS[s.name]?.classes.includes(key) && REVIEWED_SPELLS[s.name].level===s.level)}));
}

export function reviewedSpell(className,name,level) {
  const key=String(className??"").toLowerCase().replace(/[\s-]/g,"");
  const reviewed=REVIEWED_SPELLS[name];
  return reviewed?.classes.includes(key)&&reviewed.level===level?reviewed:null;
}

export function provisionalSpellCost(className,name,level) {
  const key=String(className??"").toLowerCase().replace(/[\s-]/g,"");
  return PROVISIONAL_SPELL_COSTS[`${key}|${level}|${name}`]??null;
}
