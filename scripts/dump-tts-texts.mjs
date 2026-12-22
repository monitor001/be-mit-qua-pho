// Xuất danh sách câu cần đọc tiếng Việt để tạo file âm thanh (VieNeu-TTS, chạy local).
import { writeFileSync } from 'node:fs';
import { GRADES } from '../src/curriculum.mjs';

const texts = [];
const push = (key, text) => {
  if (!text || !key) return;
  texts.push({ key, text: text.replace(/[.\s]+$/, '') });
};

for (const grade of GRADES) {
  for (const lesson of grade.lessons) {
    for (const situation of lesson.situations) {
      push(situation.id, `Nguy cơ: ${situation.hazard}. ${situation.prompt}`);
      for (const choice of situation.choices) {
        // Tách riêng: nội dung đáp án (nút loa) và lời khuyến nghị (đọc sau thông báo).
        push(`${situation.id}__ans-${choice.id}`, choice.text);
        push(`${situation.id}__fb-${choice.id}`, choice.feedback);
      }
    }
  }
}
push('verdict-correct', 'Đúng rồi!');
push('verdict-retry', 'Bé chọn chưa đúng rồi. Hãy thử lại nhé.');
push('complete', 'Bé đã hoàn thành bài này. Hãy cùng người lớn trò chuyện nhé.');

writeFileSync(new URL('./tts-texts.json', import.meta.url), JSON.stringify(texts, null, 2));
console.log('TEXTS', texts.length);
