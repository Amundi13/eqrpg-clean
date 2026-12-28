# EverQuest RPG Clean Rules

Foundry V14 game system ID `eqrpg-clean`. Install the testing build from `https://raw.githubusercontent.com/Amundi13/eqrpg-clean/testing/system.json` into a separate test world. The old `eqrpg` system and its worlds are unaffected.

## Testable table workflow (current testing build)

- New characters use PHB p. 26 point buy: enter six purchased scores, select one of 14 races, then Apply to save purchased and effective scores together. The 27-point budget and racial adjustments from PHB Tables 2-1/2-3 are calculated automatically; level 1 requires all 27 points spent. Existing characters retain manual effective scores. Unfinished legacy characters can explicitly start point buy after a confirmation. Choose a permitted class among all 15 PHB classes for the selected race.
- Record the first character level once to set both current and maximum HP to maximized class HD plus effective CON modifier (minimum 1; PHB pp. 27, 50 and approved OPEN-03B). If HP was entered manually first, confirmation previews its replacement. Subsequent levels roll their original HD in chat and preserve missing current HP when increasing maximum HP (approved REM-06A interpretation). Literal class BAB and base saves come from cited PHB tables. Skill points follow PHB p. 105, including first-level quadrupling and Human/Half Elf additions; the record also stores the INT used and five earned training points per level. For later levels confirm historical eligible INT with the GM before committing. The sheet shows the original rolls, HP gains and pending training. Recorded level is read-only on the sheet.
- Recorded class progression derives BAB, melee/ranged attacks, saves and initiative; enter additional modifiers in Other. AC remains manual. Foundry's combat tracker now reads derived initiative through Actor roll data. Adjust HP and mana with signed amounts and see the resulting resource change in chat. Record temporary HP, conditions and damage mitigation manually.
- Add equipment, spell, skill or feature entries from the actor sheet, edit their description, provenance, source and optional Foundry roll formula. Roll entries to chat. Casting a learned/prepared spell confirms and spends its recorded mana once; target effects still need GM resolution.
- Use Add skill to select a PHB Chapter 4 skill, then record ranks and any other modifier. The Check button uses the skill's own key ability: for example Climb STR, Hide DEX, Channeling CON, Knowledge INT, Heal WIS and Taunt CHA. Druid Animal Empathy uses WIS, Shadow Knight/Necromancer Meditation INT, and Trade Skill uses the higher of INT/WIS. INT still determines earned *skill points* at character creation and advancement. Older free-form skill entries with their own formulas keep those formulas until explicitly mapped to a catalog skill. Specialty, class access, training and situational bonuses require GM review.
- Spell lookup offers names and class spell levels for all five supported classes, filtered to the character's recorded class level. The names-only index was generated from the user's earlier project as a discovery aid; individual entries remain unverified until checked against the supplied PHB. Reviewed Minor Healing, Minor Shielding and Lifetap entries include cited mana costs. Adding a reference is not a learned or prepared spell; record that state explicitly after checking the PHB and training.
- See [TESTING.md](TESTING.md) for an encounter and refresh checklist.

## Rules and limits

The provided EQRPG PDFs are authoritative. Research under `output/character-core-v1.1/`, `output/skills-feats-v1/`, `output/spell-core-v1/` and `output/five-class-build-readiness/` informs this code; files under `sources/` stay read-only. Formula, description and status on an entry identify GM-verified RAW, interpretation, house rule or unverified material; they do not certify an entry automatically.

The system currently does **not** spend skill/training points, resolve class powers, XP, equipment effects, attack outcomes, most spell effects, pet behavior, turn economy, death, or combat conditions. Dedicated caster mana capacity and trained hybrid access have bounded automation; mixed arcane/divine pools still need separate accounting. Point buy covers starting racial adjustments only; later ability training, temporary changes and corrections are not automated. The spell index does not establish starting spell grants or certify its names, class levels or effects as RAW. A race is locked on the sheet after a recorded level; GM corrections remain manual. A manually entered class or level by itself is not historical advancement. See [the 1.0 release plan](docs/1.0-release-plan.md) for the complete target.

## Development checks

`node --test tests/*.mjs` and `node --check module/main.mjs`; parse `system.json`. The GitHub Actions testing release packages the testing branch. Complete the Foundry live journey in TESTING.md before calling a feature tested.
# Sheet layout (0.9.2)

The character and NPC sheets follow the printable sheet's order: identity, physical and mental abilities, defense and offense, then health. Skills, spells, equipment, advancement and notes remain below. The parchment and header styling are original CSS; no artwork from the printed sheet is bundled. Player, campaign, alignment, deity and experience are editable record fields without automated effects.

## Equipment compendium (0.9.3)

Open **EQ RPG Weapons and Gear** in Foundry's Compendium sidebar to browse 78 PHB table entries: 28 weapons, 13 armor suits, 6 shields, and 31 adventuring goods. Drag an entry to an actor, or choose it from **Equipment compendium** on the character sheet and click **Add to character**. Copies remain editable. Source, cost, weight, damage dice, critical, delay, armor bonus, check penalty and arcane failure are recorded where applicable. Combat modifiers, weapon proficiency, equipment state, ammunition, special effects and encumbrance are adjudicated manually; dice formulas roll only the listed base damage dice.

The pack is generated from `module/equipment-catalog.mjs` with `node scripts/build-equipment-pack.mjs` using the local Foundry application's `classic-level` package. Set `FOUNDRY_APP` to the Foundry app folder when it is installed elsewhere. The distributed LevelDB pack is committed so installations need no build step.

## Level progression and spell casting (0.9.4)

Recorded class levels now derive base attack, melee and ranged attack totals, Fortitude, Reflex, Will and initiative from the PHB class tables and the correct abilities. The **Other** fields accept gear, buffs and situational modifiers. Existing recorded characters are converted once by a GM when the world loads: a nonzero old manual total stays the same initially and then scales with future levels. AC remains manually entered. Level-up continues to record HP, earned skill points, training points and class features as a reference.

Dedicated caster maximum mana increases on level-up without refilling current mana. A hybrid's initial mana pool waits until its fifth class level is marked trained; the training button is in **Advancement and class record**. The single mana field cannot safely represent simultaneous arcane and divine pools; those multiclass characters need GM accounting.

An actor's spell entry has a **Cast** action. It checks recorded class and spell level, trained hybrid access, learned/prepared record state and mana, then confirms the cast, spends mana once and rolls the entered effect dice. The chat result records the target name, resource change and effect notes. Target HP, spell resistance, saving throws, duration, recast, interruption, components and conditions remain GM resolved. Minor Healing, Minor Shielding and Lifetap have PHB reviewed mana and effect notes. Other spell names and levels remain a provisional lookup from the prior project; enter and verify cost, effect and other details from the PHB before changing their record state or casting. This is a manual casting workflow for the wider catalog, not exhaustive automation or verification of every spell.

Version 0.9.5 also prefills **559 provisional mana costs** from the earlier project catalog, including the lookup's first-level spells for all five supported classes. These are explicitly unverified; the three reviewed profiles override them. A missing cost remains blank. A prefilled cost is a convenience for GM review, not a PHB confirmation.

Version 0.9.6 exposes the derived initiative and combat values to Foundry roll data, so the combat tracker uses the same initiative modifier shown on the sheet.

