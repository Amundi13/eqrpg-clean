# EverQuest RPG Clean Rules

Foundry V14 game system ID `eqrpg-clean`. Install the testing build from `https://raw.githubusercontent.com/Amundi13/eqrpg-clean/testing/system.json` into a separate test world. The old `eqrpg` system and its worlds are unaffected.

## Testable table workflow (0.5.1)

- Create a character or NPC. Choose one of the 14 PHB races; choose a race-permitted class among Druid, Necromancer, Ranger, Shadow Knight and Shaman. Set *effective* ability scores after racial adjustments manually. The PHB p. 31 legality table is enforced when recording levels.
- Record the first character level once to maximize its class HD and add CON (PHB pp. 27, 50); subsequent levels roll their original HD in chat and preserve missing current HP when increasing maximum HP (approved REM-06A interpretation). Literal class BAB and base saves come from cited PHB tables. The sheet shows the original rolls, HP gains and pending training for each recorded level. Later-level base skill awards are recorded from the currently entered effective INT score; verify historical eligible INT with the GM. Recorded level is read-only on the sheet.
- Enter manual AC, total attacks, saves, initiative, HP and mana. Buttons roll d20 with *entered* combat modifiers. Adjust HP and mana with signed amounts and see the resulting resource change in chat. Record temporary HP, conditions and damage mitigation manually.
- Add equipment, spell, skill or feature entries from the actor sheet, edit their description, provenance, source and optional Foundry roll formula. Roll entries to chat. Set spell costs and spell effects in descriptions and subtract mana with the sheet's manual mana action; add a separate entry for each skill, prepared spell or attack as needed. No item roll silently consumes resources or applies effects.
- See [TESTING.md](TESTING.md) for an encounter and refresh checklist.

## Rules and limits

The provided EQRPG PDFs are authoritative. Research under `output/character-core-v1.1/`, `output/skills-feats-v1/`, `output/spell-core-v1/` and `output/five-class-build-readiness/` informs this code; files under `sources/` stay read-only. Formula, description and status on an entry identify GM-verified RAW, interpretation, house rule or unverified material; they do not certify an entry automatically.

The system currently does **not** calculate starting skill grants, racial ability adjustments, mana capacity, class powers, training, XP, equipment effects, attack resolution, spell preparation/effects, pet behavior, turn economy, death, or combat conditions. First-level skill award remains pending. A race is locked on the sheet after a recorded level; GM corrections and migrations are not implemented. A manually entered class or level by itself is not historical advancement. Use the PDFs and GM adjudication for these parts during testing; do not treat a manual outcome as automated RAW.

## Development checks

`node --check module/main.mjs` and `node --check module/races.mjs`; parse `system.json`. The GitHub Actions testing release packages the testing branch. Complete the Foundry live journey in TESTING.md before calling a feature tested.

