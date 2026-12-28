import test from "node:test";
import assert from "node:assert/strict";
import {derivedCombat,legacyCombatOther,combatRollData} from "../module/combat.mjs";
import {classSpellChoices,reviewedSpell,provisionalSpellCost} from "../module/spells.mjs";
import {PROVISIONAL_SPELL_COSTS} from "../module/provisional-spell-costs.mjs";
import {manaCapacity} from "../module/mana.mjs";
import {CLASS_TABLES} from "../module/class-tables.mjs";
import {PERMITTED_CLASSES,SUPPORTED_CLASSES,legalClass} from "../module/races.mjs";

const abilities={str:16,dex:14,con:14,int:12,wis:16,cha:10};
test("recorded levels scale BAB, saves and ability-derived totals",()=>{
  const first=derivedCombat([{className:"Druid"}],abilities);
  const second=derivedCombat([{className:"Druid"},{className:"Druid"}],abilities);
  assert.deepEqual([first.attack,first.ranged,first.fortitude,first.reflex,first.will,first.initiative],[3,2,3,2,5,2]);
  assert.deepEqual([second.attack,second.fortitude,second.reflex,second.will],[4,4,2,6]);
  const withOther=derivedCombat([{className:"Druid"},{className:"Druid"}],abilities,{attack:2,ranged:-1,fortitude:1});
  assert.deepEqual([withOther.attack,withOther.ranged,withOther.fortitude],[6,2,5]);
});
test("legacy totals remain visible at migration, then advance",()=>{
  const first=[{className:"Druid"}];
  const other=legacyCombatOther(first,abilities,{attack:7,fortitude:0,reflex:4,will:6,initiative:3});
  const now=derivedCombat(first,abilities,other);
  assert.deepEqual([now.attack,now.fortitude,now.reflex,now.will,now.initiative],[7,3,4,6,3]);
  const next=derivedCombat([...first,{className:"Druid"}],abilities,other);
  assert.deepEqual([next.attack,next.fortitude,next.reflex,next.will],[8,4,4,7]);
});
test("Foundry roll data uses derived initiative without changing stored legacy values",()=>{
  const system={history:[{className:"Druid"},{className:"Druid"}],abilities,combat:{armorClass:13,initiative:0,attack:0,derivedVersion:1,other:{initiative:1,attack:2}}};
  const raw={combat:{armorClass:13,initiative:0,attack:0},resources:{hp:{value:9}}};
  const result=combatRollData(system,raw);
  assert.equal(result.combat.initiative,3);
  assert.equal(result.combat.attack,6);
  assert.equal(result.combat.armorClass,13);
  assert.equal(raw.combat.initiative,0);
  assert.equal(result.resources,raw.resources);
});
test("all 15 reviewed class tables have 30 explicit progression rows and legal race choices",()=>{
  assert.equal(SUPPORTED_CLASSES.length,15);
  assert.equal(Object.keys(CLASS_TABLES).length,15);
  for(const [key,table] of Object.entries(CLASS_TABLES)){
    assert.equal(table.levels.length,30,key);
    assert.deepEqual(table.levels.map(row=>row.level),Array.from({length:30},(_,i)=>i+1),key);
    assert.ok(table.hitDie>0 && table.skillBase>0 && table.source.startsWith("PHB"),key);
  }
  assert.equal(Object.keys(PERMITTED_CLASSES).length,14);
  for(const options of Object.values(PERMITTED_CLASSES)) for(const name of options) assert.ok(SUPPORTED_CLASSES.includes(name),name);
  assert.equal(legalClass("Dwarf","Paladin"),true);
  assert.equal(legalClass("Human","Shaman"),false);
});
test("reviewed first-level spells carry a usable mana cost and bounded effect",()=>{
  for(const [className,name] of [["Druid","Minor Healing"],["Shaman","Minor Healing"],["Necromancer","Minor Shielding"],["Shadow Knight","Lifetap"]]){
    const profile=reviewedSpell(className,name,1);
    assert.equal(profile.mana,2);
    assert.ok(profile.effect && profile.source.startsWith("PHB"));
  }
  assert.ok(classSpellChoices("Ranger",4).length===0);
  assert.ok(classSpellChoices("Ranger",5).some(s=>s.name==="Minor Healing"));
});
test("provisional costs cover the starting spell lookup without claiming verification",()=>{
  assert.equal(Object.keys(PROVISIONAL_SPELL_COSTS).length,559);
  for(const className of ["Druid","Necromancer","Shaman","Ranger","Shadow Knight"]){
    const level=className==="Ranger"||className==="Shadow Knight"?5:1;
    for(const spell of classSpellChoices(className,level)) assert.ok(Number.isInteger(provisionalSpellCost(className,spell.name,spell.level)),spell.name);
  }
});
test("dedicated mana increases with class levels, hybrid capacity waits for first training",()=>{
  assert.deepEqual(manaCapacity([{className:"Shaman"}],abilities),{pool:"divine",maximum:6,hybridPending:false});
  assert.equal(manaCapacity([{className:"Shaman"},{className:"Shaman"}],abilities).maximum,12);
  const ranger=Array.from({length:5},()=>({className:"Ranger",trainingComplete:false}));
  assert.equal(manaCapacity(ranger,abilities).maximum,0);
  assert.equal(manaCapacity(ranger.map((e,i)=>({...e,trainingComplete:i===4})),abilities).maximum,6);
  assert.equal(manaCapacity([...ranger.slice(0,4),{className:"Ranger",trainingComplete:true},{className:"Ranger"}],abilities).maximum,12);
  assert.equal(manaCapacity([{className:"Druid"},{className:"Necromancer"}],abilities),null);
  assert.equal(manaCapacity([{className:"Bard"}],{...abilities,cha:16}).maximum,6);
  assert.equal(manaCapacity([{className:"Wizard"}],{...abilities,int:16}).maximum,6);
});
