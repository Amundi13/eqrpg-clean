// This package deliberately does not import the previous eqrpg system.
import {abilityModifier,classReferenceAt,progressionForHistory} from "./rules.mjs";
const F = foundry.data.fields;
class PersonData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const score = () => new F.NumberField({integer:true, initial:10, min:0});
    const resource = () => new F.SchemaField({value:new F.NumberField({integer:true,initial:0}),max:new F.NumberField({integer:true,initial:0,min:0})});
    return {
      identity:new F.SchemaField({race:new F.StringField({initial:""}),className:new F.StringField({initial:""}),level:new F.NumberField({integer:true,min:1,initial:1}),rulesVersion:new F.StringField({initial:"manual-v1"})}),
      abilities:new F.SchemaField({str:score(),dex:score(),con:score(),int:score(),wis:score(),cha:score()}),
      resources:new F.SchemaField({hp:resource(),mana:resource(),temporaryHp:new F.NumberField({integer:true,min:0,initial:0})}),
      combat:new F.SchemaField({initiative:new F.NumberField({integer:true,initial:0}),attack:new F.NumberField({integer:true,initial:0}),armorClass:new F.NumberField({integer:true,initial:10}),fortitude:new F.NumberField({integer:true,initial:0}),reflex:new F.NumberField({integer:true,initial:0}),will:new F.NumberField({integer:true,initial:0})}),
      notes:new F.StringField({initial:""}),
      history:new F.ArrayField(new F.SchemaField({className:new F.StringField({initial:""}),originalHpRoll:new F.NumberField({integer:true,min:0,initial:0}),hpGain:new F.NumberField({integer:true,min:0,initial:0}),skillAward:new F.NumberField({integer:true,min:0,nullable:true,initial:null}),trainingComplete:new F.BooleanField({initial:false})}),{initial:[]})
    };
  }
}
class EntryData extends foundry.abstract.TypeDataModel {
  static defineSchema() { return {description:new F.StringField({initial:""}),source:new F.StringField({initial:""}),status:new F.StringField({initial:"unverified"}),formula:new F.StringField({initial:""}),quantity:new F.NumberField({integer:true,min:0,initial:1})}; }
}
const {HandlebarsApplicationMixin} = foundry.applications.api;
const {ActorSheetV2, ItemSheetV2} = foundry.applications.sheets;
const recordingFirstLevel=new Set();
class PersonSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {classes:["eq-clean","actor"],tag:"form",position:{width:760,height:780},window:{resizable:true},form:{submitOnChange:true,closeOnSubmit:false},actions:{roll:PersonSheet.roll,rollAbility:PersonSheet.rollAbility,recordFirstLevel:PersonSheet.recordFirstLevel}};
  static PARTS = {main:{template:"systems/eqrpg-clean/templates/actor.hbs"}};
  get title() {return `${this.actor.type === "character" ? "Character" : "NPC"}: ${this.actor.name}`;}
  async _prepareContext(options) {
    const abilities=Object.entries(this.actor.system.abilities).map(([key,score])=>({key,score,modifier:abilityModifier(score),sign:abilityModifier(score)>=0?"+":""}));
    const classReference=classReferenceAt(this.actor.system.identity.className,Number(this.actor.system.identity.level));
    const progression=progressionForHistory(this.actor.system.history);
    return {...await super._prepareContext(options),actor:this.actor,system:this.actor.system,abilities,classReference,progression,canRecordFirstLevel:this.actor.type==="character" && !this.actor.system.history.length && this.isEditable,items:this.actor.items.map(i=>({id:i.id,name:i.name,type:i.type,status:i.system.status})),editable:this.isEditable};
  }
  static async recordFirstLevel() {
    const actor=this.actor;
    if (actor.type!=="character" || !actor.isOwner || actor.system.history.length || recordingFirstLevel.has(actor.id)) return ui.notifications.warn("First level has already been recorded or cannot be edited.");
    const identity=actor.system.identity;
    const reference=classReferenceAt(identity.className,1);
    if (!reference || !identity.race.trim()) return ui.notifications.warn("Save a race and one of the five supported class names before recording the first level.");
    const hp=actor.system.resources.hp;
    if (hp.value!==0 || hp.max!==0) return ui.notifications.warn("Existing HP is present. Review it with the GM before recording the first level.");
    const con=Number(actor.system.abilities.con);
    if (con<1) return ui.notifications.warn("Enter an effective Constitution score of at least 1 first.");
    const gained=Math.max(1,reference.hitDie+abilityModifier(con));
    const snapshot=actor._stats?.modifiedTime;
    const confirmed=await foundry.applications.api.DialogV2.confirm({window:{title:"Record first character level"},content:`<p>Record ${Handlebars.escapeExpression(reference.name)} level 1 for ${Handlebars.escapeExpression(actor.name)} (${Handlebars.escapeExpression(identity.race)})?</p><p>First hit die: maximum d${reference.hitDie}; Constitution modifier: ${abilityModifier(con)>=0?"+":""}${abilityModifier(con)}; starting HP: <strong>${gained}</strong>.</p><p>Skill award, racial adjustments, mana, and class training remain pending GM review. Confirm only after entering final ability scores and checking race eligibility.</p>`,yes:{label:"Record level 1"},no:{label:"Cancel"}});
    if (!confirmed) return;
    if (actor.system.history.length || actor._stats?.modifiedTime!==snapshot) return ui.notifications.warn("Character changed while confirmation was open. Review and try again.");
    recordingFirstLevel.add(actor.id);
    try {
      await actor.update({"system.history":[{className:reference.name,originalHpRoll:reference.hitDie,hpGain:gained,skillAward:null,trainingComplete:false}],"system.identity.className":reference.name,"system.identity.level":1,"system.identity.rulesVersion":"recorded-v1","system.resources.hp.value":gained,"system.resources.hp.max":gained});
      ui.notifications.info(`${actor.name}: first level recorded; skill and training awards remain pending.`);
    } finally {recordingFirstLevel.delete(actor.id);}
  }
  static async rollAbility(event,button) {
    const key=button.dataset.ability;
    if (!new Set(["str","dex","con","int","wis","cha"]).has(key)) return;
    const score=Number(this.actor.system.abilities[key]);
    if (score===0) return ui.notifications.warn("A score of 0 has special rules; resolve this check with the GM.");
    const bonus=abilityModifier(score);
    const roll=await new Roll(`1d20 + ${bonus}`).evaluate();
    await roll.toMessage({speaker:ChatMessage.getSpeaker({actor:this.actor}),flavor:`${this.actor.name}: ${key.toUpperCase()} ability check (PHB 27)`});
  }
  static async roll(event,button) {
    const key=button.dataset.roll;
    const allowed=new Set(["initiative","attack","fortitude","reflex","will"]);
    if (!allowed.has(key)) return;
    const actor=this.actor;
    const bonus=Number(actor.system.combat[key]);
    if (!Number.isFinite(bonus)) return ui.notifications.warn("Enter a valid modifier first.");
    const roll=new Roll(`1d20 + ${bonus}`);
    await roll.evaluate();
    await roll.toMessage({speaker:ChatMessage.getSpeaker({actor}),flavor:`${actor.name}: ${key} (manual modifier)`});
  }
}
class EntrySheet extends HandlebarsApplicationMixin(ItemSheetV2) {
  static DEFAULT_OPTIONS={classes:["eq-clean","item"],tag:"form",position:{width:550,height:430},form:{submitOnChange:true,closeOnSubmit:false}};
  static PARTS={main:{template:"systems/eqrpg-clean/templates/item.hbs"}};
  async _prepareContext(options){return {...await super._prepareContext(options),item:this.item,system:this.item.system};}
}
Hooks.once("init",()=>{
  Handlebars.registerHelper("eqCleanEqual",(a,b)=>a===b);
  const {DocumentSheetConfig}=foundry.applications.apps;
  CONFIG.Actor.dataModels={character:PersonData,npc:PersonData};
  CONFIG.Item.dataModels={equipment:EntryData,spell:EntryData,feature:EntryData};
  DocumentSheetConfig.registerSheet(foundry.documents.Actor,"eqrpg-clean",PersonSheet,{types:["character","npc"],makeDefault:true});
  DocumentSheetConfig.registerSheet(foundry.documents.Item,"eqrpg-clean",EntrySheet,{types:["equipment","spell","feature"],makeDefault:true});
});

