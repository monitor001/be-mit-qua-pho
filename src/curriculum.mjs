import { createGame } from './game.mjs';
import { GRADE_1_SITUATIONS } from './situations/grade-1.mjs';
import { GRADE_2_SITUATIONS } from './situations/grade-2.mjs';
import { GRADE_3_SITUATIONS } from './situations/grade-3.mjs';
import { GRADE_4_SITUATIONS } from './situations/grade-4.mjs';
import { GRADE_5_SITUATIONS } from './situations/grade-5.mjs';

const SITUATIONS_BY_LESSON = Object.freeze({
  ...GRADE_1_SITUATIONS,
  ...GRADE_2_SITUATIONS,
  ...GRADE_3_SITUATIONS,
  ...GRADE_4_SITUATIONS,
  ...GRADE_5_SITUATIONS,
});

const choice = (id, text, safe, feedback) => ({ id, text, safe, feedback });
let lessonSequence = 0;

function arrangeChoices(safeText, safeFeedback, unsafeChoices, safePosition) {
  const safeChoice = choice('safe', safeText, true, safeFeedback);
  const distractors = unsafeChoices.map((item, index) => choice(`try-${index + 1}`, item.text, false, item.feedback));
  const ordered = [];
  for (let index = 0; index < 3; index += 1) {
    ordered.push(index === safePosition ? safeChoice : distractors.shift());
  }
  return ordered.map((item, index) => ({ ...item, icon: String(index + 1) }));
}

function lesson(id, title, objective, kind, icon, prompt, safeText, safeFeedback, wrongOne, feedbackOne, wrongTwo, feedbackTwo, teacherPrompt) {
  const lessonOrder = lessonSequence++;
  const source = SITUATIONS_BY_LESSON[id];
  if (!source || source.additional?.length !== 4) throw new Error(`Thiếu bốn tình huống bổ sung cho ${id}.`);

  const baseScene = {
    id,
    kind,
    icon,
    title,
    prompt,
    hazard: source.baseHazard,
    adultPresent: true,
    choices: arrangeChoices(safeText, safeFeedback, [
      { text: wrongOne, feedback: feedbackOne },
      { text: wrongTwo, feedback: feedbackTwo },
    ], lessonOrder % 3),
  };
  const additionalScenes = source.additional.map((situation, index) => ({
    id: `${id}-s${index + 2}`,
    kind,
    icon,
    title,
    prompt: situation.prompt,
    hazard: situation.hazard,
    adultPresent: true,
    choices: arrangeChoices(situation.safeText, situation.safeFeedback, situation.unsafeChoices, (lessonOrder + index + 1) % 3),
  }));
  return {
    id,
    title,
    objective,
    teacherPrompt,
    scene: baseScene,
    situations: [baseScene, ...additionalScenes],
  };
}

