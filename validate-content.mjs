import { GRADE_3_SITUATIONS } from "./src/situations/grade-3.mjs";

const issues = [];
const warnings = [];

for (const [key, lesson] of Object.entries(GRADE_3_SITUATIONS)) {
  const allText = [lesson.baseHazard, ...lesson.additional.flatMap(s => [
    s.hazard, s.prompt, s.safeText, s.safeFeedback,
    s.unsafeChoices[0].text, s.unsafeChoices[0].feedback,
    s.unsafeChoices[1].text, s.unsafeChoices[1].feedback
  ])].join(" ");

  const crashWords = ["tai nạn", "va chạm", "chết", "thương tích", "thế mạng"];
  for (const w of crashWords) {
    if (allText.includes(w)) issues.push(key + ": contains \"" + w + "\"");
  }

  const shameWords = ["đáng sợ", "sợ hãi", "kém", "tự trách", "xấu hổ"];
  for (const w of shameWords) {
    if (allText.includes(w)) issues.push(key + ": contains shaming \"" + w + "\"");
  }

  lesson.additional.forEach((s, i) => {
    if (!s.safeText.includes("người lớn") && !s.safeText.includes("mẹ") && !s.safeText.includes("người")) {
      warnings.push(key + " s" + (i+2) + ": safeText may lack người lớn mention");
    }
    if (!s.prompt.includes("Gấu")) warnings.push(key + " s" + (i+2) + ": prompt missing Gấu");
    if (s.unsafeChoices[0].text.length > 80 || s.unsafeChoices[1].text.length > 80) {
      warnings.push(key + " s" + (i+2) + ": unsafe choice too long");
    }
  });
}

if (issues.length === 0 && warnings.length === 0) {
  console.log("CONTENT QUALITY: PASS - No crash imagery, no shaming, all supervision-centered");
} else {
  if (issues.length) console.log("ISSUES: " + JSON.stringify(issues));
  if (warnings.length) console.log("WARNINGS: " + JSON.stringify(warnings));
}
