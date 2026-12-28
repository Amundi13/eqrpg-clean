"""Transcribe all 15 class tables from the reviewed Character Core reference.

The source Markdown is reference-only; this script never edits it.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
REFERENCE = ROOT / "output/character-core-v1.1/03-class-reference.md"
DEST = Path(__file__).resolve().parents[1] / "module/class-tables.mjs"
text = REFERENCE.read_text(encoding="utf-8")
classes = ["Bard", "Beastlord", "Cleric", "Druid", "Enchanter", "Magician", "Monk",
           "Necromancer", "Paladin", "Ranger", "Rogue", "Shadow Knight", "Shaman",
           "Warrior", "Wizard"]
result = {}
for name in classes:
    match = re.search(rf"^## {re.escape(name)}\s*$([\s\S]*?)(?=^## |\Z)", text, re.M)
    assert match, name
    section = match.group(1)
    page = re.search(r"PHB printed p\.\s*(\d+).*?Table (3-\d+)", section)
    hit_die = re.search(r"Hit die d(\d+)", section)
    skill_base = re.search(r"Skill base (\d+)", section)
    assert page and hit_die and skill_base, name
    rows = []
    for line in section.splitlines():
        row = re.match(r"^\|\s*(\d+)\s*\|\s*\+?(\d+)\s*\|\s*\+?(\d+)\s*\|\s*\+?(\d+)\s*\|\s*\+?(\d+)\s*\|\s*(.*?)\s*\|$", line)
        if row:
            level, bab, fort, reflex, will = map(int, row.groups()[:5])
            rows.append({"level": level, "bab": bab, "fort": fort, "reflex": reflex, "will": will, "feature": row.group(6)})
    assert [row["level"] for row in rows] == list(range(1, 31)), (name, len(rows))
    result[name.lower().replace(" ", "")] = {
        "name": name, "source": f"PHB printed p. {page.group(1)}, Table {page.group(2)}",
        "hitDie": int(hit_die.group(1)), "skillBase": int(skill_base.group(1)), "levels": rows
    }
DEST.write_text("// Generated from the reviewed Character Core reference; run scripts/build-class-tables.py.\nexport const CLASS_TABLES = " + json.dumps(result, indent=2) + ";\n", encoding="utf-8")
print(f"Wrote {len(result)} reviewed class tables, {sum(len(c['levels']) for c in result.values())} rows")