export const GRADES = [
  {
    id: 'grade-1', grade: 1, title: 'Lớp 1', icon: '🐾',
    overview: 'Nhận biết nguy cơ gần gũi; làm theo người lớn và tín hiệu.',
    reflectionPrompt: 'Em sẽ nhớ điều gì khi cùng người lớn đi trên đường đến trường?',
    bookTitle: 'Tài liệu Giáo dục an toàn giao thông dành cho học sinh lớp 1',
    lessons: [
      lesson('g1-l1', 'Đường em tới trường', 'Nhận biết nguy cơ trên đường đến trường và chọn lối đi theo hướng dẫn người lớn.', 'school-sidewalk', '🎒',
        'Trên đường tới trường, Mít thấy lối đi bộ và một đoạn đường có xe đang chạy. Mít làm gì?',
        'Đi cạnh mẹ trên lối đi bộ mà mẹ chọn.', 'Đúng rồi! Mít đi cạnh mẹ và theo lối an toàn.',
        'Tách khỏi mẹ để đi tắt.', 'Mít chưa tự tách khỏi mẹ; cùng chọn lối an toàn nhé.',
        'Mải nhìn đồ chơi bên kia đường.', 'Mình chú ý đường đi và người lớn đang dẫn nhé.',
        'Trên tuyến đường của em, người lớn sẽ dẫn em đi ở đâu?'),
      lesson('g1-l2', 'Đèn tín hiệu giao thông', 'Nhận biết tín hiệu đèn cơ bản; chờ cùng người lớn trước khi sang đường.', 'signal-red', '🚦',
        'Đèn dành cho người đi bộ đang đỏ. Mẹ và Mít nên làm gì?',
        'Dừng ở nơi chờ an toàn, nắm tay mẹ và đợi tín hiệu phù hợp.', 'Tốt lắm! Mít dừng và chờ cùng mẹ.',
        'Nghĩ rằng đường vắng thì đèn không quan trọng.', 'Mình vẫn làm theo tín hiệu và chờ mẹ hướng dẫn.',
        'Đi theo bạn mà không hỏi mẹ.', 'Mít ở cạnh mẹ và cùng chờ nhé.',
        'Tín hiệu nào cho em biết nên dừng và chờ?'),
      lesson('g1-l3', 'Đi bộ trên đường an toàn', 'Đi cùng người lớn, chú ý lối đi bộ và tránh mải chơi khi đang đi.', 'sidewalk', '🚶',
        'Mít đang đi với mẹ nhưng nghe bạn gọi từ phía lòng đường. Mít nên làm gì?',
        'Ở cạnh mẹ, tiếp tục đi theo lối người lớn hướng dẫn.', 'Chính xác! Mít không rời người lớn giữa đường đi.',
        'Chạy đến chỗ bạn ngay.', 'Mình không chạy ra đường; mẹ sẽ giúp Mít gặp bạn an toàn.',
        'Vừa đi vừa nhìn màn hình.', 'Mắt nhìn đường và đi cạnh mẹ nhé.',
        'Em sẽ làm gì nếu bị lạc khỏi người lớn?'),
      lesson('g1-l4', 'Ngồi an toàn trên các phương tiện giao thông', 'Lên, xuống và ngồi trên phương tiện theo hướng dẫn người lớn; giữ tay chân trong xe.', 'bus-stop', '🚌',
        'Xe đưa đón đã đến. Khi nào Mít lên xe và ngồi như thế nào?',
        'Chờ xe dừng hẳn, lên cùng người lớn rồi ngồi đúng chỗ.', 'Đúng rồi! Mít chờ xe dừng và làm theo người lớn.',
        'Lên khi xe còn đang lăn bánh.', 'Mình chờ xe dừng hẳn rồi mới lên nhé.',
        'Thò đầu ra ngoài cửa sổ để nhìn.', 'Tay chân và đầu luôn ở trong xe.',
        'Ai sẽ giúp em lên, xuống xe đưa đón an toàn?'),
      lesson('g1-l5', 'Nhớ đội mũ bảo hiểm', 'Hiểu rằng trẻ và người lái đều cần đội mũ bảo hiểm đúng cách khi đi xe máy.', 'moto-helmet', '🪖',
        'Mẹ chuẩn bị chở Mít bằng xe máy. Hai mẹ con cần làm gì trước khi xe chạy?',
        'Cả hai đội mũ vừa đầu và cài quai đúng cách.', 'Giỏi lắm! Mẹ kiểm tra mũ và quai cho cả hai.',
        'Chỉ mẹ đội mũ.', 'Mít cũng cần đội mũ bảo hiểm khi ngồi trên xe máy.',
        'Đội mũ nhưng để quai chưa cài.', 'Nhờ mẹ cài và kiểm tra quai trước khi đi.',
        'Cùng người lớn kiểm tra mũ và quai trước mỗi chuyến đi.'),
    ],
  },
  {
    id: 'grade-2', grade: 2, title: 'Lớp 2', icon: '🧭',
    overview: 'Chọn nơi vui chơi, qua đường và lên xuống xe an toàn.',
    reflectionPrompt: 'Em có thể nhờ ai giúp khi chưa chắc nơi chơi hoặc lối qua đường an toàn?',
    bookTitle: 'Tài liệu Giáo dục an toàn giao thông dành cho học sinh lớp 2',
    lessons: [
      lesson('g2-l1', 'Những nơi vui chơi an toàn', 'Chọn khu vui chơi tách khỏi dòng xe và có người lớn trông nom.', 'play-area', '🛝',
        'Mít muốn chơi bóng. Nơi nào phù hợp để chơi cùng bạn?',
        'Sân chơi có rào/tách khỏi đường và người lớn biết Mít ở đó.', 'Đúng rồi! Mình chơi ở nơi dành cho vui chơi, có người lớn trông nom.',
        'Lề đường nơi xe ra vào.', 'Lối xe chạy không phải sân chơi; hỏi người lớn chọn chỗ khác.',
        'Bãi đỗ xe đang có xe di chuyển.', 'Mình tránh khu vực xe ra vào và tìm sân chơi an toàn.',
        'Ở gần nhà em có nơi vui chơi nào cách xa xe cộ?'),
      lesson('g2-l2', 'Đi bộ qua đường an toàn', 'Chờ người lớn, dùng lối dành cho người đi bộ và tuân theo tín hiệu.', 'crosswalk', '🚸',
        'Mít và mẹ cần sang đường ở nơi có vạch và đèn. Mít làm gì?',
        'Nắm tay mẹ, chờ tín hiệu phù hợp rồi qua đúng lối cùng mẹ.', 'Tốt lắm! Mít dùng đúng lối và chờ cùng mẹ.',
        'Bước xuống khi đèn chưa cho phép.', 'Mình chờ tín hiệu phù hợp ở cạnh mẹ.',
        'Đi theo xe đang rẽ.', 'Mít không đi theo xe; hãy đợi mẹ dẫn qua.',
        'Nếu chưa nhìn thấy lối sang đường, em sẽ hỏi ai?'),
      lesson('g2-l3', 'Lên, xuống xe đạp, xe máy an toàn', 'Chỉ lên xuống khi xe đã dừng ở vị trí an toàn và có người lớn hỗ trợ.', 'moto-seat', '🛵',
        'Mẹ dừng xe ở nơi an toàn để đón Mít. Khi nào Mít xuống xe?',
        'Chờ mẹ báo xe đã dừng hẳn, quan sát và nhờ mẹ hỗ trợ.', 'Chính xác! Mít chờ xe dừng và làm theo mẹ.',
        'Nhảy xuống khi xe còn di chuyển.', 'Mình không xuống khi xe chạy; chờ mẹ giúp nhé.',
        'Xuống ngay phía có xe đang đi sát.', 'Mẹ sẽ chọn vị trí an toàn rồi giúp Mít xuống.',
        'Vì sao cần chờ xe dừng hẳn trước khi xuống?'),
      lesson('g2-l4', 'Biển báo hiệu giao thông đường bộ', 'Nhận ra biển báo là thông tin cần quan sát và hỏi người lớn khi chưa hiểu.', 'sign-warning', '🪧',
        'Mít thấy một biển báo mới trên đường. Mít nên làm gì?',
        'Quan sát từ nơi an toàn, hỏi mẹ ý nghĩa và làm theo hướng dẫn.', 'Đúng rồi! Biển báo giúp mọi người biết quy định/cảnh báo.',
        'Đoán rằng biển nào cũng cho phép qua đường.', 'Biển báo có nhiều ý nghĩa; mình không tự đoán nhé.',
        'Đến sát lòng đường để nhìn rõ hơn.', 'Mít đứng cạnh mẹ ở nơi an toàn rồi cùng quan sát.',
        'Em biết biển báo nào quanh trường? Hãy cùng người lớn xác nhận ý nghĩa.'),
      lesson('g2-l5', 'Chọn và đội mũ bảo hiểm đúng cách', 'Chọn mũ vừa đầu, đạt chuẩn và cài quai đúng cách với sự trợ giúp của người lớn.', 'moto-helmet', '🪖',
        'Mít thử mũ trước chuyến xe máy. Mẹ nên kiểm tra điều gì?',
        'Mũ vừa đầu, còn tốt, đạt quy chuẩn và quai được cài vừa chắc.', 'Tốt lắm! Mẹ giúp Mít chọn mũ phù hợp rồi kiểm tra quai.',
        'Mũ rộng nhưng trông đẹp.', 'Mũ cần vừa đầu và đạt quy chuẩn, không chỉ đẹp.',
        'Cài quai lỏng để dễ tháo.', 'Quai cần cài đúng cách; nhờ mẹ chỉnh giúp.',
        'Người lớn có thể giúp kiểm tra mũ vừa và quai đã cài chưa như thế nào?'),
    ],
  },
  {
    id: 'grade-3', grade: 3, title: 'Lớp 3', icon: '🏫',
    overview: 'Thực hành quanh cổng trường, giao lộ, phương tiện công cộng và xe đạp.',
    reflectionPrompt: 'Lớp em có thể làm gì để cổng trường an toàn và gọn gàng hơn?',
    bookTitle: 'Tài liệu Giáo dục an toàn giao thông dành cho học sinh lớp 3',
    lessons: [
      lesson('g3-l1', 'Cổng trường an toàn giao thông', 'Chờ đón ở khu vực được hướng dẫn, không tụ tập hoặc chạy ra luồng xe.', 'school-sidewalk', '🏫',
        'Tan học, cổng trường đông xe. Mít chờ người thân ở đâu?',
        'Ở điểm chờ theo hướng dẫn của trường, cạnh giáo viên/người lớn.', 'Đúng rồi! Mít chờ ở chỗ được hướng dẫn.',
        'Chen ra giữa luồng xe để tìm mẹ.', 'Mình không bước vào dòng xe; nhờ giáo viên giúp tìm mẹ.',
        'Đứng khuất sau xe đang lùi.', 'Mít đứng nơi nhìn thấy được và làm theo người lớn.',
        'Nhà trường có thể chỉ điểm đón học sinh an toàn ở đâu?'),
      lesson('g3-l2', 'Biển báo hiệu giao thông đường bộ', 'Nhận biết nhóm/ý nghĩa biển báo thông dụng và không tự ý bỏ qua chỉ dẫn.', 'sign-children', '🚸',
        'Biển báo trước cổng trường nhắc mọi người chú ý trẻ em. Mít nên làm gì?',
        'Đi với người lớn, quan sát và làm theo chỉ dẫn tại khu vực trường.', 'Chính xác! Biển báo nhắc chú ý; người lớn giúp Mít chọn cách đi.',
        'Xem biển như tín hiệu cho phép băng qua.', 'Biển cảnh báo không thay tín hiệu qua đường.',
        'Che biển để bạn khỏi phải nhìn.', 'Mình giữ biển báo nhìn rõ và nhắc người lớn nếu bị che.',
        'Biển này đang cảnh báo hay chỉ dẫn? Em sẽ xác nhận với ai?'),
      lesson('g3-l3', 'Đi bộ tại những nơi đường giao nhau', 'Dừng chờ người lớn và tín hiệu ở giao lộ; tuyệt đối không vượt rào chắn đường sắt.', 'crosswalk', '🚦',
        'Mít và mẹ đến chỗ giao nhau với đường sắt. Rào chắn đang hạ. Hai mẹ con làm gì?',
        'Dừng ở nơi chờ an toàn, không vượt rào và đợi người lớn hướng dẫn.', 'Đúng rồi! Rào chắn đóng nghĩa là phải chờ.',
        'Vượt qua vì tàu còn xa.', 'Không ai băng qua khi rào chắn đang hạ/đóng.',
        'Đi theo người khác chui qua rào.', 'Mít ở cạnh mẹ và chờ rào mở, người lớn xác nhận an toàn.',
        'Nếu rào chắn đang đóng, em cần đứng chờ ở đâu cùng người lớn?'),
      lesson('g3-l4', 'Tham gia giao thông an toàn trên các phương tiện giao thông công cộng', 'Chờ xe dừng, lên xuống trật tự, ngồi/đứng đúng vị trí và nghe người lớn.', 'bus-stop', '🚌',
        'Trên xe buýt, bạn rủ Mít thò tay ra ngoài cửa sổ. Mít nên trả lời sao?',
        'Không thò tay/đầu ra; ngồi đúng chỗ và báo người lớn nếu cần.', 'Tốt lắm! Mọi người giữ tay chân bên trong xe.',
        'Thử thò ra một chút cho mát.', 'Mình không đưa tay hay đầu ra ngoài xe.',
        'Đứng lên khi xe đang chạy.', 'Mít ngồi yên và làm theo hướng dẫn của người lớn.',
        'Khi đi xe buýt hoặc thuyền cùng gia đình, em cần làm theo ai?'),
      lesson('g3-l5', 'Làm quen với xe đạp', 'Nhận ra các bộ phận cơ bản và kiểm tra xe với người lớn trước khi đi.', 'bike-check', '🚲',
        'Trước khi đạp xe ở nơi được người lớn cho phép, phanh có vẻ lỏng. Mít làm gì?',
        'Báo người lớn, chưa đi cho đến khi xe được kiểm tra/sửa an toàn.', 'Chính xác! Xe cần được người lớn kiểm tra trước khi sử dụng.',
        'Vẫn đi thật chậm để thử.', 'Không thử xe có phanh bất thường; nhờ người lớn xem giúp.',
        'Nhờ bạn nhỏ kéo phanh hộ.', 'Việc kiểm tra/sửa xe cần người lớn hỗ trợ.',
        'Ngoài phanh, người lớn có thể cùng em kiểm tra bộ phận nào?'),
    ],
  },
  {
    id: 'grade-4', grade: 4, title: 'Lớp 4', icon: '🚲',
    overview: 'Rèn kỹ năng xe đạp, hiệu lệnh, dự đoán nguy cơ và an toàn đường thủy.',
    reflectionPrompt: 'Trong năm chủ đề, kỹ năng nào em sẽ nhắc cả nhà kiểm tra trước chuyến đi?',
    bookTitle: 'Tài liệu Giáo dục an toàn giao thông dành cho học sinh lớp 4',
    lessons: [
      lesson('g4-l1', 'Điều khiển xe đạp an toàn', 'Dừng và nhờ người lớn kiểm tra khi xe/phanh không bảo đảm; chỉ luyện ở nơi được phép.', 'bike-check', '🚲',
        'Mít chuẩn bị đi xe nhưng phanh không ăn. Cách an toàn nhất là gì?',
        'Dừng lại, báo người lớn và chỉ đi khi xe được kiểm tra an toàn.', 'Đúng rồi! Không sử dụng xe có bộ phận an toàn bất thường.',
        'Đi nhanh để khỏi phải phanh.', 'Tốc độ không sửa được phanh; Mít cần dừng và báo mẹ.',
        'Thử phanh trên đường có xe.', 'Chỉ kiểm tra ở nơi an toàn với người lớn hỗ trợ.',
        'Ở nơi an toàn, ai giúp em kiểm tra xe trước khi luyện?'),
      lesson('g4-l2', 'Hiệu lệnh của người điều khiển giao thông', 'Nhận biết hiệu lệnh người điều khiển giao thông và chờ người lớn khi hiệu lệnh khác đèn.', 'signal-green', '👮',
        'Đèn đang xanh nhưng người điều khiển giao thông ra hiệu dừng. Mít đi cùng mẹ làm gì?',
        'Dừng ở nơi an toàn và làm theo hiệu lệnh của người điều khiển.', 'Chính xác! Khi hiệu lệnh khác đèn/biển, cần tuân theo người điều khiển.',
        'Chỉ nhìn đèn xanh rồi đi.', 'Mít dừng lại và nghe người điều khiển cùng mẹ.',
        'Chạy theo nhóm đang đi.', 'Không đi theo đám đông; chờ mẹ và làm theo hiệu lệnh.',
        'Nếu em chưa hiểu hiệu lệnh, em có thể nhờ ai giải thích?'),
      lesson('g4-l3', 'Hậu quả của tai nạn giao thông', 'Hiểu tai nạn có thể gây thương tích và ảnh hưởng gia đình/cộng đồng; chọn cách phòng tránh không hù dọa.', 'quiet-street', '💛',
        'Bạn nói tai nạn giao thông “chỉ làm mọi người đến muộn”. Mít nên nhớ điều gì?',
        'Tai nạn có thể làm người bị thương và ảnh hưởng nhiều người; tuân thủ an toàn giúp phòng tránh.', 'Đúng rồi. Ta nói về hậu quả bằng sự tôn trọng và tập trung vào cách phòng tránh.',
        'Tai nạn không ảnh hưởng ai nếu xe nhỏ.', 'Mọi người đều cần được bảo vệ; không nên xem nhẹ nguy cơ.',
        'Kể lại hình ảnh đáng sợ để làm bạn sợ.', 'Mình không dùng hình ảnh gây sợ; hãy nói cách giữ an toàn.',
        'Một việc an toàn nhỏ nào giúp bảo vệ em và những người xung quanh?'),
      lesson('g4-l4', 'Dự đoán để phòng tránh tai nạn giao thông đường bộ', 'Nhận ra tầm nhìn bị che khuất và dừng ở nơi an toàn, nhờ người lớn chọn cách xử lý.', 'quiet-street', '👀',
        'Xe tải đang che khuất góc nhìn ở lối qua đường. Mít đi cùng mẹ nên làm gì?',
        'Dừng ở vị trí an toàn, báo mẹ và chờ mẹ chọn nơi quan sát rõ hơn.', 'Tốt lắm! Không bước ra từ sau vật cản; người lớn giúp chọn cách an toàn.',
        'Thò người ra khỏi xe tải để nhìn.', 'Mình không tiến sát xe; đứng cạnh mẹ ở nơi nhìn thấy được.',
        'Chạy qua thật nhanh khi không nhìn rõ.', 'Khi tầm nhìn bị che, hãy dừng và hỏi người lớn.',
        'Những vật nào quanh trường có thể che khuất tầm nhìn?'),
      lesson('g4-l5', 'An toàn giao thông đường thủy', 'Mặc áo phao đúng cách, lên phương tiện có người lớn và làm theo người vận hành.', 'boat-safety', '🛟',
        'Mít sắp đi thuyền cùng gia đình. Trước khi thuyền rời bến, Mít làm gì?',
        'Mặc áo phao vừa người, ngồi yên và nghe người lớn/người vận hành.', 'Đúng rồi! Mít mặc áo phao và làm theo hướng dẫn.',
        'Bỏ áo phao vì Mít biết bơi.', 'Biết bơi không thay cho áo phao; Mít mặc áo và nghe người lớn.',
        'Đứng lên đổi chỗ khi thuyền chạy.', 'Mít ngồi đúng vị trí, không đùa nghịch trên thuyền.',
        'Ai sẽ kiểm tra áo phao và hướng dẫn em khi đi thuyền?'),
    ],
  },
  {
    id: 'grade-5', grade: 5, title: 'Lớp 5', icon: '🧠',
    overview: 'Vận dụng kỹ năng, xử lý tình huống và lan tỏa thông điệp an toàn.',
    reflectionPrompt: 'Em muốn chia sẻ thông điệp ATGT nào với lớp, cùng sự hướng dẫn của giáo viên?',
    bookTitle: 'Tài liệu Giáo dục an toàn giao thông dành cho học sinh lớp 5',
    lessons: [
      lesson('g5-l1', 'Điều khiển xe đạp chuyển hướng an toàn', 'Tập nhận biết chuyển hướng cần chậm lại, quan sát và báo hiệu trong bài tập có người lớn giám sát.', 'bike-turn', '↪️',
        'Trong sa hình ở sân trường có người lớn hướng dẫn, Mít cần rẽ. Mít làm gì trước?',
        'Giảm tốc/dừng theo bài tập, quan sát, ra hiệu theo hướng dẫn rồi chỉ rẽ khi an toàn.', 'Đúng rồi! Mít luyện kỹ năng theo hướng dẫn, không rẽ bất ngờ.',
        'Rẽ ngay mà không quan sát.', 'Mít chỉ thực hiện bài tập khi đã quan sát và được hướng dẫn.',
        'Rẽ đột ngột để theo bạn.', 'Không rẽ theo bạn; làm đúng quy trình người lớn hướng dẫn.',
        'Trong bài tập giả lập, bước nào cần làm trước khi chuyển hướng?'),
      lesson('g5-l2', 'Phòng tránh tai nạn giao thông nơi tầm nhìn bị che khuất', 'Dự đoán nguy cơ ở góc khuất, không đi ra từ sau xe/vật cản và chờ người lớn.', 'quiet-street', '🔎',
        'Một xe đỗ che khuất lối sang đường. Mít làm gì cùng người lớn?',
        'Dừng ở chỗ an toàn, không bước ra từ sau xe; nhờ người lớn chọn lối nhìn rõ.', 'Chính xác! Mít tránh vùng khuất tầm nhìn và nhờ người lớn.',
        'Đi ra trước đầu xe để nhìn.', 'Mít không tiến ra trước xe; đứng ở nơi an toàn cùng mẹ.',
        'Chạy qua vì xe đang đỗ.', 'Xe đỗ vẫn có thể che khuất; hãy chờ người lớn.',
        'Em có thể nhận ra góc khuất nào trên đường đến trường?'),
      lesson('g5-l3', 'Tham gia giao thông đường hàng không an toàn', 'Đi cùng người lớn, làm theo nhân viên và quy định an toàn trên máy bay.', 'plane-safety', '✈️',
        'Ở sân bay, Mít muốn chạy đi xem máy bay một mình. Mít nên làm gì?',
        'Ở cạnh người lớn, đi theo hướng dẫn của nhân viên và ngồi cài dây an toàn khi được yêu cầu.', 'Đúng rồi! Mít không tự tách khỏi người lớn và làm theo hướng dẫn.',
        'Tự đi qua cửa hạn chế để xem gần hơn.', 'Mít chỉ đi nơi được phép cùng người lớn.',
        'Đứng lên đi lại khi máy bay đang cất/hạ cánh.', 'Mít ngồi đúng chỗ, cài dây và nghe hướng dẫn của tiếp viên.',
        'Khi đi máy bay, em cần nghe hướng dẫn của những ai?'),
      lesson('g5-l4', 'Ứng xử khi gặp sự cố giao thông', 'Giữ khoảng cách với hiện trường, tìm người lớn và để người lớn gọi hỗ trợ; không tự tiếp cận.', 'incident-help', '🆘',
        'Mít nhìn thấy một va chạm giao thông từ xa khi đang ở cùng cô giáo. Mít làm gì?',
        'Ở cùng cô tại nơi an toàn, báo cô và để người lớn gọi trợ giúp.', 'Tốt lắm! Mít không chạy vào nơi nguy hiểm; người lớn xử lý tiếp.',
        'Chạy ra giữa đường xem có ai bị thương.', 'Mít giữ khoảng cách và ở cạnh cô giáo.',
        'Tự quay/chia sẻ hình ảnh người gặp nạn.', 'Không quay/chia sẻ; báo người lớn để tôn trọng và giúp đúng cách.',
        'Người lớn nào ở trường/gia đình em có thể tìm khi cần trợ giúp?'),
      lesson('g5-l5', 'Em làm tuyên truyền viên an toàn giao thông', 'Chia sẻ một thông điệp đúng, tích cực trong lớp cùng giáo viên; không tự điều tiết giao thông.', 'safety-message', '📣',
        'Lớp Mít làm áp phích ATGT. Thông điệp nào phù hợp để chia sẻ?',
        '“Đi cùng người lớn, chờ đúng tín hiệu và qua đường ở nơi phù hợp.”', 'Hay lắm! Thông điệp ngắn, tích cực và làm theo được cùng người lớn.',
        '“Em sẽ tự đứng giữa đường nhắc xe dừng.”', 'Mít không điều tiết xe; hãy chia sẻ áp phích cùng giáo viên.',
        '“Ai đi sai thì quay phim, đăng lên mạng.”', 'Mình không quay hay làm xấu hổ người khác; hãy nhắc nhau tử tế.',
        'Em muốn chia sẻ thông điệp ATGT nào với lớp, cùng giáo viên?'),
    ],
  },
];

