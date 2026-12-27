// PHB Chapter 4, printed pp. 109-126; reviewed in output/skills-feats-v1/02-skills-reference.md.
// These are check abilities, not the INT modifier used to award skill points.
export const SKILL_ABILITIES=Object.freeze({
  "Alcohol Tolerance":"con","Animal Empathy":"cha","Appraise":"int","Balance":"dex",
  "Bluff":"cha","Channeling":"con","Climb":"str","Diplomacy":"cha",
  "Disable Device":"int","Disguise":"cha","Escape Artist":"dex","Forgery":"int",
  "Gather Information":"cha","Handle Animal":"cha","Heal":"wis","Hide":"dex",
  "Intimidate":"cha","Jump":"str","Knowledge":"int","Language":"int",
  "Listen":"wis","Meditation":"wis","Perform":"cha","Pick Lock":"dex",
  "Pick Pocket":"dex","Play Brass Instruments":"con","Play Percussion Instruments":"dex",
  "Play String Instruments":"dex","Play Wind Instruments":"dex","Profession":"wis",
  "Read Lips":"int","Ride":"dex","Safe Fall":"dex","Search":"int",
  "Sense Heading":"wis","Sense Motive":"wis","Sneak":"dex","Spellcraft":"int",
  "Spot":"wis","Swim":"str","Taunt":"cha","Trade Skill":"choice",
  "Tumble":"dex","Undead Empathy":"cha","Use Rope":"dex","Wilderness Lore":"wis"
});
export const SKILL_NAMES=Object.keys(SKILL_ABILITIES).sort();

export function skillNameFor(name) {
  const lower=String(name??"").trim().toLowerCase();
  return SKILL_NAMES.find(skill=>skill.toLowerCase()===lower)??
    SKILL_NAMES.find(skill=>["Knowledge","Language","Perform","Profession","Trade Skill"].includes(skill)&&lower.startsWith(`${skill.toLowerCase()} (`))??null;
}

export function skillAbility(name,className,abilities) {
  const canonical=skillNameFor(name);
  if (!canonical) return null;
  const normalized=String(className??"").toLowerCase().replace(/[\s-]/g,"");
  if (canonical==="Animal Empathy" && normalized==="druid") return "wis"; // approved Druid override
  if (canonical==="Meditation" && (normalized==="shadowknight"||normalized==="necromancer")) return "int";
  if (canonical==="Trade Skill") {
    if (!abilities || !Number.isInteger(abilities.int) || !Number.isInteger(abilities.wis)) return null;
    return abilities.int>=abilities.wis?"int":"wis"; // PHB p. 124: higher of INT/WIS
  }
  return SKILL_ABILITIES[canonical];
}

export function skillRollParts(name,className,abilities,ranks,misc) {
  const ability=skillAbility(name,className,abilities);
  if (!ability || !Number.isFinite(ranks) || ranks<0 || !Number.isInteger(ranks*2) || !Number.isInteger(misc)) return null;
  return {ability,score:abilities[ability],ranks,misc};
}

