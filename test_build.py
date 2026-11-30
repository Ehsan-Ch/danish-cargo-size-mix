import json
import unittest

from build import JS, RAW, build, render


class SnapshotTests(unittest.TestCase):
    def test_rebuild_matches_committed_data(self):
        data = build(json.loads(RAW.read_bytes()))
        self.assertEqual(JS.read_bytes(), render(data).encode())
        self.assertEqual(len(data["flags"]), 27)
        self.assertEqual(data["data"]["TOT"]["2025"], [[15742, 96960], [2624, 21339], [13096, 75157]])

    def test_missing_source_values_remain_missing(self):
        payload = json.loads(RAW.read_bytes())
        data = build(payload)
        self.assertEqual(
            sum(v is None for flag in data["data"].values() for year in flag.values() for row in year for v in row),
            len(payload["dataset"]["status"]),
        )
