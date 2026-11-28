// PHB printed p. 27 (PDF p. 30), Table 1-2; CHAR.ABILITY.MODIFIER.
export function abilityModifier(score) {
  if (!Number.isInteger(score) || score < 0) throw new RangeError("Ability score must be a nonnegative integer");
  return Math.floor((score - 10) / 2);
}

