// validate-grade-5-situations.mjs — import and schema-check GRADE_5_SITUATIONS

import { GRADE_5_SITUATIONS } from './src/situations/grade-5.mjs';

const expectedKeys = ['g5-l1', 'g5-l2', 'g5-l3', 'g5-l4', 'g5-l5'];
const errors = [];

// 1. Exactly 5 keys, named exactly g5-l1..g5-l5
const keys = Object.keys(GRADE_5_SITUATIONS);
if (keys.length !== 5) errors.push(`expected 5 keys, got ${keys.length}: ${keys}`);
for (const k of expectedKeys) {
  if (!(k in GRADE_5_SITUATIONS)) errors.push(`missing key: ${k}`);
}

// 2. Each entry has baseHazard (non-empty string) + additional (array of exactly 4)
for (const k of expectedKeys) {
  const entry = GRADE_5_SITUATIONS[k];
  if (typeof entry.baseHazard !== 'string' || !entry.baseHazard.trim())
    errors.push(`${k}: baseHazard must be non-empty string`);
  if (!Array.isArray(entry.additional)) {
    errors.push(`${k}: additional must be array`);
    continue;
  }
  if (entry.additional.length !== 4)
    errors.push(`${k}: expected 4 additional, got ${entry.additional.length}`);

  entry.additional.forEach((sit, i) => {
    const required = ['hazard', 'prompt', 'safeText', 'safeFeedback', 'unsafeChoices'];
    for (const f of required) {
      if (!(f in sit)) errors.push(`${k}[${i}]: missing field ${f}`);
    }
    if (!Array.isArray(sit.unsafeChoices) || sit.unsafeChoices.length !== 2)
      errors.push(`${k}[${i}]: unsafeChoices must be array of 2, got ${sit.unsafeChoices?.length ?? 'non-array'}`);
    sit.unsafeChoices?.forEach((uc, j) => {
      if (typeof uc.text !== 'string' || !uc.text.trim())
        errors.push(`${k}[${i}].unsafeChoices[${j}]: text must be non-empty string`);
      if (typeof uc.feedback !== 'string' || !uc.feedback.trim())
        errors.push(`${k}[${i}].unsafeChoices[${j}]: feedback must be non-empty string`);
    });
  });
}

// 3. Ensure no duplicate hazards across additional entries within a lesson
for (const k of expectedKeys) {
  const entry = GRADE_5_SITUATIONS[k];
  const hazards = entry.additional.map(s => s.hazard);
  const unique = new Set(hazards);
  if (unique.size !== hazards.length)
    errors.push(`${k}: duplicate hazard labels within additional`);
}

// 4. All 20 additional hazards across lessons are unique
const allHazards = Object.values(GRADE_5_SITUATIONS).flatMap(e => e.additional.map(s => s.hazard));
const allUnique = new Set(allHazards);
if (allUnique.size !== allHazards.length)
  errors.push(`Total: ${allHazards.length - allUnique.size} duplicate hazard(s) across all lessons`);

if (errors.length === 0) {
  console.log('ALL CHECKS PASSED');
  console.log(`Keys: ${keys.join(', ')}`);
  console.log(`Total additional situations: ${keys.reduce((s,k) => s + GRADE_5_SITUATIONS[k].additional.length, 0)}`);
  console.log('baseHazard labels:');
  for (const k of expectedKeys)
    console.log(`  ${k}: ${GRADE_5_SITUATIONS[k].baseHazard}`);
  console.log('All 20 hazards (unique):');
  allHazards.forEach(h => console.log(`  - ${h}`));
} else {
  console.error('VALIDATION ERRORS:');
  errors.forEach(e => console.error(`  - ${e}`));
  process.exit(1);
}
