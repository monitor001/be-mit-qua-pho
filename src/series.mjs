import { SCENES, createGame } from './game.mjs';

let practiceRoundIndex = 0;
const choices = (safeText, safeFeedback, wrongOne, feedbackOne, wrongTwo, feedbackTwo) => {
  const safeChoice = { id: 'safe', text: safeText, safe: true, feedback: safeFeedback };
  const distractors = [
    { id: 'try-one', text: wrongOne, safe: false, feedback: feedbackOne },
    { id: 'try-two', text: wrongTwo, safe: false, feedback: feedbackTwo },
  ];
  const answerIndex = practiceRoundIndex++ % 3;
  const ordered = [];
  for (let index = 0; index < 3; index += 1) ordered.push(index === answerIndex ? safeChoice : distractors.shift());
  return ordered.map((item, index) => ({ ...item, icon: String(index + 1) }));
};

const round = (id, kind, title, prompt, safeText, safeFeedback, wrongOne, feedbackOne, wrongTwo, feedbackTwo) => ({
  id, kind, title, prompt, adultPresent: true,
  choices: choices(safeText, safeFeedback, wrongOne, feedbackOne, wrongTwo, feedbackTwo),
});

export const ACTIVITIES = [
  {
    id: 'di-bo', icon: '🚶', title: 'Đi bộ cùng mẹ', shortTitle: 'Đi bộ',
    subtitle: 'Vỉa hè · vạch qua đường · người lớn dẫn dắt', duration: '3 thử thách',
    learningObjective: 'Chọn lối đi bộ an toàn và qua đường cùng người lớn.',
    classPrompt: 'Ở đoạn đường nhà em, đâu là nơi người lớn có thể dẫn em đi bộ an toàn?',
    scenes: SCENES,
  },
  {
    id: 'den-tin-hieu', icon: '🚦', title: 'Đèn tín hiệu biết nói', shortTitle: 'Đèn tín hiệu',
    subtitle: 'Dừng lại · chờ tín hiệu · đi cùng mẹ', duration: '3 thử thách',
    learningObjective: 'Nhận biết tín hiệu đèn cho người đi bộ và không tự bước xuống đường.',
    classPrompt: 'Khi đèn cho người đi bộ chưa cho phép, nơi nào an toàn để chờ?',
    scenes: [
      round('red-light', 'signal-red', 'Đèn đỏ', 'Đèn dành cho người đi bộ đang đỏ. Mít làm gì?',
        'Dừng ở lề, nắm tay mẹ và chờ tín hiệu.', 'Đúng rồi! Mít chờ cùng mẹ ở nơi an toàn.',
        'Chạy qua vì đường có vẻ vắng.', 'Mình chưa tự quyết định nhé; chờ cùng mẹ.',
        'Đi theo bạn đang băng qua.', 'Mỗi bạn cần chờ người lớn và tín hiệu phù hợp.'),
      round('green-light', 'signal-green', 'Đèn xanh', 'Đèn cho người đi bộ bật xanh. Mít làm gì?',
        'Nắm tay mẹ; mẹ quan sát rồi dẫn Mít qua đúng lối.', 'Tốt lắm! Tín hiệu xanh vẫn cần đi cùng mẹ và quan sát.',
        'Chạy thật nhanh mà không nhìn.', 'Mình đi chậm cùng mẹ và quan sát nhé.',
        'Rẽ khỏi vạch để đi gần hơn.', 'Mình theo lối sang đường và nghe mẹ hướng dẫn nhé.'),
      round('blocked-crossing', 'crosswalk', 'Vạch đang có xe chắn', 'Xe đang chắn lối sang đường. Mít nên làm gì?',
        'Chờ ở lề cùng mẹ đến khi lối đi thông thoáng.', 'Giỏi lắm! Mít không bước xuống khi lối chưa an toàn.',
        'Lách qua đầu xe.', 'Mình không lách qua xe; ở cạnh mẹ và chờ nhé.',
        'Chạy ra phía sau xe.', 'Mình không đi vòng qua xe; chờ mẹ chọn cách an toàn.'),
    ],
  },
  {
    id: 'bien-bao', icon: '🪧', title: 'Biển báo quanh trường', shortTitle: 'Biển báo',
    subtitle: 'Biển trẻ em · lối sang đường · chú ý người đi bộ', duration: '3 thử thách',
    learningObjective: 'Nhận ra một số biển báo liên quan đến trẻ em và người đi bộ; không xem biển cảnh báo là giấy phép tự qua đường.',
    classPrompt: 'Biển báo giúp ai chú ý? Em sẽ hỏi người lớn điều gì khi gặp biển lạ?',
    scenes: [
      round('children-sign', 'sign-children', 'Có trẻ em', 'Biển tam giác có hình trẻ em nhắc mọi người điều gì?',
        'Có thể có trẻ em gần đường; Mít đi cùng mẹ trên lối an toàn.', 'Đúng rồi! Biển nhắc chú ý, không phải chỗ để chạy ra đường.',
        'Được chơi dưới lòng đường.', 'Biển không phải chỗ vui chơi; mình đi với mẹ nhé.',
        'Tự chạy qua vì xe sẽ dừng.', 'Mình không tự qua; đi cùng mẹ và nghe mẹ hướng dẫn.'),
      round('crossing-sign', 'sign-crossing', 'Vị trí sang đường', 'Biển chỉ dẫn vị trí người đi bộ sang ngang giúp Mít biết gì?',
        'Nơi dành cho người đi bộ sang ngang; Mít vẫn nắm tay mẹ.', 'Tốt lắm! Mít dùng đúng lối và qua cùng mẹ.',
        'Có thể băng qua ở bất cứ đâu.', 'Mình dùng lối dành cho người đi bộ, không băng tùy ý.',
        'Phải đi một mình cho nhanh.', 'Mít luôn đi với mẹ nhé.'),
      round('warning-sign', 'sign-warning', 'Chú ý người đi bộ', 'Biển tam giác cảnh báo người đi bộ có nghĩa gì?',
        'Nhắc chú ý người đi bộ; Mít vẫn chờ mẹ dẫn qua đúng lối.', 'Chính xác! Biển cảnh báo không thay cho tín hiệu hay người lớn.',
        'Đó là đèn xanh dành cho Mít.', 'Biển cảnh báo không phải tín hiệu đèn; mình hỏi mẹ nhé.',
        'Có thể đuổi theo quả bóng ra đường.', 'Mình không chạy ra đường; ở bên cạnh mẹ.'),
    ],
  },
  {
    id: 'xe-dap', icon: '🚲', title: 'Xe đạp gọn gàng', shortTitle: 'Xe đạp',
    subtitle: 'Đi hàng một · đúng phần đường · đèn ban đêm', duration: '3 thử thách',
    learningObjective: 'Nhớ đi xe đạp hàng một, theo phần đường quy định và bật đèn/báo hiệu trước sau vào khung giờ luật định.',
    classPrompt: 'Trước chuyến đi xe đạp có người lớn hướng dẫn, mình cùng kiểm tra điều gì?',
    scenes: [
      round('single-file', 'bike-single', 'Đi hàng một', 'Mít đạp xe cùng mẹ và các bạn. Nên đi thế nào?',
        'Đi hàng một, có mẹ đồng hành.', 'Đúng rồi! Đi hàng một giúp chuyến đi gọn gàng hơn.',
        'Dàn hàng ngang để trò chuyện.', 'Mình đi hàng một và nói chuyện khi đã dừng ở nơi an toàn.',
        'Lạng qua lại để vượt bạn.', 'Mình không lạng lách; hãy theo hướng dẫn của mẹ.'),
      round('bike-lane', 'bike-lane', 'Đúng phần đường', 'Có phần đường dành cho xe thô sơ. Mít và mẹ làm gì?',
        'Đi đúng phần đường đó và theo hướng dẫn của mẹ.', 'Tốt lắm! Khi có phần đường quy định, mình đi đúng phần đường.',
        'Đi lên vỉa hè đông người.', 'Mình không chen vào phần đường của người đi bộ.',
        'Đi sang phần đường dành cho xe cơ giới.', 'Mình theo phần đường dành cho xe thô sơ nếu có.'),
      round('bike-lights', 'bike-lights', 'Trời tối', 'Từ 18 giờ đến 6 giờ, xe thô sơ cần gì?',
        'Có đèn hoặc báo hiệu phía trước và phía sau xe.', 'Chính xác! Mẹ kiểm tra đèn/báo hiệu trước chuyến đi.',
        'Chỉ cần đèn điện thoại của Mít.', 'Điện thoại không thay cho đèn/báo hiệu trên xe.',
        'Không cần báo hiệu nếu đi nhanh.', 'Mình cần đèn/báo hiệu đúng vị trí; không đi vội.'),
    ],
  },
  {
    id: 'mu-bao-hiem', icon: '🪖', title: 'Mũ bảo hiểm cho hai mẹ con', shortTitle: 'Mũ bảo hiểm',
    subtitle: 'Cả người lái và người ngồi sau · cài quai · ngồi đúng chỗ', duration: '3 thử thách',
    learningObjective: 'Nhớ người lái và người được chở trên xe máy đều đội mũ bảo hiểm đúng quy chuẩn, cài quai đúng cách và ngồi đúng vị trí.',
    classPrompt: 'Trước khi xe máy lăn bánh, người lớn và bé cùng kiểm tra những gì?',
    scenes: [
      round('both-helmets', 'moto-helmet', 'Mũ cho cả hai', 'Mẹ chở Mít bằng xe máy. Ai cần đội mũ bảo hiểm?',
        'Cả mẹ và Mít đội mũ đúng quy chuẩn, cài quai đúng cách.', 'Đúng rồi! Cả người lái và người được chở đều đội mũ.',
        'Chỉ mẹ đội mũ.', 'Mít cũng cần đội mũ bảo hiểm khi ngồi trên xe máy.',
        'Chỉ Mít đội mũ.', 'Mẹ cũng cần đội mũ bảo hiểm; cả hai cùng an toàn.'),
      round('strap-check', 'moto-strap', 'Cài quai mũ', 'Mũ đã đội nhưng quai chưa cài. Mít làm gì?',
        'Nhờ mẹ kiểm tra và cài quai đúng cách trước khi đi.', 'Tốt lắm! Mẹ kiểm tra quai mũ trước khi xe chạy.',
        'Để quai lòng thòng.', 'Quai cần cài đúng cách; nhờ mẹ giúp nhé.',
        'Bỏ mũ ra để đi nhanh hơn.', 'Mình chưa đi; cả hai đội mũ và cài quai đúng cách.'),
      round('passenger-seat', 'moto-seat', 'Ngồi đúng chỗ', 'Khi ngồi sau mẹ, Mít nên làm gì?',
        'Ngồi đúng chỗ phía sau; không đứng trên yên hay ngồi trên tay lái.', 'Chính xác! Mít ngồi đúng vị trí và nghe mẹ hướng dẫn.',
        'Đứng trên yên để nhìn rõ hơn.', 'Mít không đứng trên yên; hãy ngồi đúng chỗ phía sau mẹ.',
        'Ngồi trên tay lái.', 'Mít ngồi đúng chỗ phía sau, không ngồi trên tay lái.'),
    ],
  },
];

export function createSeriesState(activities = ACTIVITIES) {
  return { activities, completedActivityIds: [], currentActivityId: null, currentGame: null };
}

export function selectActivity(state, activityId) {
  const activity = state.activities.find((item) => item.id === activityId);
  if (!activity) throw new Error('Trò chơi không tồn tại trong bộ này.');
  return { ...state, currentActivityId: activityId, currentGame: createGame(activity.scenes) };
}

export function completeActivity(state) {
  if (!state.currentActivityId || !state.currentGame?.completed) {
    throw new Error('Trò chơi chưa hoàn thành.');
  }
  const completedActivityIds = state.completedActivityIds.includes(state.currentActivityId)
    ? state.completedActivityIds
    : [...state.completedActivityIds, state.currentActivityId];
  return { ...state, completedActivityIds, currentActivityId: null, currentGame: null };
}

export function returnToHub(state) {
  return { ...state, currentActivityId: null, currentGame: null };
}

export function getSeriesProgress(state) {
  const completed = state.completedActivityIds.filter((id) => state.activities.some((item) => item.id === id)).length;
  return { completed, total: state.activities.length, allCompleted: state.activities.length > 0 && completed === state.activities.length };
}
