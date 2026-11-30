"""Validate the archived SKIB21 data and generate the browser dataset."""
from argparse import ArgumentParser
from itertools import product
import json
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parent
RAW = ROOT / "data/skib21.json"
JS = ROOT / "data/size.js"
URL = "https://api.statbank.dk/v1/data/SKIB21/JSONSTAT?lang=en&FLAG=*&SKIBTYPE=*&ENHED=*&Tid=*"
AXES = ["FLAG", "SKIBTYPE", "ENHED", "ContentsCode", "Tid"]


def build(payload):
    cube = payload["dataset"]
    dim = cube["dimension"]
    if dim["id"] != AXES:
        raise ValueError("Unexpected axis order")
    keys = []
    for axis in AXES:
        index = dim[axis]["category"]["index"]
        if sorted(index.values()) != list(range(len(index))):
            raise ValueError(f"Invalid indices in {axis}")
        keys.append(sorted(index, key=index.get))
    flags, types, units, measure, years = keys
    if (dim["size"] != list(map(len, keys)) or "TOT" not in flags or
            types != ["40005", "40031", "40039"] or units != ["7000", "7001"] or measure != ["SKIB21"]):
        raise ValueError("Unexpected table shape or categories")
    if not years or years != [str(y) for y in range(1997, int(years[-1]) + 1)]:
        raise ValueError("Expected contiguous years from 1997")
    status = cube.get("status", {})
    for i, v in enumerate(cube["value"]):
        expected = ".." if v is None else None
        if status.get(str(i)) != expected or (v is not None and (type(v) is not int or v < 0)):
            raise ValueError(f"Unexpected source value at index {i}")
    rows = dict(zip(product(*keys), cube["value"], strict=True))
    labels = dim["FLAG"]["category"]["label"]
    return {
        "years": years,
        "updated": cube["updated"],
        "flags": [[code, "All flags" if code == "TOT" else labels[code]] for code in flags],
        "data": {
            flag: {year: [[rows[flag, t, u, "SKIB21", year] for u in units] for t in types] for year in years}
            for flag in flags
        },
    }


def render(data):
    return "const SKIB_DATA = " + json.dumps(data, separators=(",", ":")) + ";\n"


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--refresh", action="store_true")
    args = parser.parse_args()
    if args.refresh:
        with urlopen(URL, timeout=30) as response:
            snapshot = response.read()
    else:
        snapshot = RAW.read_bytes()
    result = build(json.loads(snapshot))
    if args.refresh:
        RAW.write_bytes(snapshot)
    JS.write_text(render(result), encoding="utf-8", newline="\n")
