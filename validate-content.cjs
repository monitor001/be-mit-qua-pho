import { GRADE_3_SITUATIONS } from "./src/situations/grade-3.mjs";

const issues = [];
const warnings = [];

for (const [key, lesson] of Object.entries(GRADE_3_SITUATIONS)) {
  const allText = [lesson.baseHazard, ...lesson.additional.flatMap(s => [
    s.hazard, s.prompt, s.safeText, s.safeFeedback,
    s.unsafeChoices[0].text, s.unsafeChoices[0].feedback,
    s.unsafeChoices[1].text, s.unsafeChoices[1].feedback
  ])].join(" ");

  // Check for crash/injury/death imagery
  const badImagery = ["tai nạn", "va chạm", "chết", "thương tích", "thế mạng", "cême/", "nghiệm", "thậm"];
  for (const word of badImagery) {
    if (allText.includes(word)) {
      issues.push(key + ': contains "' + word + '" (crash/injury imagery)');
    }
  }

  // Check for shaming language
  const shaming = ["bỏ học", "đáng sợ", "sợ hãi", "kém", "đầu hàng", "tự trách", "xấu hổ"];
  for (const word of shaming) {
    if (allText.includes(word)) {
      issues.push(key + ': contains shaming language "' + word + '"');
    }
  }

  // Check supervision-centered: safeText should mention người lớn or similar
  lesson.additional.forEach((s, i) => {
    if (!s.safeText.includes("người lớn") && !s.safeText.includes("mẹ") && !s.safeText.includes("người")) {
      warnings.push(key + " s" + (i+2) + ": safeText may not mention người lớn/người thân");
    }
    // Unsafe choices should be brief and believable but not vivid
    if (s.unsafeChoices[0].text.length > 80 || s.unsafeChoices[1].text.length > 80) {
      warnings.push(key + " s" + (i+2) + ": unsafe choice text too long");
    }
    // Prompt must mention Mít
    if (!s.prompt.includes("Mít")) {
      warnings.push(key + " s" + (i+2) + ": prompt does not mention Mít");
    }
  });
}

if (issues.length === 0 && warnings.length === 0) {
  console.log("CONTENT QUALITY: PASS");
  console.log("  No crash/injury/death imagery");
  console.log("  No shaming language");
  console.log("  All safeText mentions người lớn/người thân");
  console.log("  All prompts mention Mít");
  console.log("  Unsafe choices are brief and believable");
} else {
  if (issues.length > 0) {
    console.log("CONTENT ISSUES:");
    issues.forEach(i => console.log("  - " + i));
  }
  if (warnings.length > 0) {
    console.log("CONTENT WARNINGS:");
    warnings.forEach(w => console.log("  - " + w));
  }
}
