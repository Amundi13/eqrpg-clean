// PHB printed p. 31, Table 2-2 (PDF p. 34); reconciled in Character Core v1.1.
export const PERMITTED_CLASSES = Object.freeze({
  "Barbarian":["Beastlord","Rogue","Shaman","Warrior"],
  "Dark Elf":["Cleric","Enchanter","Magician","Necromancer","Rogue","Shadow Knight","Warrior","Wizard"],
  "Dwarf":["Cleric","Paladin","Rogue","Warrior"],
  "Erudite":["Cleric","Enchanter","Magician","Necromancer","Paladin","Shadow Knight","Wizard"],
  "Gnome":["Cleric","Enchanter","Magician","Necromancer","Paladin","Rogue","Shadow Knight","Warrior","Wizard"],
  "Half Elf":["Bard","Druid","Paladin","Ranger","Rogue","Warrior"],
  "Halfling":["Cleric","Druid","Paladin","Ranger","Rogue","Warrior"],
  "High Elf":["Cleric","Enchanter","Magician","Paladin","Wizard"],
  "Human":["Bard","Cleric","Druid","Enchanter","Magician","Monk","Necromancer","Paladin","Ranger","Rogue","Shadow Knight","Warrior","Wizard"],
  "Iksar":["Beastlord","Monk","Necromancer","Shadow Knight","Shaman","Warrior"],
  "Ogre":["Beastlord","Shadow Knight","Shaman","Warrior"],
  "Troll":["Beastlord","Shadow Knight","Shaman","Warrior"],
  "Vah Shir":["Bard","Beastlord","Rogue","Shaman","Warrior"],
  "Wood Elf":["Bard","Druid","Ranger","Rogue","Warrior"]
});

export const RACES=Object.keys(PERMITTED_CLASSES);
export const SUPPORTED_CLASSES=["Bard","Beastlord","Cleric","Druid","Enchanter","Magician","Monk","Necromancer","Paladin","Ranger","Rogue","Shadow Knight","Shaman","Warrior","Wizard"];

// PHB printed pp. 31-32, Tables 2-1 and 2-3. Order: STR DEX CON INT WIS CHA.
export const RACE_ABILITY_ADJUSTMENTS=Object.freeze({
  "Barbarian":[4,0,2,-2,-2,-2],"Dark Elf":[-2,2,-2,4,0,-2],
  "Dwarf":[2,0,2,-2,2,-4],"Erudite":[-4,-2,0,6,2,-2],
  "Gnome":[-4,4,-2,4,-2,0],"Half Elf":[0,2,-2,0,-2,2],
  "Halfling":[-2,4,0,-2,2,-2],"High Elf":[-4,0,-2,4,4,2],
  "Human":[0,0,0,0,0,0],"Iksar":[4,2,0,0,2,-4],
  "Ogre":[6,-2,4,-4,-2,-4],"Troll":[4,0,6,-4,-2,-6],
  "Vah Shir":[2,0,0,-2,0,0],"Wood Elf":[-2,4,-2,0,2,0]
});

export function startingAbilities(base,race) {
  const adjustment=RACE_ABILITY_ADJUSTMENTS[race];
  if (!adjustment) return null;
  return Object.fromEntries(["str","dex","con","int","wis","cha"].map((key,index)=>[key,Number(base[key])+adjustment[index]]));
}

export function legalClass(race,className) {
  return (PERMITTED_CLASSES[race]??[]).includes(className);
}
