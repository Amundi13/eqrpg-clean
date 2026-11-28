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

export function legalClass(race,className) {
  return (PERMITTED_CLASSES[race]??[]).includes(className);
}