export function createCurriculumState(grades = GRADES) {
  return {
    grades,
    completedGradeIds: [],
    completedLessonIds: [],
    currentGradeId: null,
    currentLessonId: null,
    currentGame: null,
  };
}

export function selectGrade(state, gradeId) {
  const grade = state.grades.find((item) => item.id === gradeId);
  if (!grade) throw new Error('Lớp không tồn tại trong lộ trình này.');
  return {
    ...state,
    currentGradeId: gradeId,
    currentLessonId: null,
    currentGame: createGame(grade.lessons.flatMap((item) => item.situations)),
  };
}

export function selectLesson(state, lessonId) {
  const grade = state.grades.find((item) => item.lessons.some((lesson) => lesson.id === lessonId));
  const lesson = grade?.lessons.find((item) => item.id === lessonId);
  if (!grade || !lesson) throw new Error('Bài học không tồn tại trong lộ trình này.');
  return {
    ...state,
    currentGradeId: grade.id,
    currentLessonId: lesson.id,
    currentGame: createGame(lesson.situations),
  };
}

function withCompletedLessonIds(state, lessonIds) {
  const completedLessonIds = [...new Set([...(state.completedLessonIds ?? []), ...lessonIds])];
  const completedGradeIds = [...new Set([
    ...(state.completedGradeIds ?? []),
    ...state.grades.filter((grade) => grade.lessons.every((lesson) => completedLessonIds.includes(lesson.id))).map((grade) => grade.id),
  ])];
  return { ...state, completedLessonIds, completedGradeIds };
}

