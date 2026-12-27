// PHB printed p. 31, Table 2-2 (PDF p. 34). Only classes currently implemented
// by this system are offered in the selector; the table below retains every race.
export const PERMITTED_CLASSES = Object.freeze({
  "Barbarian":["Shaman"],
  "Dark Elf":["Necromancer","Shadow Knight"],
  "Dwarf":[],
  "Erudite":["Necromancer","Shadow Knight"],
  "Gnome":["Necromancer","Shadow Knight"],
  "Half Elf":["Druid","Ranger"],
  "Halfling":["Druid","Ranger"],
  "High Elf":[],
  "Human":["Druid","Necromancer","Ranger","Shadow Knight"],
  "Iksar":["Necromancer","Shadow Knight","Shaman"],
  "Ogre":["Shadow Knight","Shaman"],
  "Troll":["Shadow Knight","Shaman"],
  "Vah Shir":["Shaman"],
  "Wood Elf":["Druid","Ranger"]
});

export const RACES=Object.keys(PERMITTED_CLASSES);
export const SUPPORTED_CLASSES=["Druid","Necromancer","Ranger","Shadow Knight","Shaman"];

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

