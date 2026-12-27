// Concise data from the user's scanned PHB, Chapter 7, Tables 7-5, 7-7, 7-8 and 7-9.
// Fields omitted from the catalog remain manual. Prices retain the printed coin unit.
// weapon: name, damage, critical, range increment (ft), weight (lb), type, delay, cost
export const WEAPONS = [
 ["Dagger","1d3","19-20/x2",10,1,"piercing", "quick","2 gp"],
 ["Club","1d6","x2",10,3,"blunt","standard","-"],
 ["Mace, light","1d6","x2",0,6,"blunt","standard","5 gp"],
 ["Mace, heavy","1d8","x2",0,12,"blunt","standard","12 gp"],
 ["Morningstar","1d10","x2",0,8,"blunt and piercing","slow","8 gp"],
 ["Shortspear","1d6","x3",20,3,"piercing","standard","2 gp"],
 ["Quarterstaff","1d6/1d6","x2",0,4,"blunt","standard","-"],
 ["Spear","1d8","x3",20,5,"piercing","standard","4 gp"],
 ["Dart","1d3","x2",20,.5,"piercing","quick","5 sp"],
 ["Sling","1d4","x2",50,0,"blunt","slow","-"],
 ["Javelin","1d6","x2",30,2,"piercing","standard","1 gp"],
 ["Kukri","1d4","18-20/x2",0,3,"slashing","standard","8 gp"],
 ["Axe, throwing","1d6","x2",10,4,"slashing","standard","8 gp"],
 ["Handaxe","1d6","x3",0,5,"slashing","standard","6 gp"],
 ["Sword, short","1d6","19-20/x2",0,3,"slashing","standard","10 gp"],
 ["Battleaxe","1d8","x3",0,7,"slashing","standard","10 gp"],
 ["Broad sword","1d10","x2",0,6,"slashing","slow","13 gp"],
 ["Longsword","1d8","19-20/x2",0,4,"slashing","standard","15 gp"],
 ["Rapier","1d4","18-20/x2",0,3,"piercing","quick","20 gp"],
 ["Scimitar","1d6","18-20/x2",0,4,"slashing","quick","15 gp"],
 ["Warhammer","1d8","x3",0,8,"blunt","standard","12 gp"],
 ["Greatsword","2d6","19-20/x2",0,15,"slashing","slow","50 gp"],
 ["Greataxe","2d6","x3",0,20,"slashing","slow","20 gp"],
 ["Glaive","1d12","x3",0,15,"slashing","slow","8 gp"],
 ["Halberd","1d12","x3",0,15,"piercing and slashing","standard","10 gp"],
 ["Longspear","1d8","x3",0,9,"piercing","standard","5 gp"],
 ["Shortbow","1d6","x3",60,2,"piercing","standard","30 gp"],
 ["Longbow","1d8","x3",100,3,"piercing","standard","75 gp"]
];
// armor/shield: name, category, AC bonus (null for cover), max DEX (null for shield),
// check penalty, spell failure %, weight, price
export const ARMOR = [
 ["Chain shirt","armor",4,4,-2,20,25,"100 gp"],
 ["Cloth","armor",1,8,0,0,10,"5 gp"],
 ["Leather","armor",2,6,0,10,15,"10 gp"],
 ["Raw silk","armor",2,9,0,0,7,"500 gp"],
 ["Studded leather","armor",3,5,-1,15,20,"25 gp"],
 ["Breastplate","armor",5,3,-4,25,30,"200 gp"],
 ["Chainmail","armor",5,2,-5,30,40,"150 gp"],
 ["Hide","armor",3,4,-3,20,25,"15 gp"],
 ["Scale mail","armor",4,3,-4,25,30,"50 gp"],
 ["Banded mail","armor",6,1,-6,35,35,"250 gp"],
 ["Half-plate","armor",7,0,-7,40,50,"600 gp"],
 ["Full plate","armor",8,1,-6,35,50,"1,500 gp"],
 ["Splint mail","armor",6,0,-7,40,45,"200 gp"],
 ["Buckler","shield",1,null,-1,5,5,"15 gp"],
 ["Shield, large, steel","shield",2,null,-2,15,15,"20 gp"],
 ["Shield, large, wooden","shield",2,null,-2,15,10,"7 gp"],
 ["Shield, small, steel","shield",1,null,-1,5,6,"9 gp"],
 ["Shield, small, wooden","shield",1,null,-1,5,5,"3 gp"],
 ["Shield, tower","shield",null,null,-10,50,45,"30 gp"]
];
// Selected table 7-9 adventuring goods: name, weight (lb; null for negligible), price.
export const GEAR = [
 ["Backpack (empty)",2,"2 gp"],["Barrel (empty)",30,"2 gp"],["Basket (empty)",1,"4 sp"],
 ["Bedroll",5,"1 sp"],["Bell",null,"1 gp"],["Blanket, winter",3,"5 sp"],
 ["Block and tackle",5,"5 gp"],["Bucket (empty)",2,"5 sp"],["Caltrops",2,"1 gp"],
 ["Candle",null,"1 cp"],["Chest (empty)",25,"2 gp"],["Flint and steel",null,"1 gp"],
 ["Grappling hook",4,"1 gp"],["Ink (1 oz. vial)",null,"8 gp"],["Ink pen",null,"1 sp"],
 ["Lamp, common",1,"1 sp"],["Lantern, hooded",2,"7 gp"],["Lantern, bull's-eye",3,"12 gp"],
 ["Oil (1-pint flask)",1,"1 sp"],["Paper (sheet)",null,"4 sp"],["Parchment (sheet)",null,"2 sp"],
 ["Piton",.5,"1 sp"],["Pouch, belt",3,"1 gp"],["Rations, trail (per day)",1,"5 sp"],
 ["Rope, hemp (50 ft.)",10,"1 gp"],["Rope, silk (50 ft.)",5,"10 gp"],
 ["Sack (empty)",.5,"1 sp"],["Spell component pouch",.25,"5 gp"],
 ["Tent",20,"10 gp"],["Torch",1,"1 cp"],["Water skin",4,"1 gp"]
];

