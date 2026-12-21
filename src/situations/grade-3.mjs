// Grade 3 supplemental situations — Bé Mít Qua Phố
// 5 lessons × 4 additional scenarios each + 1 baseHazard per lesson.
// Language: simple Vietnamese for Grade 3 (ages 8–9); calm, supervision-centered.
// Parent owns choice order / safe-flag encoding; this file only supplies content.

const s = (hazard, prompt, safeText, safeFeedback, uA, uAFeedback, uB, uBFeedback) => ({
  hazard,
  prompt,
  safeText,
  safeFeedback,
  unsafeChoices: [
    { text: uA, feedback: uAFeedback },
    { text: uB, feedback: uBFeedback },
  ],
});

// ── g3-l1 · Cổng trường an toàn giao thông ──────────────────────────
const g3L1 = {
  baseHazard: 'đông xe tại cổng trường khi tan học',
  additional: [
    s(
      'chạy vào dòng xe tìm người thân',
      'Tan học, Mít không thấy mẹ ngay. Có nhiều xe đang đi ra vào cổng trường. Mít làm gì?',
      'Ở điểm chờ được trường chỉ, gần giáo viên hoặc người lớn, và nhờ người lớn giúp tìm mẹ.',
      'Đúng rồi! Mít ở chỗ an toàn và nhờ người lớn giúp tìm mẹ.',
      'Chen mình vào giữa xe để tìm mẹ nhanh.',
      'Mít không chen vào dòng xe; ở lại chỗ được chỉ và nhờ người lớn.',
      'Đứng sau xe đang lùi để giáo viên không nhìn thấy.',
      'Mít đứng nơi giáo viên nhìn thấy được và làm theo hướng dẫn của họ.'
    ),
    s(
      'tụ tập trước lối xe ra vào',
      'Mít và bạn cùng tan học, tụ tập trò chuyện ngay trước cổng nơi có nhiều xe đón học sinh. Hai bạn làm gì?',
      'Nhờ giáo viên hoặc người lớn nhắc nhở, chuyển đến khu vực chờ an toàn cùng bạn.',
      'Tốt lắm! Hai bạn dời đến chỗ an toàn và làm theo người lớn.',
      'Chỉ chơi thêm chút nữa rồi chuyển đến chỗ khác.',
      'Mít không trì hoãn; cứ rời đến chỗ an toàn ngay với bạn.',
      'Chạy lại phía xe để bắt xe sớm hơn.',
      'Mít đứng chờ ở chỗ được chỉ định, không chạy ra phía xe.'
    ),
    s(
      'xe máy đón từ phía lối khác',
      'Mẹ Mít đón bằng xe máy từ một lối khác cổng trường, Mít thấy mẹ nhưng đường giữa có xe đang đi. Mít làm gì?',
      'Ở tại điểm chờ an toàn, giơ tay hoặc gọi to để mẹ chú ý, đợi mẹ dừng xe và người lớn chỉ cách tiếp cận an toàn.',
      'Đúng! Mít ở chỗ an toàn, báo mẹ và đợi mẹ dừng xe trước khi đến.',
      'Chạy qua đường ngay khi thấy mẹ để lên xe nhanh.',
      'Mít không chạy qua đường; ở lại chỗ an toàn và đợi mẹ dừng xe.',
      'Tự đi đến phía xe máy của mẹ.',
      'Mít ở lại chỗ được chỉ và nhờ người lớn hướng dẫn cách gặp mẹ an toàn.'
    ),
    s(
      'xe buýt trường dừng ngay tại cổng',
      'Xe buýt trường chờ học sinh đang dừng ở gần cổng, nhiều chân xe ra vào. Mít làm gì khi ra về?',
      'Giữ khoảng cách với xe buýt, đi theo người lớn hoặc giáo viên qua lối được chỉ, không đứng sát bánh xe.',
      'Tốt! Mít tránh xa xe buýt và đi cùng người lớn qua lối an toàn.',
      'Quan sát từ sát bánh xe buýt đang lăn.',
      'Mít đứng xa xe buýt và làm theo hướng dẫn của người lớn.',
      'Nhảy lên xe buýt vì mẹ đang chờ ở trên xe.',
      'Mít ở chỗ được chỉ và không lên xe trừ khi người lớn hướng dẫn.'
    ),
  ],
};

