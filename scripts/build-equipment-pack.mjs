import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import {WEAPONS,ARMOR,GEAR} from "../module/equipment-catalog.mjs";

const root=fileURLToPath(new URL("../",import.meta.url));
const app=process.env.FOUNDRY_APP ?? "C:/Foundry Virtual Tabletop/resources/app";
const require=createRequire(path.join(app,"package.json"));
const {ClassicLevel}=require("classic-level");
const pack=path.resolve(root,"packs/equipment");
const scratch=path.resolve(root,"packs/.equipment-build");
if (!pack.startsWith(root) || !scratch.startsWith(root)) throw Error("Pack output must stay in this repository");
if (fs.existsSync(scratch)) throw Error("Remove the previous incomplete build before retrying");
fs.mkdirSync(path.dirname(scratch),{recursive:true});
const db=new ClassicLevel(scratch,{valueEncoding:"utf8"});
const records=[];
for (const [name,damage,critical,range,weight,damageType,delay,price] of WEAPONS) {
  records.push({name,type:"equipment",img:"icons/svg/sword.svg",system:{category:"weapon",description:"PHB Table 7-5. Check size, proficiency, handedness, ammunition, ability modifier, and special rules before use.",source:"PHB p. 155-157, Table 7-5",status:"raw",damage,critical,range,weight,damageType,delay,price,quantity:1,formula:damage.includes("/")?"":damage}});
}
for (const [name,category,acBonus,maxDex,checkPenalty,spellFailure,weight,price] of ARMOR) {
  records.push({name,type:"equipment",img:"icons/svg/shield.svg",system:{category,description:category==="shield"&&acBonus===null?"Tower shield provides cover rather than a normal armor bonus; adjudicate manually.":"PHB Table 7-7 and arcane spell failure Table 7-8. Apply worn bonuses manually.",source:"PHB p. 161, Tables 7-7 and 7-8",status:"raw",acBonus,maxDex,checkPenalty,spellFailure,weight,price,quantity:1}});
}
for (const [name,weight,price] of GEAR) {
  records.push({name,type:"equipment",img:"icons/svg/item-bag.svg",system:{category:"gear",description:"PHB Table 7-9. Weight and price are reference data; usage and capacity are adjudicated manually.",source:"PHB pp. 161-162, Table 7-9",status:"raw",weight,price,quantity:1}});
}
await db.open();
try {
  for (const doc of records) {
    doc._id=crypto.createHash("sha256").update("eqrpg-clean/equipment/"+doc.system.category+"/"+doc.name).digest("hex").slice(0,16);
    doc._key="!items!"+doc._id;
    doc.effects=[];
    await db.put(doc._key,JSON.stringify(doc));
  }
} finally {await db.close();}
if (fs.existsSync(pack)) fs.rmSync(pack,{recursive:true});
fs.renameSync(scratch,pack);
console.log(`Built ${records.length} equipment entries: ${WEAPONS.length} weapons, ${ARMOR.length} armor/shields, ${GEAR.length} goods.`);

