"""Write one row per company, preserving arrays and objects as JSON cells."""
import csv
import json
import sys
from pathlib import Path


def cell(value):
    if isinstance(value, (dict, list)):
        return json.dumps(value, ensure_ascii=False, separators=(",", ":"))
    if isinstance(value, str) and value.lstrip().startswith(("=", "+", "-", "@")):
        return "'" + value
    return value


companies = json.loads((Path(__file__).parents[1] / "data/companies.json").read_text())
# Optional event and portfolio associations may occur after the first row.
fields = list(dict.fromkeys(key for row in companies for key in row))
writer = csv.DictWriter(sys.stdout, fieldnames=fields)
writer.writeheader()
for company in companies:
    for key in ("events", "portfolios"):
        if key in fields:
            company.setdefault(key, [])
    writer.writerow({key: cell(value) for key, value in company.items()})
