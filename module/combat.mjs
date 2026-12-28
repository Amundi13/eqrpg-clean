import {abilityModifier,progressionForHistory} from "./rules.mjs";

const mod=(abilities,key)=>abilityModifier(Number(abilities[key]));
export function derivedCombat(history,abilities,other={}) {
  const base=progressionForHistory(history);
  if (!base) return null;
  const bonus=key=>Number(other[key]??0);
  return {
    base,
    attack:base.bab+mod(abilities,"str")+bonus("attack"),
    ranged:base.bab+mod(abilities,"dex")+bonus("ranged"),
    fortitude:base.fort+mod(abilities,"con")+bonus("fortitude"),
    reflex:base.reflex+mod(abilities,"dex")+bonus("reflex"),
    will:base.will+mod(abilities,"wis")+bonus("will"),
    initiative:mod(abilities,"dex")+bonus("initiative")
  };
}

// Preserve a nonzero legacy total as the visible total during conversion.
// Zero was the old blank/default value, not evidence of a deliberate total of zero.
export function legacyCombatOther(history,abilities,legacy={}) {
  const base=derivedCombat(history,abilities);
  if (!base) return null;
  const other={ranged:0};
  for (const key of ["attack","fortitude","reflex","will","initiative"]) {
    const prior=Number(legacy[key]??0);
    other[key]=prior===0?0:prior-base[key];
  }
  return other;
}

// Foundry's initiative formula reads Actor#getRollData. Keep the persisted
// legacy combat fields intact while exposing current derived values to rolls.
export function combatRollData(system,rollData) {
  const combat=system?.combat??{};
  const derived=derivedCombat(system?.history,system?.abilities,combat.derivedVersion?combat.other:legacyCombatOther(system?.history,system?.abilities,combat));
  if (!derived) return rollData;
  const {base,...totals}=derived;
  return {...rollData,combat:{...rollData.combat,...totals}};
}