// ── g3-l2 · Biển báo hiệu giao thông đường bộ ──────────────────────
const g3L2 = {
  baseHazard: 'chưa hiểu ý nghĩa biển báo trước cổng trường',
  additional: [
    s(
      'biển báo người đi bộ đèn xanh',
      'Mít thấy một biển báo mới có hình người đi bộ đang bật đèn xanh ở gần trường. Mít làm gì?',
      'Đứng cạnh người lớn, hỏi ý nghĩa biển và làm theo hướng dẫn; không tự đoán.',
      'Tốt lắm! Mít hỏi người lớn và làm theo chỉ dẫn sau khi họ giải thích.',
      'Cho rằng đây là biển cho phép Mít qua đường một mình.',
      'Biển báo cần người lớn giải thích; Mít không tự qua mà không hỏi.',
      'Che biển bằng tay để bạn khác không nhìn.',
      'Mít giữ biển nhìn rõ và nhắc người lớn nếu có vật che khuất.'
    ),
    s(
      'biển báo tốc độ 30 gần trường',
      'Mít thấy biển báo có số 30 với hình đồng hồ gần trường. Mít làm gì với biển này?',
      'Nhờ người lớn giải thích, hiểu đây là biển giới hạn tốc độ, và đi cùng người lớn theo hướng dẫn.',
      'Tốt lắm! Mít hỏi người lớn và làm theo hướng dẫn ở khu vực có biển này.',
      'Tự đoán là biển cho phép chạy nhanh.',
      'Mít không đoán; nhờ người lớn giải thích ý nghĩa của biển.',
      'Che biển để không cho người khác nhìn.',
      'Mít giữ biển được nhìn thấy và nhắc người lớn nếu có vật che.'
    ),
    s(
      'biển báo cấm đỗ xe cổng trường',
      'Mít thấy biển báo cấm đỗ xe ngay trước lối vào trường. Mít hiểu thế nào?',
      'Đứng cạnh người lớn, hỏi ý nghĩa và tuân theo hướng dẫn; không đứng hoặc đỗ ở khu vực đó.',
      'Đúng rồi! Mít hỏi người lớn và làm theo chỉ dẫn về khu vực cấm đỗ.',
      'Cho rằng đây là chỗ Mít có thể đứng chờ mẹ.',
      'Mít không đứng ở khu vực cấm; hỏi người lớn chỗ nào được phép.',
      'Đứng ngay tại biển để đọc kỹ hơn.',
      'Mít nhắc người lớn và giữ biển được nhìn rõ cho mọi người.'
    ),
    s(
      'biển báo nguy hiểm ở chiều ngược',
      'Mít đi cùng người lớn về chiều, thấy một biển báo màu vàng hình tam giác cảnh báo quanh trường. Mít làm gì?',
      'Quan sát từ nơi an toàn, hỏi người lớn ý nghĩa và làm theo hướng dẫn của họ.',
      'Chính xác! Mít hỏi người lớn và làm theo hướng dẫn về biển cảnh báo.',
      'Cho rằng biển vàng nghĩa là có thể qua đường tự do.',
      'Mít không tự đoán; hỏi người lớn trước khi làm bất cứ điều gì.',
      'Đứng sát biển để đọc kỹ hơn.',
      'Mít đứng cạnh người lớn ở nơi an toàn và hỏi ý nghĩa biển.'
    ),
  ],
};

