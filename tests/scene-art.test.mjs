import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pickSceneArt, BACKDROPS, PROP_NAMES, ILLUSTRATION_FILES } from '../src/scene-art.mjs';
import { GRADES } from '../src/curriculum.mjs';

test('backdrops follow the situation content', () => {
  assert.equal(pickSceneArt({ hazard: 'đèn tín hiệu chưa cho phép' }).backdrop, 'road');
  assert.equal(pickSceneArt({ hazard: 'thuyền chở khách', prompt: 'Gấu lên thuyền' }).backdrop, 'water');
  assert.equal(pickSceneArt({ hazard: 'máy bay cất cánh', prompt: 'trong sân bay' }).backdrop, 'air');
  assert.equal(pickSceneArt({ hazard: 'tàu hỏa đang đến' }).backdrop, 'rail');
});

test('similar-sounding words do not trigger the wrong art', () => {
  assert.equal(pickSceneArt({ hazard: 'đồ chơi rơi xuống gần đường' }).backdrop, 'road', '"xuống" không phải "xuồng"');
  assert.equal(pickSceneArt({ hazard: 'đến một đoạn đường' }).props.includes('signal'), false, '"đến" không phải "đèn"');
  assert.equal(pickSceneArt({ hazard: 'công trình chắn vỉa hè' }).props.includes('school'), false, '"công trình" không phải "cổng trường"');
  assert.equal(pickSceneArt({ hazard: 'đèn tín hiệu' }).props.includes('signal'), true);
  assert.equal(pickSceneArt({ hazard: 'cổng trường đông người' }).props.includes('school'), true);
});

test('every one of the 125 situations gets valid art, and most get a matching prop', () => {
  let withProps = 0;
  for (const grade of GRADES) {
    for (const lesson of grade.lessons) {
      const signatures = new Set();
      for (const situation of lesson.situations) {
        const art = pickSceneArt(situation);
        assert.ok(BACKDROPS.includes(art.backdrop), `backdrop lạ: ${art.backdrop}`);
        for (const prop of art.props) assert.ok(PROP_NAMES.includes(prop), `đạo cụ lạ: ${prop}`);
        if (art.props.length) withProps += 1;
        signatures.add(`${art.backdrop}|${[...art.props].sort().join(',')}|${art.variant}`);
      }
      assert.ok(signatures.size >= 3, `${lesson.id}: năm tình huống cần cảnh khác nhau, có ${signatures.size}`);
    }
  }
  // 111/125 tình huống có đạo cụ khớp nội dung; số còn lại là tình huống trừu tượng
  // (bạn gọi từ xa, thái độ, tuyên truyền) vẽ nền đường bộ chung + người lớn đồng hành.
  assert.equal(withProps >= 110, true, `ít nhất 110/125 tình huống có đạo cụ phù hợp, có ${withProps}`);
});

test('all bundled illustration files exist and road situations map to valid illustrations', () => {
  for (const rel of ILLUSTRATION_FILES) {
    const abs = path.resolve(process.cwd(), rel.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(abs), `thiếu file minh họa: ${rel}`);
  }
  let illustrated = 0;
  for (const grade of GRADES) {
    for (const lesson of grade.lessons) {
      for (const situation of lesson.situations) {
        const art = pickSceneArt(situation);
        if (art.backdrop === 'road') {
          assert.ok(ILLUSTRATION_FILES.includes(art.image), `${situation.id}: thiếu tranh minh họa đường bộ hợp lệ`);
          illustrated += 1;
        } else {
          assert.equal(art.image, null, `${situation.id}: bối cảnh ${art.backdrop} không ghép nhầm tranh đường bộ`);
        }
      }
    }
  }
  assert.ok(illustrated >= 110, `ít nhất 110 tình huống đường bộ có tranh minh họa, có ${illustrated}`);
});
