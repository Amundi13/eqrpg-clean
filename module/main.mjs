// This package deliberately does not import the previous eqrpg system.
import {abilityModifier,classReferenceAt,progressionForHistory,skillPointsForLevel,pointBuySummary,firstLevelHitPoints} from "./rules.mjs";
import {RACES,SUPPORTED_CLASSES,legalClass,RACE_ABILITY_ADJUSTMENTS,startingAbilities} from "./races.mjs";
import {classSpellChoices,reviewedSpell,maximumSpellLevel,provisionalSpellCost} from "./spells.mjs";
import {SKILL_NAMES,skillNameFor,skillAbility,skillRollParts} from "./skills.mjs";
import {derivedCombat,legacyCombatOther,combatRollData} from "./combat.mjs";
import {manaCapacity} from "./mana.mjs";
const F = foundry.data.fields;
class PersonData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const score = () => new F.NumberField({integer:true, initial:10, min:0});
    const resource = () => new F.SchemaField({value:new F.NumberField({integer:true,initial:0}),max:new F.NumberField({integer:true,initial:0,min:0})});
    return {
      identity:new F.SchemaField({race:new F.StringField({initial:""}),className:new F.StringField({initial:""}),level:new F.NumberField({integer:true,min:1,initial:1}),rulesVersion:new F.StringField({initial:"point-buy-v1"}),player:new F.StringField({initial:""}),campaign:new F.StringField({initial:""}),alignment:new F.StringField({initial:""}),deity:new F.StringField({initial:""}),experience:new F.NumberField({integer:true,min:0,initial:0})}),
      abilities:new F.SchemaField({str:score(),dex:score(),con:score(),int:score(),wis:score(),cha:score()}),
      creation:new F.SchemaField({base:new F.SchemaField({str:new F.NumberField({integer:true,min:1,max:18,initial:8}),dex:new F.NumberField({integer:true,min:1,max:18,initial:8}),con:new F.NumberField({integer:true,min:1,max:18,initial:8}),int:new F.NumberField({integer:true,min:1,max:18,initial:8}),wis:new F.NumberField({integer:true,min:1,max:18,initial:8}),cha:new F.NumberField({integer:true,min:1,max:18,initial:8})})}),
      resources:new F.SchemaField({hp:resource(),mana:resource(),temporaryHp:new F.NumberField({integer:true,min:0,initial:0})}),
      combat:new F.SchemaField({initiative:new F.NumberField({integer:true,initial:0}),attack:new F.NumberField({integer:true,initial:0}),armorClass:new F.NumberField({integer:true,initial:10}),fortitude:new F.NumberField({integer:true,initial:0}),reflex:new F.NumberField({integer:true,initial:0}),will:new F.NumberField({integer:true,initial:0}),derivedVersion:new F.NumberField({integer:true,initial:0}),other:new F.SchemaField({attack:new F.NumberField({integer:true,initial:0}),ranged:new F.NumberField({integer:true,initial:0}),fortitude:new F.NumberField({integer:true,initial:0}),reflex:new F.NumberField({integer:true,initial:0}),will:new F.NumberField({integer:true,initial:0}),initiative:new F.NumberField({integer:true,initial:0})})}),
      notes:new F.StringField({initial:""}),
      history:new F.ArrayField(new F.SchemaField({className:new F.StringField({initial:""}),originalHpRoll:new F.NumberField({integer:true,min:0,initial:0}),hpGain:new F.NumberField({integer:true,min:0,initial:0}),skillAward:new F.NumberField({integer:true,min:0,nullable:true,initial:null}),eligibleInt:new F.NumberField({integer:true,min:1,nullable:true,initial:null}),trainingAward:new F.NumberField({integer:true,min:0,nullable:true,initial:null}),trainingComplete:new F.BooleanField({initial:false})}),{initial:[]})
    };
  }
}
class EntryData extends foundry.abstract.TypeDataModel {
  static defineSchema() { return {description:new F.StringField({initial:""}),source:new F.StringField({initial:""}),status:new F.StringField({initial:"unverified"}),formula:new F.StringField({initial:""}),quantity:new F.NumberField({integer:true,min:0,initial:1}),category:new F.StringField({initial:""}),damage:new F.StringField({initial:""}),damageType:new F.StringField({initial:""}),critical:new F.StringField({initial:""}),delay:new F.StringField({initial:""}),price:new F.StringField({initial:""}),range:new F.NumberField({nullable:true,initial:null,min:0}),weight:new F.NumberField({nullable:true,initial:null,min:0}),acBonus:new F.NumberField({nullable:true,initial:null}),maxDex:new F.NumberField({nullable:true,initial:null}),checkPenalty:new F.NumberField({nullable:true,initial:null}),spellFailure:new F.NumberField({nullable:true,initial:null,min:0}),spellLevel:new F.NumberField({integer:true,min:1,nullable:true,initial:null}),manaCost:new F.NumberField({integer:true,min:0,nullable:true,initial:null}),spellClass:new F.StringField({initial:""}),spellState:new F.StringField({initial:"reference"}),skillId:new F.StringField({initial:""}),skillRanks:new F.NumberField({min:0,initial:0}),skillMisc:new F.NumberField({integer:true,initial:0})}; }
}
const {HandlebarsApplicationMixin} = foundry.applications.api;
const {ActorSheetV2, ItemSheetV2} = foundry.applications.sheets;
const recordingFirstLevel=new Set();
const adjustingResources=new Set();
const castingSpells=new Set();
class PersonSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {classes:["eq-clean","actor"],tag:"form",position:{width:990,height:820},window:{resizable:true},form:{submitOnChange:true,closeOnSubmit:false},actions:{roll:PersonSheet.roll,rollAbility:PersonSheet.rollAbility,recordFirstLevel:PersonSheet.recordFirstLevel,recordNextLevel:PersonSheet.recordNextLevel,markTraining:PersonSheet.markTraining,applyPointBuy:PersonSheet.applyPointBuy,startPointBuy:PersonSheet.startPointBuy,adjustResource:PersonSheet.adjustResource,createItem:PersonSheet.createItem,addEquipment:PersonSheet.addEquipment,addSpell:PersonSheet.addSpell,castSpell:PersonSheet.castSpell,addSkill:PersonSheet.addSkill,openItem:PersonSheet.openItem,deleteItem:PersonSheet.deleteItem,rollItem:PersonSheet.rollItem}};
  static PARTS = {main:{template:"systems/eqrpg-clean/templates/actor.hbs"}};
  get title() {return `${this.actor.type === "character" ? "Character" : "NPC"}: ${this.actor.name}`;}
  _onRender(context,options) {
    super._onRender(context,options);
    // The picker is not actor data; changing it must not submit and rerender the form.
    this.element.querySelector("[data-equipment-choice]")?.addEventListener("change",event=>event.stopPropagation());
  }
  async _prepareContext(options) {
    const race=this.actor.system.identity.race, className=this.actor.system.identity.className;
    const isPointBuy=this.actor.type==="character" && this.actor.system.identity.rulesVersion.startsWith("point-buy");
    const adjustment=RACE_ABILITY_ADJUSTMENTS[race];
    const pointBuy=pointBuySummary(this.actor.system.creation.base);
    const abilities=Object.entries(this.actor.system.abilities).map(([key,storedScore],index)=>{
      const base=this.actor.system.creation.base[key];
      const score=isPointBuy?base+(adjustment?.[index]??0):storedScore;
      return {key,score,base,modifier:abilityModifier(Math.max(0,score)),sign:abilityModifier(Math.max(0,score))>=0?"+":"",racialAdjustment:adjustment?.[index]??0};
    });
    const classReference=classReferenceAt(this.actor.system.identity.className,Number(this.actor.system.identity.level));
    const progression=progressionForHistory(this.actor.system.history);
    const manaReference=manaCapacity(this.actor.system.history,this.actor.system.abilities);
    const derived=progression?derivedCombat(this.actor.system.history,this.actor.system.abilities,this.actor.system.combat.derivedVersion?this.actor.system.combat.other:legacyCombatOther(this.actor.system.history,this.actor.system.abilities,this.actor.system.combat)):null;
    const raceOptions=RACES.map(name=>({name,selected:name===race}));
    const available=SUPPORTED_CLASSES.filter(name=>legalClass(race,name));
    const classOptions=available.map(name=>({name,selected:name===className}));
    const levels=this.actor.system.history.map((entry,index)=>({number:index+1,className:entry.className,originalHpRoll:entry.originalHpRoll,hpGain:entry.hpGain,skillAward:entry.skillAward,skillPending:entry.skillAward==null,eligibleInt:entry.eligibleInt,trainingAward:entry.trainingAward,trainingComplete:entry.trainingComplete}));
    const earnedBaseSkills=levels.reduce((sum,entry)=>sum+(entry.skillAward??0),0);
    const classLevel=this.actor.system.history.filter(e=>String(e.className).toLowerCase().replace(/[\s-]/g,"")===String(className).toLowerCase().replace(/[\s-]/g,"")).length;
    const spellChoices=classSpellChoices(className,classLevel);
    const items=this.actor.items.map(i=>{
      const skill=i.type==="skill"&&i.system.skillId?skillNameFor(i.system.skillId):null;
      const key=skill?skillAbility(skill,className,this.actor.system.abilities):null;
      return {id:i.id,name:i.name,type:i.type,status:i.system.status,category:i.system.category,damage:i.system.damage,acBonus:i.system.acBonus,formula:i.system.formula,spellLevel:i.system.spellLevel,spellState:i.system.spellState,manaCost:i.system.manaCost,skillAbility:key?.toUpperCase(),skillRanks:i.system.skillRanks,skillMisc:i.system.skillMisc,canRollSkill:!!key};
    });
    const equipmentPack=game.packs.get("eqrpg-clean.equipment");
    let equipmentChoices=[];
    if (equipmentPack) {
      try {
        const index=await equipmentPack.getIndex({fields:["system.category"]});
        equipmentChoices=index.map(entry=>({id:entry._id,name:entry.name,category:entry.system?.category??"gear"})).sort((a,b)=>a.category.localeCompare(b.category)||a.name.localeCompare(b.name));
      } catch(error) {console.error("EQRPG equipment index",error);}
    }
    return {...await super._prepareContext(options),actor:this.actor,system:this.actor.system,abilities,physicalAbilities:abilities.slice(0,3),mentalAbilities:abilities.slice(3),isPointBuy,pointBuy,classReference,progression,derived,manaReference,levels,earnedBaseSkills,raceOptions,classOptions,spellChoices,classLevel,skillNames:SKILL_NAMES,items,equipmentChoices,unknownRace:race&&!RACES.includes(race)?race:null,unknownClass:className&&!available.includes(className)?className:null,hasRecordedLevel:!!this.actor.system.history.length,canRecordFirstLevel:this.actor.type==="character" && !this.actor.system.history.length && this.isEditable,canRecordNextLevel:this.actor.type==="character" && !!progression && progression.level<30 && this.isEditable,editable:this.isEditable};
  }
  static async applyPointBuy() {
    const actor=this.actor;
    if (actor.type!=="character" || !this.isEditable || actor.system.history.length || !actor.system.identity.rulesVersion.startsWith("point-buy")) return;
    const race=this.element.querySelector('[data-race-choice]')?.value;
    if (!RACES.includes(race)) return ui.notifications.warn("Choose a playable race first.");
    const base={};
    for (const key of ["str","dex","con","int","wis","cha"]) {
      const value=this.element.querySelector(`[data-base-score="${key}"]`)?.value;
      if (!/^(0|[1-9]\d*)$/.test(value??"")) return ui.notifications.warn("Enter whole purchased scores from 1 to 18.");
      base[key]=Number(value);
    }
    const budget=pointBuySummary(base);
    if (!budget?.valid) return ui.notifications.warn("Purchased scores must be at most 18 and use no more than 27 points (PHB 26).");
    const effective=startingAbilities(base,race);
    if (Object.values(effective).some(score=>score<0)) return ui.notifications.warn("The selected base and racial adjustments would produce a negative score.");
    const className=actor.system.identity.className;
    await actor.update({"system.identity.race":race,"system.identity.className":legalClass(race,className)?className:"","system.creation.base":base,"system.abilities":effective});
    ui.notifications.info(`${actor.name}: ${budget.spent}/27 points spent; ${budget.remaining} remain. Racial adjustments applied once.`);
  }
  static async startPointBuy() {
    const actor=this.actor;
    if (actor.type!=="character" || !this.isEditable || actor.system.history.length || actor.system.identity.rulesVersion.startsWith("point-buy")) return;
    const confirmed=await foundry.applications.api.DialogV2.confirm({window:{title:"Start PHB point buy"},content:"<p>Start a new 27-point purchase for this unfinished character? This replaces the existing manually entered ability scores with purchased scores of 8. Existing recorded levels cannot use this conversion.</p>"});
    if (!confirmed || actor.system.history.length) return;
    const base=Object.fromEntries(["str","dex","con","int","wis","cha"].map(key=>[key,8]));
    await actor.update({"system.identity.rulesVersion":"point-buy-v1","system.creation.base":base,"system.abilities":startingAbilities(base,actor.system.identity.race)??base});
  }
  static async createItem(event,button) {
    const type=this.element.querySelector('[data-entry-type]')?.value;
    if (!this.isEditable || !new Set(["equipment","spell","feature","skill"]).has(type)) return;
    const [item]=await this.actor.createEmbeddedDocuments("Item",[{name:`New ${type}`,type}]);
    item?.sheet.render(true);
  }
  static async addEquipment() {
    if (!this.isEditable) return;
    const id=this.element.querySelector("[data-equipment-choice]")?.value;
    if (!/^[a-zA-Z0-9]{16}$/.test(id??"")) return ui.notifications.warn("Choose an item from the compendium.");
    const pack=game.packs.get("eqrpg-clean.equipment");
    if (!pack) return ui.notifications.error("The equipment compendium is unavailable.");
    const source=await pack.getDocument(id);
    if (!source || source.type!=="equipment") return ui.notifications.warn("That equipment entry is unavailable.");
    const data=source.toObject();
    delete data._id;
    delete data._key;
    const [created]=await this.actor.createEmbeddedDocuments("Item",[data]);
    ui.notifications.info(`${created.name} added to ${this.actor.name}. Apply equipment effects manually.`);
  }
  static async addSkill() {
    if (!this.isEditable) return;
    const name=this.element.querySelector('[data-skill-choice]')?.value;
    if (!SKILL_NAMES.includes(name)) return ui.notifications.warn("Select a skill first.");
    if (this.actor.items.some(item=>item.type==="skill" && skillNameFor(item.system.skillId||item.name)===name && item.name===name)) return ui.notifications.warn("That skill is already on this sheet. Add another entry manually for a separate specialty.");
    const [item]=await this.actor.createEmbeddedDocuments("Item",[{name,type:"skill",system:{skillId:name,skillRanks:0,skillMisc:0,status:"raw",source:"PHB Chapter 4, skill entry; verify class access and training"}}]);
    item?.sheet.render(true);
  }
  static async addSpell() {
    if (!this.isEditable || this.actor.type!=="character") return;
    const selected=this.element.querySelector('[data-spell-choice]')?.value;
    if (!/^(0|[1-9]\d*)$/.test(selected??"")) return ui.notifications.warn("Select a spell first.");
    const className=this.actor.system.identity.className;
    const classLevel=this.actor.system.history.filter(e=>String(e.className).toLowerCase().replace(/[\s-]/g,"")===String(className).toLowerCase().replace(/[\s-]/g,"")).length;
    const spell=classSpellChoices(className,classLevel)[Number(selected)];
    if (!spell) return ui.notifications.warn("This class level does not offer that spell. Reopen the sheet and try again.");
    if (this.actor.items.some(i=>i.type==="spell" && i.name===spell.name && i.system.spellLevel===spell.level)) return ui.notifications.warn("That spell is already on this sheet.");
    const reviewed=reviewedSpell(className,spell.name,spell.level);
    const provisional=provisionalSpellCost(className,spell.name,spell.level);
    const [item]=await this.actor.createEmbeddedDocuments("Item",[{name:spell.name,type:"spell",system:{spellLevel:spell.level,manaCost:reviewed?.mana??provisional,formula:reviewed?.formula??"",spellClass:className,spellState:"reference",status:reviewed?"raw":"unverified",source:reviewed?.source??"Provisional earlier catalog; verify against supplied PHB",description:reviewed?.effect??"Name, class level and any prefilled mana cost are provisional from the earlier project. Verify cost, effect, target, save, resistance, components and timing against the PHB before casting."}}]);
    item?.sheet.render(true);
  }
  static async openItem(event,button) {
    this.actor.items.get(button.dataset.itemId)?.sheet.render(true);
  }
  static async castSpell(event,button) {
    const actor=this.actor, item=actor.items.get(button.dataset.itemId);
    if (!this.isEditable || !item || item.type!=="spell" || castingSpells.has(actor.id)) return;
    const spell=item.system, cost=spell.manaCost;
    if (spell.spellState==="reference") return ui.notifications.warn("Record this spell as learned or prepared after checking training before casting.");
    const spellClass=String(spell.spellClass||actor.system.identity.className).toLowerCase().replace(/[\s-]/g,"");
    const owned=actor.system.history.filter(e=>String(e.className).toLowerCase().replace(/[\s-]/g,"")===spellClass);
    if (!Number.isInteger(spell.spellLevel) || spell.spellLevel<1 || spell.spellLevel>maximumSpellLevel(spellClass,owned.length)) return ui.notifications.warn("This recorded class level cannot cast that spell level.");
    if (new Set(["beastlord","paladin","ranger","shadowknight"]).has(spellClass)) {
      if (owned.length<5 || !owned[4].trainingComplete) return ui.notifications.warn("The hybrid's first spellcasting level must finish training before casting.");
    }
    const capacity=manaCapacity(actor.system.history,actor.system.abilities);
    if (!capacity) return ui.notifications.warn("Multiple mana pools need separate accounting; resolve this cast with the GM.");
    if (!capacity.maximum) return ui.notifications.warn("This caster has no active mana capacity for this spell.");
    if (!Number.isInteger(cost) || cost<0) return ui.notifications.warn("Enter a verified mana cost in the spell entry first.");
    const mana=actor.system.resources.mana;
    if (mana.value<cost) return ui.notifications.warn(`Not enough mana to cast ${item.name} (${cost} required).`);
    const snapshot=actor._stats?.modifiedTime;
    const target=[...game.user.targets].map(t=>t.name).join(", ")||"GM-selected target";
    const confirmed=await foundry.applications.api.DialogV2.confirm({window:{title:`Cast ${item.name}`},content:`<p><strong>${Handlebars.escapeExpression(item.name)}</strong> (level ${spell.spellLevel}, ${cost} mana). Target: ${Handlebars.escapeExpression(target)}.</p><p>${Handlebars.escapeExpression(spell.description||"Resolve the effect with the GM.")}</p><p>${spell.status==="unverified"?"Unverified lookup: confirm class access, cost, effect, save, resistance, components and timing against the PHB.":"Confirm range, timing, components, target defenses, and training."} Target HP and conditions are applied manually.</p><p>Mana ${mana.value} → ${mana.value-cost}.</p>`,yes:{label:"Spend mana and cast"},no:{label:"Cancel"}});
    if (!confirmed) return;
    if (actor._stats?.modifiedTime!==snapshot || !actor.items.has(item.id) || actor.system.resources.mana.value<cost) return ui.notifications.warn("The character changed during casting. Review and try again.");
    castingSpells.add(actor.id);
    try {
      let roll=null;
      if (spell.formula?.trim()) {
        try {roll=await new Roll(spell.formula,actor.getRollData()).evaluate();}
        catch(error) {console.error("EQRPG spell formula",error);return ui.notifications.error("Spell formula is invalid. No mana was spent.");}
      }
      const before=actor.system.resources.mana.value;
      await actor.update({"system.resources.mana.value":before-cost});
      const flavor=`${Handlebars.escapeExpression(actor.name)} casts ${Handlebars.escapeExpression(item.name)} on ${Handlebars.escapeExpression(target)} (mana ${before} → ${before-cost}). ${Handlebars.escapeExpression(spell.description||"GM resolves effect.")} Save, resistance, mitigation, duration and target resources: GM adjudication.`;
      if (roll) await roll.toMessage({speaker:ChatMessage.getSpeaker({actor}),flavor});
      else await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}),content:`<p>${flavor}</p>`});
    } finally {castingSpells.delete(actor.id);}
  }
  static async deleteItem(event,button) {
    const item=this.actor.items.get(button.dataset.itemId);
    if (!this.isEditable || !item) return;
    const confirmed=await foundry.applications.api.DialogV2.confirm({window:{title:"Delete entry"},content:`<p>Delete ${Handlebars.escapeExpression(item.name)} from ${Handlebars.escapeExpression(this.actor.name)}?</p>`});
    if (confirmed && this.actor.items.has(item.id)) await item.delete();
  }
  static async rollItem(event,button) {
    const item=this.actor.items.get(button.dataset.itemId);
    if (item?.type==="skill" && item.system.skillId) {
      const name=item.system.skillId;
      const parts=skillRollParts(name,this.actor.system.identity.className,this.actor.system.abilities,Number(item.system.skillRanks),Number(item.system.skillMisc));
      if (parts) {
        if (parts.score===0) return ui.notifications.warn("A score of 0 has special rules; resolve this check with the GM.");
        const bonus=abilityModifier(parts.score)+parts.ranks+parts.misc;
        const roll=await new Roll(`1d20 + ${bonus}`).evaluate();
        return roll.toMessage({speaker:ChatMessage.getSpeaker({actor:this.actor}),flavor:`${Handlebars.escapeExpression(this.actor.name)}: ${Handlebars.escapeExpression(item.name)} (${parts.ability.toUpperCase()} ${abilityModifier(parts.score)>=0?"+":""}${abilityModifier(parts.score)}, ranks ${parts.ranks}, misc ${parts.misc}; check task/access with GM)`});
      }
    }
    if (!item?.system.formula?.trim()) return ui.notifications.warn("Open the entry and set a roll formula first.");
    try {
      const roll=await new Roll(item.system.formula,this.actor.getRollData()).evaluate();
      await roll.toMessage({speaker:ChatMessage.getSpeaker({actor:this.actor}),flavor:`${Handlebars.escapeExpression(this.actor.name)}: ${Handlebars.escapeExpression(item.name)} (${item.type}; ${Handlebars.escapeExpression(item.system.status)}; ${Handlebars.escapeExpression(item.system.source||"source not entered")})`});
    } catch (error) {ui.notifications.error(`Could not roll ${item.name}: check its formula.`);console.error("EQRPG item roll",error);}
  }
  static async adjustResource(event,button) {
    if (!this.isEditable || adjustingResources.has(this.actor.id)) return;
    const key=button.dataset.resource;
    if (!new Set(["hp","mana"]).has(key)) return;
    const field=this.element.querySelector(`[data-adjust-${key}]`);
    const input=field?.value?.trim();
    if (!/^[+-]?\d+$/.test(input??"")) return ui.notifications.warn("Enter a whole signed amount, such as -5 or +3.");
    const delta=Number(input),resource=this.actor.system.resources[key];
    if (!Number.isSafeInteger(delta) || delta===0) return ui.notifications.warn("Enter a nonzero whole amount.");
    const before=resource.value,next=before+delta;
    if (!Number.isSafeInteger(next) || (key==="mana" && (next<0 || next>resource.max))) return ui.notifications.warn("Mana must stay between zero and its recorded maximum.");
    adjustingResources.add(this.actor.id);
    try {
      await this.actor.update({[`system.resources.${key}.value`]:next});
      field.value="";
      await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor:this.actor}),content:`<p>${Handlebars.escapeExpression(this.actor.name)}: ${key.toUpperCase()} ${delta>0?"+":""}${delta} (${before} → ${next}). Manual adjustment; effects and mitigation adjudicated by the GM.</p>`});
    } finally {adjustingResources.delete(this.actor.id);}
  }
  static async recordFirstLevel() {
    const actor=this.actor;
    if (actor.type!=="character" || !actor.isOwner || actor.system.history.length || recordingFirstLevel.has(actor.id)) return ui.notifications.warn("First level has already been recorded or cannot be edited.");
    const identity=actor.system.identity;
    const pointBuy=identity.rulesVersion.startsWith("point-buy");
    const reference=classReferenceAt(identity.className,1);
    if (!reference || !legalClass(identity.race,reference.name)) return ui.notifications.warn("Select a permitted race and class combination before recording the first level (PHB 31).");
    if (pointBuy) {
      const budget=pointBuySummary(actor.system.creation.base);
      const expected=startingAbilities(actor.system.creation.base,identity.race);
      if (!budget?.valid || budget.remaining!==0 || !expected || Object.entries(expected).some(([key,score])=>score!==actor.system.abilities[key])) return ui.notifications.warn("Apply exactly 27 purchased points and racial adjustments before recording level 1.");
    }
    const hp=actor.system.resources.hp;
    const con=Number(actor.system.abilities.con);
    const intelligence=Number(actor.system.abilities.int);
    if (con<1 || intelligence<1) return ui.notifications.warn("Enter effective Constitution and Intelligence scores of at least 1 first.");
    const gained=firstLevelHitPoints(reference.hitDie,con);
    const skills=skillPointsForLevel(reference.name,identity.race,intelligence,true);
    const snapshot=actor._stats?.modifiedTime;
    const priorHp=hp.value!==0||hp.max!==0?`<p>Existing manually entered HP ${hp.value}/${hp.max} will be replaced with ${gained}/${gained} on confirmation.</p>`:"";
    const confirmed=await foundry.applications.api.DialogV2.confirm({window:{title:"Record first character level"},content:`<p>Record ${Handlebars.escapeExpression(reference.name)} level 1 for ${Handlebars.escapeExpression(actor.name)} (${Handlebars.escapeExpression(identity.race)})?</p><p>First hit die: maximum d${reference.hitDie}; Constitution modifier: ${abilityModifier(con)>=0?"+":""}${abilityModifier(con)}; starting current and maximum HP: <strong>${gained}/${gained}</strong>.</p>${priorHp}<p>Starting skill points: (${reference.skillBase} + INT modifier ${abilityModifier(intelligence)}) × 4, minimum 1 before quadrupling; racial extra ${skills.racialExtra}; total <strong>${skills.total}</strong>. Earn 5 training points.</p><p>Confirm after checking effective abilities. Skill spending, mana and class abilities still require GM review and training.</p>`,yes:{label:"Record level 1"},no:{label:"Cancel"}});
    if (!confirmed) return;
    if (actor.system.history.length || actor._stats?.modifiedTime!==snapshot) return ui.notifications.warn("Character changed while confirmation was open. Reopen the action and review the current values.");
    recordingFirstLevel.add(actor.id);
    try {
      const first=[{className:reference.name,originalHpRoll:reference.hitDie,hpGain:gained,skillAward:skills.total,eligibleInt:intelligence,trainingAward:5,trainingComplete:false}];
      const other=legacyCombatOther(first,actor.system.abilities,actor.system.combat);
      const capacity=manaCapacity(first,actor.system.abilities);
      const freshPool=capacity?.maximum>0 && actor.system.resources.mana.max===0;
      await actor.update({"system.history":first,"system.identity.className":reference.name,"system.identity.level":1,"system.identity.rulesVersion":pointBuy?"point-buy-recorded-v1":"recorded-v1","system.resources.hp.value":gained,"system.resources.hp.max":gained,"system.resources.mana.max":freshPool?capacity.maximum:actor.system.resources.mana.max,"system.resources.mana.value":freshPool?capacity.maximum:actor.system.resources.mana.value,"system.combat.derivedVersion":1,"system.combat.other":other});
      ui.notifications.info(`${actor.name}: first level recorded; skill and training spending remain pending.`);
    } finally {recordingFirstLevel.delete(actor.id);}
  }
  static async recordNextLevel() {
    const actor=this.actor;
    const history=actor.system.history;
    const current=progressionForHistory(history);
    if (actor.type!=="character" || !actor.isOwner || !current || current.level>=30 || recordingFirstLevel.has(actor.id)) return ui.notifications.warn("This character has no valid advancement history, is at level 30, or is already advancing.");
    const className=actor.system.identity.className;
    const classLevel=history.filter(e=>e.className.toLowerCase().replace(/[\s-]/g,"")===className.toLowerCase().replace(/[\s-]/g,"")).length+1;
    const reference=classReferenceAt(className,classLevel);
    if (!reference || !legalClass(actor.system.identity.race,reference.name)) return ui.notifications.warn("Choose a class permitted for this character's race (PHB 31). Check other multiclass requirements with the GM.");
    const hp=actor.system.resources.hp;
    const con=Number(actor.system.abilities.con), intelligence=Number(actor.system.abilities.int);
    if (con<1 || intelligence<1 || !Number.isInteger(hp.value) || !Number.isInteger(hp.max)) return ui.notifications.warn("Enter valid effective CON, INT, and HP values before advancing.");
    const snapshot=actor._stats?.modifiedTime;
    recordingFirstLevel.add(actor.id);
    try {
      const die=await new Roll(`1d${reference.hitDie}`).evaluate();
      await die.toMessage({speaker:ChatMessage.getSpeaker({actor}),flavor:`${actor.name}: ${reference.name} level ${classLevel} original HP die (PHB 50)`});
      const gained=Math.max(1,die.total+abilityModifier(con));
      const skills=skillPointsForLevel(reference.name,actor.system.identity.race,intelligence);
      const skillAward=skills.total;
      const next=progressionForHistory([...history,{className:reference.name}]);
      if (!next) return ui.notifications.warn("Unable to calculate this class progression.");
      const confirmed=await foundry.applications.api.DialogV2.confirm({window:{title:"Record character level"},content:`<p>${Handlebars.escapeExpression(actor.name)}: ${Handlebars.escapeExpression(reference.name)} ${classLevel} (character level ${next.level}).</p><p>HP die ${die.total} + CON ${abilityModifier(con)} = <strong>+${gained} HP</strong>. Current HP ${hp.value} → ${hp.value+gained}; maximum ${hp.max} → ${hp.max+gained}.</p><p>Base BAB ${current.bab} → ${next.bab}; Fort ${current.fort} → ${next.fort}; Ref ${current.reflex} → ${next.reflex}; Will ${current.will} → ${next.will}.</p><p>Skill award ${skillAward} (${skills.classPoints} class + ${skills.racialExtra} racial) and 5 training points. PHB p. 105 uses eligible INT held for most of the previous level, excluding spell and item bonuses. Confirm that ${intelligence} meets that rule; if it does not, cancel and leave the award for GM adjudication.</p><p>Confirm only if alive and conscious and the GM checked class eligibility and outstanding effects.</p>`,yes:{label:"Record level"},no:{label:"Cancel"}});
      if (!confirmed) return;
      if (actor._stats?.modifiedTime!==snapshot || actor.system.history.length!==history.length) return ui.notifications.warn("Character changed during advancement. Review and try again.");
      const nextHistory=[...history.map(e=>e.toObject?.()??e),{className:reference.name,originalHpRoll:die.total,hpGain:gained,skillAward,eligibleInt:intelligence,trainingAward:5,trainingComplete:false}];
      const priorMana=manaCapacity(history,actor.system.abilities),nextMana=manaCapacity(nextHistory,actor.system.abilities);
      const manaDelta=priorMana&&nextMana&&priorMana.pool===nextMana.pool?nextMana.maximum-priorMana.maximum:0;
      await actor.update({"system.history":nextHistory,"system.identity.className":reference.name,"system.identity.level":next.level,"system.identity.rulesVersion":actor.system.identity.rulesVersion.startsWith("point-buy")?"point-buy-recorded-v1":"recorded-v1","system.resources.hp.value":hp.value+gained,"system.resources.hp.max":hp.max+gained,"system.resources.mana.max":Math.max(0,actor.system.resources.mana.max+manaDelta)});
      ui.notifications.info(`${actor.name}: level ${next.level} recorded. Skill spending and training remain pending.`);
    } finally {recordingFirstLevel.delete(actor.id);}
  }
  static async markTraining(event,button) {
    if (!this.isEditable || this.actor.type!=="character") return;
    const index=Number(button.dataset.levelIndex),history=this.actor.system.history;
    if (!Number.isInteger(index)||index<0||index>=history.length||history[index].trainingComplete) return;
    const confirmed=await foundry.applications.api.DialogV2.confirm({window:{title:"Complete level training"},content:`<p>Mark level ${index+1} training complete for ${Handlebars.escapeExpression(this.actor.name)}? Check the required mentor, time, costs and spell access with the GM first.</p>`});
    if (!confirmed || history[index].trainingComplete) return;
    const before=manaCapacity(history,this.actor.system.abilities);
    const updated=history.map((e,i)=>({...e.toObject?.()??e,trainingComplete:i===index?true:e.trainingComplete}));
    const after=manaCapacity(updated,this.actor.system.abilities);
    const increase=before&&after&&before.pool===after.pool?after.maximum-before.maximum:0;
    await this.actor.update({"system.history":updated,"system.resources.mana.max":this.actor.system.resources.mana.max+increase});
    ui.notifications.info(`Level ${index+1} training recorded. ${increase? `Maximum mana +${increase}; current mana unchanged.`:"No mana capacity change."}`);
  }
  static async rollAbility(event,button) {
    const key=button.dataset.ability;
    if (!new Set(["str","dex","con","int","wis","cha"]).has(key)) return;
    const actor=this.actor;
    const effective=actor.type==="character"&&actor.system.identity.rulesVersion.startsWith("point-buy")?startingAbilities(actor.system.creation.base,actor.system.identity.race):null;
    const score=Number(effective?.[key]??(actor.type==="character"&&actor.system.identity.rulesVersion.startsWith("point-buy")?actor.system.creation.base[key]:actor.system.abilities[key]));
    if (score===0) return ui.notifications.warn("A score of 0 has special rules; resolve this check with the GM.");
    const bonus=abilityModifier(score);
    const roll=await new Roll(`1d20 + ${bonus}`).evaluate();
    await roll.toMessage({speaker:ChatMessage.getSpeaker({actor:this.actor}),flavor:`${this.actor.name}: ${key.toUpperCase()} ability check (PHB 27)`});
  }
  static async roll(event,button) {
    const key=button.dataset.roll;
    const allowed=new Set(["initiative","attack","ranged","fortitude","reflex","will"]);
    if (!allowed.has(key)) return;
    const actor=this.actor;
    const base=derivedCombat(actor.system.history,actor.system.abilities,actor.system.combat.derivedVersion?actor.system.combat.other:legacyCombatOther(actor.system.history,actor.system.abilities,actor.system.combat));
    const bonus=Number(base?.[key]??actor.system.combat[key]);
    if (!Number.isFinite(bonus)) return ui.notifications.warn("Enter a valid modifier first.");
    const roll=new Roll(`1d20 + ${bonus}`);
    await roll.evaluate();
    await roll.toMessage({speaker:ChatMessage.getSpeaker({actor}),flavor:`${actor.name}: ${key} (manual modifier)`});
  }
}
class EntrySheet extends HandlebarsApplicationMixin(ItemSheetV2) {
  static DEFAULT_OPTIONS={classes:["eq-clean","item"],tag:"form",position:{width:550,height:430},form:{submitOnChange:true,closeOnSubmit:false}};
  static PARTS={main:{template:"systems/eqrpg-clean/templates/item.hbs"}};
  async _prepareContext(options){
    const selected=this.item.system.skillId?skillNameFor(this.item.system.skillId):null;
    const actor=this.item.parent?.type==="character"||this.item.parent?.type==="npc"?this.item.parent:null;
    const ability=selected?skillAbility(selected,actor?.system.identity.className,actor?.system.abilities):null;
    return {...await super._prepareContext(options),item:this.item,system:this.item.system,skillOptions:SKILL_NAMES.map(name=>({name,selected:name===selected})),skillAbility:ability?.toUpperCase()??"Select skill and assign an actor"};
  }
}
Hooks.once("init",()=>{
  Handlebars.registerHelper("eqCleanEqual",(a,b)=>a===b);
  const {DocumentSheetConfig}=foundry.applications.apps;
  const BaseActor=CONFIG.Actor.documentClass;
  CONFIG.Actor.documentClass=class EQRPGActor extends BaseActor {
    getRollData() {return combatRollData(this.system,super.getRollData());}
  };
  CONFIG.Actor.dataModels={character:PersonData,npc:PersonData};
  CONFIG.Item.dataModels={equipment:EntryData,spell:EntryData,feature:EntryData,skill:EntryData};
  DocumentSheetConfig.registerSheet(foundry.documents.Actor,"eqrpg-clean",PersonSheet,{types:["character","npc"],makeDefault:true});
  DocumentSheetConfig.registerSheet(foundry.documents.Item,"eqrpg-clean",EntrySheet,{types:["equipment","spell","feature","skill"],makeDefault:true});
});

Hooks.once("ready",async()=>{
  if (!game.user.isGM) return;
  for (const actor of game.actors) {
    if (actor.type!=="character" || !actor.system.history.length || actor.system.combat.derivedVersion) continue;
    const other=legacyCombatOther(actor.system.history,actor.system.abilities,actor.system.combat);
    if (!other) continue;
    try {await actor.update({"system.combat.other":other,"system.combat.derivedVersion":1});}
    catch(error) {console.error("EQRPG combat conversion",actor.name,error);}
  }
});

export {PersonSheet};
