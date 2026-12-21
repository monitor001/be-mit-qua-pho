import { readFileSync, existsSync } from 'node:fs';

for (const n of ['1', '2', '3', '4', '5']) {
  const path = `../src/situations/grade-${n}.mjs`;
  if (!existsSync(new URL(path, import.meta.url))) { console.log(n, 'MISSING'); continue; }
  const mod = await import(path);
  const data = mod[`GRADE_${n}_SITUATIONS`];
  if (!data) { console.log(n, 'NO EXPORT'); continue; }
  const keys = Object.keys(data);
  const issues = [];
  let total = 0;
  for (const key of keys) {
    const entry = data[key];
    const additional = entry?.additional ?? [];
    total += additional.length;
    if (!entry?.baseHazard?.trim()) issues.push(`${key}:noBaseHazard`);
    if (additional.length !== 4) issues.push(`${key}:${additional.length}`);
    for (const item of additional) {
      if (!item?.hazard?.trim() || !item?.prompt?.trim() || !item?.safeText?.trim() || !item?.safeFeedback?.trim()) issues.push(`${key}:field`);
      if (!Array.isArray(item?.unsafeChoices) || item.unsafeChoices.length !== 2) issues.push(`${key}:choices`);
      for (const c of item?.unsafeChoices ?? []) if (!c?.text?.trim() || !c?.feedback?.trim()) issues.push(`${key}:choiceField`);
    }
    const hazards = additional.map((item) => item.hazard);
    if (new Set(hazards).size !== hazards.length) issues.push(`${key}:dupHazard`);
  }
  const foreign = /[ɀ-⇿぀-ヿ가-힯]/.test(readFileSync(new URL(path, import.meta.url), 'utf8'));
  console.log(n, 'keys=' + keys.length, keys.join(','), 'additional=' + total, 'foreignScript=' + foreign, 'issues=' + (issues.length ? issues.join('|') : 'none'));
}