export function completeGrade(state) {
  if (!state.currentGradeId || state.currentLessonId || !state.currentGame?.completed) {
    throw new Error('Lộ trình lớp này chưa hoàn thành.');
  }
  const grade = state.grades.find((item) => item.id === state.currentGradeId);
  if (!grade) throw new Error('Lớp không tồn tại trong lộ trình này.');
  const completed = withCompletedLessonIds(state, grade.lessons.map((lesson) => lesson.id));
  return { ...completed, currentGradeId: null, currentLessonId: null, currentGame: null };
}

export function completeLesson(state) {
  if (!state.currentLessonId || !state.currentGame?.completed) {
    throw new Error('Bài học này chưa hoàn thành.');
  }
  const completed = withCompletedLessonIds(state, [state.currentLessonId]);
  return { ...completed, currentGradeId: null, currentLessonId: null, currentGame: null };
}

export function returnToGradeHub(state) {
  return { ...state, currentGradeId: null, currentLessonId: null, currentGame: null };
}

export function getCurriculumProgress(state) {
  const total = state.grades.reduce((sum, grade) => sum + grade.lessons.length, 0);
  const completedLessonIds = new Set(state.completedLessonIds ?? []);
  for (const gradeId of state.completedGradeIds ?? []) {
    const grade = state.grades.find((item) => item.id === gradeId);
    for (const lesson of grade?.lessons ?? []) completedLessonIds.add(lesson.id);
  }
  const allLessonIds = state.grades.flatMap((grade) => grade.lessons.map((lesson) => lesson.id));
  const completed = allLessonIds.filter((id) => completedLessonIds.has(id)).length;
  return {
    completed,
    total,
    completedGrades: state.grades.filter((grade) => grade.lessons.every((lesson) => completedLessonIds.has(lesson.id))).length,
    allCompleted: total > 0 && completed === total,
  };
}