// ── g3-l3 · Đi bộ tại những nơi đường giao nhau ────────────────────
const g3L3 = {
  baseHazard: 'chưa biết cách đợi an toàn ở nơi giao nhau',
  additional: [
    s(
      'đèn xanh nhưng xe vẫn chạy qua',
      'Mít và mẹ đến lối sang có đèn, đèn cho phép đi đã sáng nhưng hai mẹ con thấy xe vẫn đang chạy qua. Mít làm gì?',
      'Nhờ mẹ quan sát, đợi xe qua hẳn rồi cùng qua khi người lớn xác nhận an toàn.',
      'Tốt! Mít đợi xe qua và làm theo mẹ khi họ xác nhận an toàn.',
      'Đi ngay vì đèn đã cho phép.',
      'Mít không đi ngay; đợi mẹ kiểm tra và xác nhận xe đã qua.',
      'Chạy nhanh qua trước khi đèn đổi.',
      'Mít ở lại cạnh mẹ và chờ đến khi mẹ ra hiệu an toàn.'
    ),
    s(
      'nơi giao nhau không có vạch sang đường',
      'Mít cùng mẹ đi đến một nơi giao nhau không có vạch hoặc đèn sang đường. Mít làm gì?',
      'Nhờ mẹ tìm nơi rộng, quan sát cả hai phía, ra hiệu rồi cùng nhau qua khi an toàn.',
      'Đúng rồi! Mít nhờ mẹ quan sát và dẫn qua khi đã an toàn.',
      'Tự chọn lúc rồi chạy qua một mình.',
      'Mít không tự qua; nắm tay mẹ và làm theo hướng dẫn.',
      'Đi theo nhóm bạn đang cùng nhau qua.',
      'Mít ở cạnh mẹ và chờ mẹ ra hiệu trước khi đi.'
    ),
    s(
      'đèn xanh nhưng có xe rẽ phải',
      'Mít và mẹ ở lối sang, đèn xanh cho phép đi nhưng có xe đang rẽ phải vào lối đó. Mít làm gì?',
      'Nhờ mẹ quan sát xe rẽ, đợi xe qua hoặc dừng, rồi cùng qua khi mẹ xác nhận an toàn.',
      'Tốt lắm! Mít quan sát xe rẽ và đợi mẹ xác nhận an toàn trước khi qua.',
      'Đi ngay vì đèn xanh đã cho phép.',
      'Mít không đi ngay; đợi mẹ kiểm tra xe rẽ và xác nhận.',
      'Ra trước đầu xe để mọi người nhìn thấy.',
      'Mít ở cạnh mẹ và chờ đợi mẹ ra hiệu khi nào an toàn.'
    ),
    s(
      'lối qua đường có cầu đi bộ',
      'Mít cùng mẹ cần sang đường qua một cầu đi bộ ở nơi giao nhau đông. Mít làm gì?',
      'Giữ tay mẹ, đi chậm trên cầu, không chạy trên cầu, nghe người lớn hướng dẫn.',
      'Đúng! Mít nắm tay mẹ, đi chậm và làm theo hướng dẫn trên cầu.',
      'Chạy trên cầu để nhanh đến đích.',
      'Mít không chạy trên cầu; đi chậm và nắm tay mẹ.',
      'Để mẹ đi trước, Mít đi sau một mình.',
      'Mít ở cạnh mẹ và đi cùng họ trên cầu, không đi riêng.'
    ),
  ],
};

// ── g3-l4 · Tham gia giao thông an toàn trên phương tiện công cộng ──
const g3L4 = {
  baseHazard: 'xuất phát khi xe chưa dừng hoàn toàn',
  additional: [
    s(
      'xe buýt rẽ gấp khi vừa lên',
      'Mít vừa lên xe buýt cùng gia đình, xe bỗng rẽ góc thật nhanh. Mít làm gì để an toàn?',
      'Ngồi yên, nắm chắc tay vịn, không thò tay/đầu ra ngoài và nghe người lớn hướng dẫn.',
      'Tốt lắm! Mít ngồi yên, nắm chắc và giữ tay chân trong xe buýt.',
      'Đứng dậy để xem xe đang rẽ về đâu.',
      'Mít ngồi yên và làm theo hướng dẫn của người lớn; không đứng lên.',
      'Thò tay ra ngoài cửa sổ để cảm nhận không khí.',
      'Mít không đưa tay ra ngoài; giữ tay chân bên trong xe.'
    ),
    s(
      'được mời ngồi ghế phụ xe buýt',
      'Trên xe buýt, một người lớn quen ở ghế trước mời Mít ngồi ghế phụ. Mít làm gì?',
      'Ở cạnh người lớn trong gia đình, nhờ họ quyết định và không tự ngồi ghế phụ nếu chưa được cho phép.',
      'Đúng rồi! Mít ở cạnh người lớn trong gia đình và làm theo hướng dẫn của họ.',
      'Ngồi ghế phụ vì người lớn mời.',
      'Mít hỏi người lớn trong gia đình trước khi ngồi ghế phụ.',
      'Từ chối và đứng lên khi xe đang di chuyển.',
      'Mít ngồi yên cùng người lớn, không đứng lên khi xe đang chạy.'
    ),
    s(
      'khóa xe buýt mở khi chưa dừng',
      'Mít cùng gia đình đứng đợi xe buýt, khóa an toàn vẫn mở khi xe chưa dừng hẳn. Mít làm gì?',
      'Chờ xe dừng hẳn, nhờ người lớn khóa an toàn và hướng dẫn lên xe đúng chỗ.',
      'Tốt! Mít đợi xe dừng và làm theo hướng dẫn của người lớn khi lên xe.',
      'Tìm cách lên xe buýt ngay khi thấy khóa mở.',
      'Mít không lên khi xe chưa dừng; đợi người lớn hướng dẫn.',
      'Đứng gần bánh xe để nhanh lên hơn.',
      'Mít đứng xa bánh xe và đợi người lớn chỉ cách lên xe an toàn.'
    ),
    s(
      'xuống xe buýt trước khi dừng hẳn',
      'Trên xe buýt, bạn cùng gia đình muốn nhảy xuống trước khi xe dừng hoàn toàn để nhanh đến cổng trường. Mít làm gì?',
      'Nhắc bạn ở yên cho đến khi xe dừng hẳn, làm theo hướng dẫn của người lớn và xuống trật tự.',
      'Chính xác! Mít nhắc bạn đợi xe dừng và làm theo hướng dẫn của người lớn.',
      'Nhảy xuống cùng bạn trước khi xe dừng.',
      'Mít không nhảy xuống trước; đợi xe dừng và làm theo người lớn.',
      'Cất tiếng gọi để người lái xe dừng sớm.',
      'Mít nhắc bạn quan trọng: đợi xe dừng hẳn và làm theo hướng dẫn.'
    ),
  ],
};

