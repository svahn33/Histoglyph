"""Build the public daily catalog from Histoglyph CSV exports."""
import csv, json, sys
from pathlib import Path

def rows(path):
    with open(path, encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))

places = {}
for row in rows(sys.argv[2]):
    place = {key: row[key] for key in ("name", "country", "verification_status")}
    for axis, limit in (("latitude", 90), ("longitude", 180)):
        place[axis] = float(row[axis])
        if not -limit <= place[axis] <= limit:
            raise ValueError(row["id"])
    places[row["id"]] = place

difficulty = json.loads(Path("data/difficulty.json").read_text())
people = {}
for row in rows(sys.argv[1]):
    if row["published"].lower() != "true":
        continue
    person = dict(difficulty=difficulty[row["id"]], id=row["id"], name=row["name"], answers=row["accepted_answers"].split("|"),
                  occupations=list(filter(None, row["occupations"].split("|"))))
    for event in ("birth", "death"):
        person[event+"_year"] = int(row[event+"_year"])
        person[event+"_place"] = places[row[event+"_place_id"]]
    if person["id"] in people or not person["name"]:
        raise ValueError(person["id"])
    people[person["id"]] = person
if len(people) < 10:
    raise ValueError("At least ten published people required")
Path("data/people.js").write_text("export default [\n" + ",\n".join(
    json.dumps(people[key], ensure_ascii=False) for key in sorted(people)) + "\n];\n")
print(len(people))
