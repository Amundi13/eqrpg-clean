import assert from "node:assert/strict";
import {test} from "node:test";
import {firstLevelHitPoints} from "../module/rules.mjs";

let confirmation="";
let confirmed=true;
const notifications=[];
globalThis.foundry={
  data:{fields:{}},abstract:{TypeDataModel:class {}},
  applications:{api:{HandlebarsApplicationMixin:Base=>class extends Base {},DialogV2:{confirm:async options=>{confirmation=options.content;return confirmed;}}},sheets:{ActorSheetV2:class {},ItemSheetV2:class {}}}
};
globalThis.Hooks={once:()=>{}};
globalThis.Handlebars={escapeExpression:value=>String(value)};
globalThis.ui={notifications:{warn:message=>notifications.push(message),info:message=>notifications.push(message)}};
const {PersonSheet}=await import("../module/main.mjs");

function actorWithHp(value,max) {
  const updates=[];
  const actor={id:`first-${value}-${max}`,type:"character",isOwner:true,name:"Test Druid",_stats:{modifiedTime:1},
    system:{identity:{race:"Human",className:"Druid",level:1,rulesVersion:"manual-v1"},
      abilities:{str:10,dex:10,con:14,int:10,wis:10,cha:10},history:[],resources:{hp:{value,max},mana:{value:0,max:0}},combat:{attack:0,fortitude:0,reflex:0,will:0,initiative:0}},
    update:async data=>{updates.push(data);actor.system.history=data["system.history"];
      actor.system.resources.hp={value:data["system.resources.hp.value"],max:data["system.resources.hp.max"]};}
  };
  return {actor,updates};
}

test("first-level confirmation replaces manually entered HP with max HD plus CON once",async()=>{
  const {actor,updates}=actorWithHp(4,12);
  confirmed=true;
  await PersonSheet.recordFirstLevel.call({actor});
  assert.match(confirmation,/Existing manually entered HP 4\/12 will be replaced with 10\/10/);
  assert.equal(updates.length,1);
  assert.equal(actor.system.resources.hp.value,10);
  assert.equal(actor.system.resources.hp.max,10);
  assert.equal(actor.system.history[0].originalHpRoll,8);
  assert.equal(actor.system.history[0].hpGain,10);
  await PersonSheet.recordFirstLevel.call({actor});
  assert.equal(updates.length,1);
});

test("canceling first-level replacement leaves manually entered HP untouched",async()=>{
  const {actor,updates}=actorWithHp(3,9);
  confirmed=false;
  await PersonSheet.recordFirstLevel.call({actor});
  assert.equal(updates.length,0);
  assert.deepEqual(actor.system.resources.hp,{value:3,max:9});
});

test("new point-buy character uses the effective racial CON score",async()=>{
  const {actor,updates}=actorWithHp(0,0);
  actor.id="point-buy-actor";
  actor.system.identity={race:"Ogre",className:"Shaman",level:1,rulesVersion:"point-buy-v1"};
  actor.system.creation={base:{str:16,dex:14,con:14,int:12,wis:10,cha:9}};
  actor.system.abilities={str:22,dex:12,con:18,int:8,wis:8,cha:5};
  confirmed=true;
  await PersonSheet.recordFirstLevel.call({actor});
  assert.equal(updates.length,1);
  assert.equal(actor.system.resources.hp.value,12); // d8 + CON +4
  assert.equal(actor.system.history[0].originalHpRoll,8);
  assert.equal(updates[0]["system.identity.rulesVersion"],"point-buy-recorded-v1");
  assert.equal(firstLevelHitPoints(4,1),1); // minimum per level
});

test("new dedicated caster records a full starting mana pool",async()=>{
  const {actor,updates}=actorWithHp(0,0);
  actor.id="starting-mana";
  actor.system.abilities.wis=16;
  confirmed=true;
  await PersonSheet.recordFirstLevel.call({actor});
  assert.equal(updates[0]["system.resources.mana.max"],6);
  assert.equal(updates[0]["system.resources.mana.value"],6);
});

