const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const {test} = require("node:test");
const {compareSize, average, comparisonCsv} = require("./model.js");
const data = vm.runInNewContext(fs.readFileSync(path.join(__dirname,"data/size.js"),"utf8") + "\nSKIB_DATA");
function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-8, actual + " differs from " + expected);
}

test("matches 2024 and 2025 published ratios and independent decomposition", () => {
  const r = compareSize(data, "TOT", "2024", "2025");
  assert.equal(r.total.targetCalls, 15742);
  near(r.total.targetGT, 6159.319019184348);
  near(r.change, 763.6044762397469);
  near(r.effects[0], 778.371247499497);
  near(r.effects[1], -21.436121379617);
  near(r.effects[2], 6.669350119867);
});

test("all valid comparisons reconcile and reverse symmetrically", () => {
  for(const [flag] of data.flags) {
    for(const base of data.years) {
      for(const target of data.years) {
        const r = compareSize(data, flag, base, target);
        if (!r.effects) continue;
        near(r.effects.reduce((s,x) => s + x, 0), r.change);
        const back = compareSize(data, flag, target, base);
        r.effects.forEach((v,i) => near(v, -back.effects[i]));
      }
    }
  }
});

test("zero denominators and missing tonnage have no ratio", () => {
  assert.equal(average([0,0]), null);
  assert.equal(average([null,100]), null);
  assert.equal(average([2,null]), null);
  assert.equal(average([2,0]), 0);
  const missing = {data:{X:{a:[[10,55],[0,0],[10,55]],b:[[10,55],[1,5],[9,50]]}}};
  const r = compareSize(missing, "X", "a", "b");
  assert.equal(r.effects, null);
  assert.match(comparisonCsv(r,"Example","a","b"), /"decomposition","Changes in the mix of calls","","","","",""/);
});
