import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {WEAPONS,ARMOR,GEAR} from "../module/equipment-catalog.mjs";

test("equipment catalog has distinct, source-shaped entries and a packaged pack",()=>{
  const entries=[...WEAPONS,...ARMOR,...GEAR];
  assert.equal(entries.length,78);
  assert.equal(new Set(entries.map(x=>x[0])).size,entries.length);
  assert.ok(fs.existsSync(new URL("../packs/equipment/CURRENT",import.meta.url)));
  for(const [name,damage,critical,range,weight,,,price] of WEAPONS){
    assert.ok(name && /^\d+d\d+(?:\/\d+d\d+)?$/.test(damage) && critical && range>=0 && weight>=0 && price);
  }
  for(const [name,category,ac,maxDex,penalty,failure,weight,price] of ARMOR){
    assert.ok(name && ["armor","shield"].includes(category) && (ac===null||ac>=0) && (maxDex===null||maxDex>=0) && penalty<=0 && failure>=0 && weight>=0 && price);
  }
  for(const [name,weight,price] of GEAR) assert.ok(name && (weight===null||weight>=0) && price);
});

test("PHB table spot checks preserve distinct weapon, shield and gear values",()=>{
  assert.deepEqual(WEAPONS.find(x=>x[0]==="Scimitar").slice(1,4),["1d6","18-20/x2",0]);
  assert.deepEqual(ARMOR.find(x=>x[0]==="Shield, tower").slice(1,7),["shield",null,null,-10,50,45]);
  assert.deepEqual(GEAR.find(x=>x[0]==="Rope, hemp (50 ft.)").slice(1),[10,"1 gp"]);
});

