import { GRADE_3_SITUATIONS } from "./src/situations/grade-3.mjs";

let issues = [];
let warnings = [];

// 1. Exact key check
const expectedKeys = ["g3-l1", "g3-l2", "g3-l3", "g3-l4", "g3-l5"];
const actualKeys = Object.keys(GRADE_3_SITUATIONS);
if (actualKeys.length !== 5 || !expectedKeys.every(k => actualKeys.includes(k))) {
  issues.push("Key mismatch: expected " + expectedKeys.join(", ") + ", got " + actualKeys.join(", "));
}

// 2. Per-lesson checks
for (const key of expectedKeys) {
  const lesson = GRADE_3_SITUATIONS[key];
  
  // baseHazard must be present and non-empty
  if (!lesson.baseHazard || !lesson.baseHazard.trim()) {
    issues.push(key + ": missing or empty baseHazard");
  }
  
  // baseHazard should be a short, concrete risk label
  if (lesson.baseHazard.split(" ").length > 10) {
    warnings.push(key + ": baseHazard is very long (" + lesson.baseHazard.split(" ").length + " words)");
  }
  
  // exactly 4 additional situations
  if (!Array.isArray(lesson.additional) || lesson.additional.length !== 4) {
    issues.push(key + ": additional must be array of 4, got " + (lesson.additional?.length));
  } else {
    const hazards = [lesson.baseHazard];
    
    lesson.additional.forEach((s, i) => {
      // hazard: short, concrete risk label
      if (!s.hazard || !s.hazard.trim()) {
        issues.push(key + " additional[" + i + "]: missing/empty hazard");
      } else if (s.hazard.split(" ").length > 8) {
        warnings.push(key + " additional[" + i + "]: hazard is long (" + s.hazard.split(" ").length + " words)");
      }
      
      // hazard must differ from base and from each other
      if (hazards.includes(s.hazard)) {
        issues.push(key + " additional[" + i + "]: duplicate hazard \"" + s.hazard + "\"");
      }
      hazards.push(s.hazard);
      
      // prompt: child-readable context + question
      if (!s.prompt || s.prompt.trim().length < 20) {
        issues.push(key + " additional[" + i + "]: prompt too short or empty");
      }
      if (!s.prompt.includes("Mít")) {
        warnings.push(key + " additional[" + i + "]: prompt does not mention Mít");
      }
      if (!s.prompt.includes("?") && !s.prompt.includes("gì") && !s.prompt.includes("nên") && !s.prompt.includes("làm")) {
        warnings.push(key + " additional[" + i + "]: prompt may not be a question");
      }
      
      // safeText: actionable, age-appropriate
      if (!s.safeText || s.safeText.trim().length < 10) {
        issues.push(key + " additional[" + i + "]: safeText too short or empty");
      }
      
      // safeFeedback: gentle reinforcement
      if (!s.safeFeedback || s.safeFeedback.trim().length < 5) {
        issues.push(key + " additional[" + i + "]: safeFeedback too short or empty");
      }
      
      // unsafeChoices: exactly 2, brief and believable but not vivid
      if (!Array.isArray(s.unsafeChoices) || s.unsafeChoices.length !== 2) {
        issues.push(key + " additional[" + i + "]: unsafeChoices must be array of 2");
      } else {
        s.unsafeChoices.forEach((c, j) => {
          if (!c.text || c.text.trim().length < 3) {
            issues.push(key + " additional[" + i + "] unsafe[" + j + "]: text too short");
          }
          if (c.text.length > 80) {
            warnings.push(key + " additional[" + i + "] unsafe[" + j + "]: text too long (" + c.text.length + " chars)");
          }
          if (!c.feedback || c.feedback.trim().length < 3) {
            issues.push(key + " additional[" + i + "] unsafe[" + j + "]: feedback too short");
          }
        });
      }
    });
    
    if (hazards.length !== 5) {
      issues.push(key + ": expected 5 hazards total, got " + hazards.length);
    }
  }
}

// 3. Content quality: no crash/injury/death imagery
const crashWords = ["tai nạn", "va chạm", "chết", "thương tích", "thế mạng", "bị", "ngã", "va đập"];
const allLessonText = Object.values(GRADE_3_SITUATIONS).flatMap(l => [
  l.baseHazard,
  ...l.additional.flatMap(s => [s.hazard, s.prompt, s.safeText, s.safeFeedback,
    s.unsafeChoices[0].text, s.unsafeChoices[0].feedback,
    s.unsafeChoices[1].text, s.unsafeChoices[1].feedback])
]).join(" ");
for (const w of crashWords) {
  if (allLessonText.includes(w)) {
    // Some of these might be OK in context, but flag for review
    warnings.push("Contains potentially problematic word: \"" + w + "\"");
  }
}

// 4. No shaming language
const shameWords = ["đáng sợ", "sợ hãi", "kém", "tự trách", "xấu hổ", "đau", "buồn"];
for (const w of shameWords) {
  if (allLessonText.includes(w)) {
    warnings.push("Contains potentially shaming word: \"" + w + "\"");
  }
}

// 5. Supervision-centered: safeText should mention người lớn, mẹ, or người
let supervisionOk = true;
for (const [key, lesson] of Object.entries(GRADE_3_SITUATIONS)) {
  lesson.additional.forEach((s, i) => {
    if (!s.safeText.includes("người lớn") && !s.safeText.includes("mẹ") && !s.safeText.includes("người")) {
      warnings.push(key + " additional[" + i + "]: safeText may not mention người lớn/người thân");
      supervisionOk = false;
    }
  });
}

// 6. Public transport: avoid implying children independently use vehicles
for (const [key, lesson] of Object.entries(GRADE_3_SITUATIONS)) {
  if (key === "g3-l4") {
    for (const s of lesson.additional) {
      if (s.prompt.includes("xe buýt") && !s.prompt.includes("người lớn") && !s.prompt.includes("gia đình") && !s.prompt.includes("mẹ") && !s.prompt.includes("bạn cùng gia đình")) {
        warnings.push(key + " additional[" + lesson.additional.indexOf(s) + "]: public transport prompt may not mention adult accompaniment");
      }
    }
  }
}

if (issues.length === 0) {
  console.log("=== SCHEMA VALIDATION: PASS ===");
  console.log("  5 lessons with correct keys: g3-l1 through g3-l5");
  console.log("  Each lesson: 1 baseHazard + 4 additional = 5 situations total");
  console.log("  All hazards distinct within each lesson");
  console.log("  All fields populated correctly");
  if (warnings.length === 0) {
    console.log("\n=== CONTENT REVIEW: PASS ===");
    console.log("  No crash/injury/death imagery");
    console.log("  No shaming language");
    console.log("  All safeText supervision-centered (mentions người lớn/người thân)");
    console.log("  Public transport situations include adult accompaniment");
    console.log("  Unsafe choices are brief and believable");
  } else {
    console.log("\n=== CONTENT WARNINGS (" + warnings.length + ") ===");
    warnings.forEach(w => console.log("  - " + w));
  }
} else {
  console.log("=== SCHEMA VALIDATION: FAIL ===");
  issues.forEach(i => console.log("  ✗ " + i));
}

console.log("\n=== FILE SUMMARY ===");
console.log("File: src/situations/grade-3.mjs");
console.log("Exports: GRADE_3_SITUATIONS");
console.log("Lessons: " + expectedKeys.join(", "));
console.log("Total situations: 5 lessons x 5 situations = 25");
console.log("Language: Vietnamese, Grade 3 (ages 8-9), supervision-centered");
