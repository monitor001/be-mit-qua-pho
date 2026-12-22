export const SCENES = [
  {
    id: 'school-sidewalk', kind: 'sidewalk', adultPresent: true,
    title: 'Đường đến trường',
    prompt: 'Gấu và mẹ nên đi ở đâu?',
    choices: [
      { id: 'road', icon: '1', text: 'Chạy xuống lòng đường cho nhanh.', safe: false, feedback: 'Mình ở trên vỉa hè và đi cùng mẹ nhé.' },
      { id: 'phone', icon: '2', text: 'Vừa đi vừa nhìn màn hình.', safe: false, feedback: 'Mắt nhìn đường, tay nắm tay mẹ nhé!' },
      { id: 'sidewalk', icon: '3', text: 'Đi trên vỉa hè và nắm tay mẹ.', safe: true, feedback: 'Đúng rồi! Gấu đi trên vỉa hè cùng mẹ.' },
    ],
  },
  {
    id: 'pedestrian-signal', kind: 'crosswalk', adultPresent: true,
    title: 'Vạch qua đường',
    prompt: 'Đèn người đi bộ chưa cho phép. Gấu và mẹ làm gì?',
    choices: [
      { id: 'dash', icon: '1', text: 'Chạy thật nhanh qua ngay.', safe: false, feedback: 'Mình chờ ở lề cùng mẹ đến khi được phép qua nhé.' },
      { id: 'wait', icon: '2', text: 'Dừng ở lề, chờ tín hiệu rồi qua cùng mẹ.', safe: true, feedback: 'Tốt lắm! Gấu chờ tín hiệu và qua đường cùng mẹ.' },
      { id: 'between', icon: '3', text: 'Lách qua giữa những chiếc xe.', safe: false, feedback: 'Mình chỉ qua ở lối dành cho người đi bộ, cùng mẹ nhé.' },
    ],
  },
  {
    id: 'quiet-street', kind: 'quiet-street', adultPresent: true,
    title: 'Con phố nhỏ',
    prompt: 'Ở đây không có vạch hay đèn qua đường. Gấu nên làm gì?',
    choices: [
      { id: 'adult-leads', icon: '1', text: 'Nắm tay mẹ; mẹ quan sát, ra hiệu rồi dẫn Gấu qua khi an toàn.', safe: true, feedback: 'Giỏi lắm! Mẹ quan sát, ra hiệu và dẫn Gấu qua khi an toàn.' },
      { id: 'alone', icon: '2', text: 'Tự chọn lúc rồi chạy qua một mình.', safe: false, feedback: 'Gấu không tự qua nhé. Hãy nắm tay mẹ và nghe mẹ hướng dẫn.' },
      { id: 'follow-car', icon: '3', text: 'Đi theo sau một chiếc xe đang chạy.', safe: false, feedback: 'Không đi theo xe. Mình ở cạnh mẹ và cùng quan sát nhé.' },
    ],
  },
];

export const VERDICT = {
  correct: 'Đúng rồi!',
  wrong: 'Bé chọn chưa đúng rồi.',
};

export function createGame(scenes = SCENES) {
  return {
    scenes,
    sceneIndex: 0,
    stars: 0,
    attempts: 0,
    completed: false,
    // verdict: null | 'correct' | 'wrong' — kết quả ngay sau khi chọn.
    verdict: null,
    // awaitingNext: chờ người học bấm “Tình huống kế tiếp” thay vì tự chuyển.
    awaitingNext: false,
    feedback: 'Chọn cách giúp Gấu nhé!',
    feedbackKind: 'hint',
  };
}

export function chooseOption(state, optionId) {
  if (state.completed) throw new Error('Hành trình đã hoàn thành.');
  if (state.awaitingNext) throw new Error('Đang chờ bấm “Tình huống kế tiếp”.');
  const scene = state.scenes[state.sceneIndex];
  const choice = scene?.choices.find((item) => item.id === optionId);
  if (!choice) throw new Error('Không tìm thấy lựa chọn trong cảnh này.');

  if (!choice.safe) {
    return {
      ...state,
      attempts: state.attempts + 1,
      verdict: 'wrong',
      awaitingNext: false,
      feedback: choice.feedback,
      feedbackKind: 'gentle',
    };
  }

  return {
    ...state,
    stars: state.stars + 1,
    verdict: 'correct',
    awaitingNext: true,
    feedback: choice.feedback,
    feedbackKind: 'success',
  };
}

// Bấm “Tình huống kế tiếp”: chỉ đi tiếp khi đã chọn đúng ở tình huống hiện tại.
export function advanceScene(state) {
  if (!state.awaitingNext) return state;
  const sceneIndex = state.sceneIndex + 1;
  const completed = sceneIndex >= state.scenes.length;
  return {
    ...state,
    sceneIndex,
    completed,
    verdict: null,
    awaitingNext: false,
    feedback: completed ? state.feedback : 'Chọn cách giúp Gấu nhé!',
    feedbackKind: completed ? state.feedbackKind : 'hint',
  };
}