// ── g3-l5 · Làm quen với xe đạp ─────────────────────────────────────
const g3L5 = {
  baseHazard: 'chưa biết kiểm tra xe đạp với người lớn',
  additional: [
    s(
      'lốp xe có vết thủng nhỏ',
      'Trước khi đạp xe cùng người lớn, Mít thấy lốp xe có vết thủng nhỏ. Mít làm gì?',
      'Báo ngay cho người lớn, không đạp cho đến khi người lớn kiểm tra và sửa chữa hoặc thay lốp.',
      'Đúng rồi! Mít báo người lớn và đợi họ kiểm tra xe trước khi đạp.',
      'Vẫn đạp chậm vì chỉ là nhỏ thôi.',
      'Mít không đạp với lốp xẻ; nhờ người lớn kiểm tra và sửa.',
      'Nhờ bạn cùng lứa giúp sửa thủng nhỏ.',
      'Việc kiểm tra/sửa xe đạp cần người lớn; Mít đợi họ hỗ trợ.'
    ),
    s(
      'dây xe lỏng, dễ đứt',
      'Mít kiểm tra xe với người lớn, thấy dây xe lỏng và có thể đứt khi đạp mạnh. Mít làm gì?',
      'Báo người lớn, đợi họ chỉnh lại hoặc thay dây mới trước khi đạp xe.',
      'Tốt lắm! Mít báo người lớn và đợi họ kiểm tra/sửa dây trước khi đạp.',
      'Đạp nhẹ nhàng để tránh dây đứt.',
      'Mít không đạp khi dây lỏng; nhờ người lớn xử lý.',
      'Tự cố chặt dây bằng tay.',
      'Việc chỉnh dây cần người lớn; Mít báo và đợi hỗ trợ.'
    ),
    s(
      'xe có tiếng kêu lạ khi lái',
      'Trước khi đạp xe ở nơi được người lớn cho phép, Mít nghe tiếng kêu lạ. Mít làm gì?',
      'Dừng lại, báo người lớn nghe tiếng kêu, đợi họ kiểm tra nguồn gốc âm thanh trước khi tiếp tục.',
      'Đúng! Mít dừng lại, báo người lớn và đợi họ kiểm tra xe.',
      'Vẫn đạp vì tiếng kêu không sao.',
      'Mít không bỏ qua tiếng lạ; báo người lớn kiểm tra.',
      'Nhờ người bạn lớn hơn kiểm tra hộ.',
      'Mít cần người lớn kiểm tra; nhờ họ nghe tiếng kêu và xử lý.'
    ),
    s(
      'ghế xe quá thấp, không vừa người',
      'Mít ngồi lên xe đạp cùng người lớn, thấy ghế quá thấp khiến khó đạp. Mít làm gì?',
      'Báo người lớn, nhờ họ chỉnh độ cao của ghế cho vừa trước khi đạp.',
      'Tốt! Mít báo người lớn và nhờ họ chỉnh ghế cho vừa trước khi đạp.',
      'Vẫn đạp mà không chỉnh, vì không khó lắm.',
      'Mít không đạp khi ghế không vừa; nhờ người lớn chỉnh.',
      'Tự chỉnh ghế bằng tay mà không hỏi.',
      'Việc chỉnh ghế cần người lớn; Mít báo và đợi hỗ trợ.'
    ),
  ],
};

export const GRADE_3_SITUATIONS = {
  'g3-l1': g3L1,
  'g3-l2': g3L2,
  'g3-l3': g3L3,
  'g3-l4': g3L4,
  'g3-l5': g3L5,
};
