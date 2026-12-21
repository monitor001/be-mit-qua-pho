// Báo cáo độ phủ minh hoạ: mỗi tình huống có backdrop/đạo cụ nào, tình huống nào chưa khớp gì.
import { GRADES } from '../src/curriculum.mjs';
import { pickSceneArt } from '../src/scene-art.mjs';

const rows = [];
for (const grade of GRADES) {
  for (const lesson of grade.lessons) {
    for (const situation of lesson.situations) {
      const art = pickSceneArt(situation);
      rows.push({
        id: situation.id,
        grade: grade.grade,
        lesson: lesson.title,
        hazard: situation.hazard,
        backdrop: art.backdrop,
        props: art.props,
      });
    }
  }
}

const noProps = rows.filter((row) => row.props.length === 0);
const weakRoad = rows.filter((row) => row.props.length === 0 && row.backdrop === 'road');
const byBackdrop = {};
const byProp = {};
for (const row of rows) {
  byBackdrop[row.backdrop] = (byBackdrop[row.backdrop] ?? 0) + 1;
  for (const prop of row.props) byProp[prop] = (byProp[prop] ?? 0) + 1;
}
console.log('TOTAL', rows.length);
console.log('BACKDROP', JSON.stringify(byBackdrop));
console.log('PROPS', JSON.stringify(byProp));
console.log('NO_PROPS', noProps.length, '(road và không đạo cụ:' + weakRoad.length + ')');
for (const row of weakRoad) console.log('  WEAK', row.id, '|', row.hazard);
for (const row of rows.slice(0, 12)) console.log('  SAMPLE', row.id, row.backdrop, row.props.join(','), '|', row.hazard);
