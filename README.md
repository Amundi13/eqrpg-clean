# EverQuest RPG Clean Rules

Fresh Foundry V14 game system. Its ID is `eqrpg-clean`, separate from the existing `eqrpg` installation. No files or runtime modules are imported from the prior system.

## Install for local evaluation

After publishing the `testing` branch, Foundry's Install System manifest URL is `https://raw.githubusercontent.com/Amundi13/eqrpg-clean/testing/system.json`. Each push to `testing` updates a development release ZIP at the fixed `testing` tag. Create a **new test world** selecting **EverQuest RPG Clean Rules**. The old world's actors are not migrated automatically. Keep the old system and world intact.

For local evaluation before GitHub publication, copy this directory to the Foundry user data `Data/systems/eqrpg-clean` directory and restart Foundry.

## First working slice

- Character and NPC records store identity, abilities, HP, mana, temporary HP, manual combat modifiers, and notes.
- Equipment, spell, and feature records include a required provenance status and a source reference field.
- Attack, initiative, and three saves roll `1d20 + entered modifier` into chat. Current HP/mana and modifiers are entered manually.
- A level history schema holds original HP results, skill awards, and training completion for future guided advancement; the current UI does not award levels or invent history.

## Rules authority and boundaries

The provided `sources/Player_s Handbook.pdf`, `Game Master_s Guide.pdf`, and other supplied PDFs remain authoritative. Reference research lives in `output/character-core-v1.1/`, `output/skills-feats-v1/`, `output/spell-core-v1/`, and `output/five-class-build-readiness/`. The approved decisions in those directories govern interpretations and house rules. Their verification reports check research integrity and worked examples; they do **not** establish runtime compliance. The new package currently makes **no** automated claim about class progression, legal creation, feats, attack resolution, spell effects, training, or advancement. Enter totals from the PDFs and record the source on each item.

Next implementation gates: import reviewed class tables with source IDs; complete equipment and ordinary combat PDF audit; five legal level-one and level-four-to-five fixtures (Shaman, Druid, Shadow Knight, Ranger, Necromancer); then a repeatable encounter and live Foundry/Forge acceptance. Do not claim a playable campaign release until those gates pass.

## Development checks

`node --check module/main.mjs` and parse `system.json`. Browser sheet behavior and installation still require a local Foundry V14 test world.
