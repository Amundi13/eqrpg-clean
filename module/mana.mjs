import {abilityModifier} from "./rules.mjs";

const casters={
  bard:{pool:"song",ability:"cha",hybrid:false},
  beastlord:{pool:"divine",ability:"wis",hybrid:true},
  cleric:{pool:"divine",ability:"wis",hybrid:false},
  druid:{pool:"divine",ability:"wis",hybrid:false},
  enchanter:{pool:"arcane",ability:"int",hybrid:false},
  magician:{pool:"arcane",ability:"int",hybrid:false},
  paladin:{pool:"divine",ability:"wis",hybrid:true},
  shaman:{pool:"divine",ability:"wis",hybrid:false},
  ranger:{pool:"divine",ability:"wis",hybrid:true},
  necromancer:{pool:"arcane",ability:"int",hybrid:false},
  shadowknight:{pool:"arcane",ability:"int",hybrid:true},
  wizard:{pool:"arcane",ability:"int",hybrid:false}
};
export function manaCapacity(history,abilities) {
  const counts={},trained={},pools=new Set();
  for(const event of history??[]) {
    const key=String(event.className??"").toLowerCase().replace(/[\s-]/g,"");
    const caster=casters[key];
    if(!caster) continue;
    counts[key]=(counts[key]??0)+1;
    pools.add(caster.pool);
    if(caster.hybrid && counts[key]===5 && event.trainingComplete) trained[key]=true;
  }
  if(pools.size>1) return null; // The current sheet has only one mana resource.
  const pool=[...pools][0]??null;
  let maximum=0;
  for(const [key,count] of Object.entries(counts)) {
    const caster=casters[key];
    const contribution=caster.hybrid?(trained[key]?Math.max(0,count-4):0):count;
    maximum+=2*Math.max(0,abilityModifier(Number(abilities[caster.ability])))*contribution;
  }
  return {pool,maximum,hybridPending:Object.entries(counts).some(([key,count])=>casters[key].hybrid&&count>=5&&!trained[key])};
}
