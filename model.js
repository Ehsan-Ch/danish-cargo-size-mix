const TYPE_NAMES = ["All cargo vessels", "Tankers", "Dry cargo vessels"];
const EFFECT_NAMES = ["Changes in size within types", "Changes in the mix of calls", "Published-total residual"];
const average = ([calls, thousands]) => calls > 0 && thousands !== null ? 1000 * thousands / calls : null;
const subtract = (after, before) => after == null || before == null ? null : after - before;

function compareSize(data, flag, base, target) {
  const before = data.data[flag][base];
  const after = data.data[flag][target];
  const detail = TYPE_NAMES.map((label, index) => ({
    label, baseCalls: before[index][0], targetCalls: after[index][0],
    baseGT: average(before[index]), targetGT: average(after[index]),
  }));
  const total = detail[0];
  const change = subtract(total.targetGT, total.baseGT);
  const types = detail.slice(1);
  let effects = null;
  if (change !== null && types.every(row => row.baseGT !== null && row.targetGT !== null)) {
    const baseCalls = types.reduce((sum, row) => sum + row.baseCalls, 0);
    const targetCalls = types.reduce((sum, row) => sum + row.targetCalls, 0);
    let within = 0;
    let mix = 0;
    for (const row of types) {
      const w0 = row.baseCalls / baseCalls;
      const w1 = row.targetCalls / targetCalls;
      within += (row.targetGT - row.baseGT) * (w0 + w1) / 2;
      mix += (w1 - w0) * (row.baseGT + row.targetGT) / 2;
    }
    effects = [within, mix, change - within - mix];
  }
  return {detail, total, change, effects};
}

function comparisonCsv(report, flag, base, target) {
  const rows = [
    ["flag", "base_year", "comparison_year", "measure", "item", "base_calls", "comparison_calls", "base_gt_per_call", "comparison_gt_per_call", "change_gt_per_call"],
    ...report.detail.map(row => [flag, base, target, "reported", row.label, row.baseCalls, row.targetCalls,
      row.baseGT?.toFixed(6), row.targetGT?.toFixed(6), subtract(row.targetGT, row.baseGT)?.toFixed(6)]),
    ...EFFECT_NAMES.map((label, index) => [flag, base, target, "decomposition", label, "", "", "", "", report.effects?.[index].toFixed(6)]),
  ];
  return rows.map(row => row.map(v => '"' + String(v ?? "").replaceAll('"', '""') + '"').join(",")).join("\r\n") + "\r\n";
}

if (typeof module !== "undefined") module.exports = {compareSize, average, comparisonCsv};
