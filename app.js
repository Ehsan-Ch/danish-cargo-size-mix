const data = SKIB_DATA;
const el = id => document.getElementById(id);
const flags = new Map(data.flags);
const plain = new Intl.NumberFormat("en", {maximumFractionDigits:1});
const signed = new Intl.NumberFormat("en", {maximumFractionDigits:1, signDisplay:"exceptZero"});
const fmt = (value, sign = false) => value == null ? "—" : (sign ? signed : plain).format(value);
const years = data.years.slice().reverse();

for (const field of ["base", "target"]) {
  el(field).replaceChildren(...years.map(year => new Option(year, year)));
}
el("base").value = years[1];
el("flag").replaceChildren(...data.flags.map(([key,label]) => new Option(label, key)));

function selection() {
  const [flag, base, target] = ["flag","base","target"].map(id => el(id).value);
  return {flag, base, target, report:compareSize(data, flag, base, target)};
}

function fill(id, rows) {
  el(id).replaceChildren(...rows.map(([label, ...cells]) => {
    const row = document.createElement("tr");
    const head = document.createElement("th");
    head.scope = "row";
    head.textContent = label;
    row.append(head);
    for (const cell of cells) row.insertCell().textContent = fmt(cell);
    return row;
  }));
}

function renderEffects(effects) {
  el("effect-note").textContent = effects
    ? "Contributions in GT per call. Together they equal the change in the published average."
    : "Both years need calls and gross tonnage for each vessel type to estimate these effects.";
  if (!effects) {
    el("effects").replaceChildren();
    return;
  }
  const peak = Math.max(1, ...effects.map(Math.abs));
  el("effects").replaceChildren(...effects.map((value, i) => {
    const row = document.createElement("div");
    row.className = "effect";
    const label = document.createElement("span");
    label.textContent = EFFECT_NAMES[i];
    const track = document.createElement("span");
    track.className = "track";
    track.setAttribute("aria-hidden", "true");
    const bar = document.createElement("i");
    const width = 50 * Math.abs(value) / peak;
    bar.style.width = width + "%";
    bar.style.left = (value < 0 ? 50 - width : 50) + "%";
    if (value < 0) bar.className = "negative";
    track.append(bar);
    const amount = document.createElement("strong");
    amount.textContent = fmt(value, true);
    row.append(label, track, amount);
    return row;
  }));
}

function render() {
  const {flag, base, target, report} = selection();
  const {total, change, effects} = report;
  el("average").textContent = total.targetGT === null ? "—" : fmt(total.targetGT) + " GT";
  el("year-note").textContent = target + " · " + flags.get(flag);
  el("change").textContent = change === null ? "—" : fmt(change, true) + " GT";
  el("change-note").textContent = change === null || !total.baseGT ? "Percentage change unavailable" :
    fmt(100 * change / total.baseGT, true) + "% versus " + base;
  el("calls").textContent = fmt(total.targetCalls);
  const callChange = subtract(total.targetCalls, total.baseCalls);
  el("calls-note").textContent = callChange === null ? "Change unavailable" : fmt(callChange, true) + " calls versus " + base;
  for (const [id,label] of Object.entries({"base-calls":base + " calls","target-calls":target + " calls","base-gt":base + " GT/call","target-gt":target + " GT/call"})) {
    el(id).textContent = label;
  }
  fill("types", report.detail.map(row => [row.label,row.baseCalls,row.targetCalls,row.baseGT,row.targetGT]));
  fill("history", years.map(year => [year, data.data[flag][year][0][0], ...data.data[flag][year].map(average)]));
  renderEffects(effects);
}

for (const field of ["flag","base","target"]) el(field).addEventListener("change", render);
el("download").addEventListener("click", () => {
  const {flag, base, target, report} = selection();
  const csv = comparisonCsv(report, flags.get(flag), base, target);
  const url = URL.createObjectURL(new Blob(["\uFEFF",csv],{type:"text/csv;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "skib21-size-" + flag + "-" + base + "-" + target + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
render();
