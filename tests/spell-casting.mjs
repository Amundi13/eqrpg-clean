import test from "node:test";
import assert from "node:assert/strict";

const warnings=[],chat=[];
globalThis.foundry={data:{fields:{}},abstract:{TypeDataModel:class {}},applications:{api:{HandlebarsApplicationMixin:Base=>class extends Base {},DialogV2:{confirm:async()=>true}},sheets:{ActorSheetV2:class {},ItemSheetV2:class {}}}};
globalThis.Hooks={once:()=>{}};
globalThis.Handlebars={escapeExpression:value=>String(value)};
globalThis.ui={notifications:{warn:m=>warnings.push(m),error:m=>warnings.push(m),info:()=>{}}};
globalThis.game={user:{targets:new Set()}};
globalThis.ChatMessage={getSpeaker:()=>({}),create:async m=>chat.push(m)};
globalThis.Roll=class {constructor(formula){if(formula==="invalid")throw Error("bad formula");this.formula=formula;}async evaluate(){this.total=7;return this;}async toMessage(m){chat.push(m);}};
const {PersonSheet}=await import("../module/main.mjs");
function fixture(state="learned",formula="1d10") {
  warnings.length=0;chat.length=0;
  const item={id:"s",name:"Minor Healing",type:"spell",system:{spellState:state,manaCost:2,spellLevel:1,spellClass:"Druid",status:"raw",description:"Heal 1d10; GM applies target HP.",formula}};
  const actor={id:"a",name:"Druid",system:{identity:{className:"Druid"},abilities:{str:10,dex:10,con:10,int:10,wis:16,cha:10},resources:{mana:{value:5,max:6}},history:[{className:"Druid"}]},_stats:{modifiedTime:1},items:new Map([["s",item]]),getRollData:()=>({}),update:async data=>{actor.system.resources.mana.value=data["system.resources.mana.value"];}};
  return {actor,item};
}
test("casting spends mana once and rolls the effect",async()=>{
  const {actor}=fixture();
  await PersonSheet.castSpell.call({actor,isEditable:true},null,{dataset:{itemId:"s"}});
  assert.equal(actor.system.resources.mana.value,3);
  assert.equal(chat.length,1);
  assert.match(chat[0].flavor,/Minor Healing/);
});
test("reference spell and invalid formula spend no mana",async()=>{
  let {actor}=fixture("reference");
  await PersonSheet.castSpell.call({actor,isEditable:true},null,{dataset:{itemId:"s"}});
  assert.equal(actor.system.resources.mana.value,5);
  ({actor}=fixture("prepared","invalid"));
  const previous=console.error;
  console.error=()=>{};
  try {await PersonSheet.castSpell.call({actor,isEditable:true},null,{dataset:{itemId:"s"}});}
  finally {console.error=previous;}
  assert.equal(actor.system.resources.mana.value,5);
  assert.equal(chat.length,0);
});
test("hybrid spellcasting waits for the fifth class level training",async()=>{
  const {actor,item}=fixture();
  item.system.spellClass="Ranger";
  actor.system.history=Array.from({length:5},()=>({className:"Ranger",trainingComplete:false}));
  await PersonSheet.castSpell.call({actor,isEditable:true},null,{dataset:{itemId:"s"}});
  assert.equal(actor.system.resources.mana.value,5);
  assert.match(warnings[0],/training/);
});

