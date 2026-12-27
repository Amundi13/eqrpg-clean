"""Build a names-only lookup index from the user's previous spell data.

The old dataset is a discovery aid, not rules authority. Entries are imported
as unverified references and never supply automatic costs or effects.
"""
import json
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
INPUT = ROOT / "eqrpg-foundry-system/module/packs/source/spells.json"
OUTPUT = Path(__file__).resolve().parents[1] / "module/spell-index.mjs"
CLASSES = {"druid", "necromancer", "ranger", "shadowknight", "shaman"}

entries = defaultdict(dict)
for spell in json.loads(INPUT.read_text(encoding="utf-8")):
    name = spell.get("name", "").strip()
    if not name:
        continue
    for designation in spell.get("system", {}).get("classLevels", []):
        cls, _, level = designation.lower().partition(":")
        if cls in CLASSES and level.isdecimal() and 1 <= int(level) <= 20:
            entries[cls][(name, int(level))] = True

if set(entries) != CLASSES:
    raise ValueError("Missing supported class")

index = {cls: [{"name": name, "level": level} for name, level in sorted(spells)]
         for cls, spells in sorted(entries.items())}
OUTPUT.write_text("// Unverified name and class-level lookup from prior user project.\n"
                  "// Verify each entry against the supplied PHB before using it.\n"
                  "export const SPELL_INDEX = " + json.dumps(index, ensure_ascii=False, separators=(",", ":")) + ";\n",
                  encoding="utf-8")
print({cls: len(spells) for cls, spells in index.items()})

