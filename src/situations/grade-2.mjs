// Grade 2 supplemental situations — 5 lessons × 4 additional scenarios each.
// Invariant: exactly four entries per lesson, hazard labels distinct within each lesson.
// Parent owns choice order / safe flag encoding; this file only supplies content.

const situation = (hazard, prompt, safeText, safeFeedback, unsafeA, unsafeAFeedback, unsafeB, unsafeBFeedback) => ({
  hazard,
  prompt,
  safeText,
  safeFeedback,
  unsafeChoices: [
    { text: unsafeA, feedback: unsafeAFeedback },
    { text: unsafeB, feedback: unsafeBFeedback },
  ],
});

// ── g2-l1 · Những nơi vui chơi an toàn ──────────────────────────────
const g2L1 = {
  baseHazard: 'Khu vực có xe đang ra vào',
  additional: [
    situation(
      'Bóng lăn ra ngoài lề đường',
      'Gấu và bạn chơi trong sân có rào. Bóng lăn ra phía đường có xe chạy. Hai bạn làm gì?',
      'Nhờ bạn lớn ở sân đợi, không chạy ra đường; hỏi người lớn chọn chỗ chơi khác.',
      'Mình chơi ở nơi tách khỏi xe, nhờ người lớn hỗ trợ nhé.',
      'Chạy theo bóng ra đường thật nhanh.',
      'Mình không chạy ra đường; hãy ở trong khu vực an toàn.',
      'Người bạn tự đi lấy bóng một mình.',
      'Mỗi người cần ở trong khu vực an toàn và hỏi người lớn.'
    ),
    situation(
      'Xe đang di chuyển quanh bãi đỗ xe',
      'Gấu muốn chơi với bạn ở bãi đỗ xe nhà. Xe đang vào ra. Gấu chọn chỗ nào?',
      'Chọn sân chơi ở xa khu vực xe ra vào, có người lớn biết Gấu ở đó.',
      'Tốt lắm! Gấu chơi ở nơi tách khỏi dòng xe và có người lớn trông nom.',
      'Còn nên chơi giữa các xe đang di chuyển.',
      'Mình tránh nơi có xe ra vào; người lớn sẽ chọn chỗ khác nhé.',
      'Chỉ cần nhìn xem có xe nào tới thì quay về.',
      'Mình chọn nơi xa khỏi dòng xe và có người lớn trông nom.'
    ),
    situation(
      'Không có người lớn ở gần',
      'Gấu đến khu vực có xe cộ chạy qua. Không có người lớn ngay đó. Gấu làm gì?',
      'Đứng ở nơi an toàn, tránh xa dòng xe, và gọi người lớn đến giữ Gấu.',
      'Gấu ở xa dòng xe và nhờ người lớn hỗ trợ, không tự đi đến nơi có xe.',
      'Tìm chỗ chơi ngay giữa đường.',
      'Mình không vào khu vực xe chạy; hãy ở nơi an toàn và gọi người lớn.',
      'Và cùng bạn chạy ngang qua đường.',
      'Mình chờ người lớn và ở xa dòng xe trước khi chơi.'
    ),
    situation(
      'Lối đi bộ bị xe cản',
      'Gấu đến nơi dự định chơi, nhưng có xe đang đỗ chắn lối. Gấu làm gì?',
      'Nhờ người lớn giúp tìm cách khác hoặc đợi xe rời, không tự ý qua lại xe.',
      'Mình nhờ người lớn hỗ trợ, không tự đi qua khu vực có xe cản.',
      'Nhảy qua xe đang đỗ để đến chỗ chơi nhanh.',
      'Mình không leo qua xe; hãy nhờ người lớn chọn lối khác nhé.',
      'Đợi xe rời nhưng đứng ngay cạnh bánh xe.',
      'Mình đứng xa xe và nhờ người lớn hỗ trợ chọn cách an toàn.'
    ),
  ],
};

// ── g2-l2 · Đi bộ qua đường an toàn ──────────────────────────────
const g2L2 = {
  baseHazard: 'Đi qua đường không dùng lối dành cho người đi bộ',
  additional: [
    situation(
      'Đường này không có vạch sang đường',
      'Gấu cùng mẹ đi qua một đường nhỏ không có vạch sang đường. Hai mẹ con làm gì?',
      'Nắm tay mẹ, mẹ tìm chỗ rộng, quan sát cả hai bên, ra hiệu rồi cùng nhau qua.',
      'Mẹ quan sát, ra hiệu và dẫn Gấu qua đúng cách nhé.',
      'Gấu tự chọn lúc rồi chạy qua một mình.',
      'Gấu không tự qua; hãy nắm tay mẹ và làm theo hướng dẫn.',
      'Đi đúng hướng xe đang tới để xe dừng.',
      'Mình đi cùng mẹ, mẹ quan sát cả hai bên rồi dẫn qua.'
    ),
    situation(
      'Đèn cho người đi bộ đang đỏ',
      'Gấu và mẹ đến chỗ sang đường có đèn dành cho người đi bộ đang đỏ. Gấu làm gì?',
      'Dừng ở lề đường an toàn, nắm tay mẹ, đợi đèn cho phép rồi cùng mẹ qua.',
      'Tốt lắm! Gấu chờ đèn và làm theo mẹ ở nơi an toàn.',
      'Bước xuống khi đèn còn đỏ vì đường có vẻ vắng.',
      'Mình vẫn chờ đèn đỏ và làm theo mẹ; không tự bước xuống.',
      'Đi theo bạn đang băng qua khi đèn đỏ.',
      'Gấu dừng lại và chờ cùng mẹ đến khi có tín hiệu phù hợp.'
    ),
    situation(
      'Đường nhiều làn qua cầu người đi bộ',
      'Gấu cùng mẹ cần sang đường có cầu đi bộ tầng trên. Gấu chọn cách nào?',
      'Theo mẹ ở lối đi bộ, không đi cùng xe, và đi đúng từng lối tầng.',
      'Gấu đi cùng mẹ trên lối dành cho người đi bộ, không xuống đường.',
      'Xuống cuối cầu để sang nhanh hơn.',
      'Mình đi theo lối dành cho người đi bộ cùng mẹ, không xuống đường.',
      'Đợi bạn khác rồi đi cùng họ thoải mái.',
      'Gấu nắm tay mẹ, đi đúng lối dành cho người đi bộ và nghe mẹ hướng dẫn.'
    ),
    situation(
      'Đi cùng người lớn đang nghe điện thoại',
      'Gấu đang đi bộ cùng mẹ nhưng mẹ đang nghe điện thoại. Gấu làm gì?',
      'Nhắc mẹ chú ý đường, đi chậm và giữ sát người lớn; không tách ra giữa đường.',
      'Gấu nhắc mẹ chú ý, đi sát người lớn và không rời giữa đường.',
      'Gấu đi nhanh phía trước vì biết đường.',
      'Gấu ở cạnh mẹ, nhắc mẹ chú ý đường và không đi trước.',
      'Gấu nhìn điện thoại để lấy tên đường.',
      'Gấu chú ý đường, nắm tay mẹ và nghe mẹ hướng dẫn.'
    ),
  ],
};

// ── g2-l3 · Lên, xuống xe đạp, xe máy an toàn ──────────────────────
const g2L3 = {
  baseHazard: 'Xuất phát khi xe chưa dừng hoàn toàn',
  additional: [
    situation(
      'Xe máy dừng để đón Gấu',
      'Mẹ dừng xe máy để Gấu lên xe. Gấu làm gì để lên xe an toàn?',
      'Chờ mẹ báo xe đã dừng hẳn, nhờ mẹ hỗ trợ, rồi lên xe đúng chỗ với tay có nắm.',
      'Gấu chờ xe dừng hoàn toàn và nhờ mẹ hỗ trợ để lên xe an toàn.',
      'Lên xe ngay khi mẹ đang chờ đèn tín hiệu xanh.',
      'Gấu cần chờ xe dừng hẳn và nhờ mẹ hỗ trợ, không vội vàng.',
      'Ngồi phía trước tay lái để nhìn rõ.',
      'Gấu ngồi đúng chỗ phía sau và nghe mẹ hướng dẫn, tay nắm chắc.'
    ),
    situation(
      'Xuất phát từ bãi đỗ xe',
      'Gấu cùng mẹ ở bãi đỗ xe. Xe máy đang được khởi động. Gấu làm gì khi mẹ nói chuyện?',
      'Chú ý khoảng không, chờ mẹ đảm bảo an toàn rồi nhờ mẹ hỗ trợ lên xe.',
      'Gấu chờ mẹ đảm bảo an toàn và nhờ hỗ trợ; không tự ý tiếp xúc xe.',
      'Lên ngồi trên xe ngay khi mẹ chưa nói xong.',
      'Gấu chờ mẹ hướng dẫn, xe đã dừng hoàn toàn và mẹ bảo đảm xe đã sẵn sàng.',
      'Đứng xung quanh xe khi mẹ đang làm việc.',
      'Gấu ở ngay nơi an toàn, chờ mẹ hỗ trợ và không tự ý tiếp xúc xe.'
    ),
    situation(
      'Gấu xuống xe bên đường có xe cộ',
      'Mẹ muốn dừng xe máy để Gấu xuống gần đường có xe chạy. Gấu làm gì?',
      'Chờ mẹ chọn nơi an toàn, nhờ mẹ hỗ trợ, xuống đúng chỗ và đứng xa nhất có thể.',
      'Gấu chờ mẹ chọn nơi an toàn và hỗ trợ; không xuống khi xe đang chuyển động.',
      'Xuống ngay khi mẹ ra hiệu nhưng xe vẫn đang lăn.',
      'Gấu không xuống khi xe đang di chuyển; chờ mẹ hỗ trợ và xe dừng hẳn.',
      'Đứng ngay cạnh bánh xe khi xe vẫn đang di chuyển.',
      'Gấu đứng nơi an toàn, chờ mẹ chọn vị trí và hỗ trợ để xuống xe an toàn.'
    ),
    situation(
      'Đạp xe đạp khi có người đến gần',
      'Gấu và mẹ đến bãi đỗ xe đạp. Xe đạp đang dựng. Gấu làm gì trước khi lên xe?',
      'Chờ mẹ kiểm tra xe đã dừng, nhờ hỗ trợ, rồi lên xe đúng chỗ với tay nắm.',
      'Gấu chờ xe dừng hẳn, nhờ mẹ hỗ trợ và lên xe đúng chỗ.',
      'Đẩy xe chạy rồi nhảy lên khi xe đang di chuyển.',
      'Gấu không lên khi xe đang chuyển động; chờ mẹ hỗ trợ.',
      'Ngồi thiên về phía tay lái để điều khiển.',
      'Gấu ngồi đúng chỗ, nắm tay chắc, và nghe mẹ hướng dẫn.'
    ),
  ],
};

// ── g2-l4 · Biển báo hiệu giao thông đường bộ ─────────────────────
const g2L4 = {
  baseHazard: 'Tự ý đoán ý nghĩa biển báo không rõ',
  additional: [
    situation(
      'Biển báo mới lạ',
      'Gấu thấy biển báo lạ trên đường. Gấu làm gì?',
      'Quan sát từ nơi an toàn, nhờ mẹ giải thích ý nghĩa, và làm theo hướng dẫn.',
      'Gấu đứng cạnh mẹ ở nơi an toàn, quan sát và hỏi mẹ về biển báo.',
      'Đứng ngay cạnh biển mới để xem rõ.',
      'Gấu đứng ở nơi an toàn và hỏi người lớn; không tự ý đến gần biển.',
      'Đoán rằng biển là cho phép qua đường.',
      'Gấu không đoán; hãy nhờ người lớn giải thích ý nghĩa biển báo.'
    ),
    situation(
      'Biển báo con đường tạm thời',
      'Gấu thấy biển báo chỉ dẫn một phần đường tạm thời. Gấu làm gì?',
      'Quan sát biển từ nơi an toàn, nhờ mẹ giải thích, và làm theo hướng dẫn.',
      'Gấu đứng cạnh mẹ, quan sát biển và hỏi mẹ trước khi đi.',
      'Cứ đi như thường vì biển chỉ là tạm thời.',
      'Gấu vẫn quan sát biển và làm theo hướng dẫn của người lớn.',
      'Không cần quan tâm biển tạm thời.',
      'Gấu chú ý biển báo, nhờ người lớn giải thích và làm theo hướng dẫn.'
    ),
    situation(
      'Biển báo trẻ em gần trường',
      'Gấu thấy biển báo có hình trẻ em trước trường. Gấu làm gì?',
      'Nhớ rằng nơi này có thể có trẻ em; đi cùng người lớn, quan sát và làm theo hướng dẫn.',
      'Gấu đi cùng người lớn, chú ý và làm theo hướng dẫn ở khu vực trường.',
      'Tự chạy nhanh qua vì biển báo trẻ em.',
      'Gấu vẫn đi cùng người lớn, quan sát và làm theo hướng dẫn.',
      'Che biển để bạn không phải nhìn.',
      'Gấu giữ biển nhìn rõ và nhắc người lớn nếu có vật che.'
    ),
    situation(
      'Biển báo giữa đường và đường phụ',
      'Gấu đến nơi có biển báo giữa đường chính và đường nhỏ. Gấu làm gì?',
      'Quan sát biển từ nơi an toàn, nhờ người lớn giải thích ý nghĩa, và làm theo hướng dẫn.',
      'Gấu đứng cạnh người lớn, quan sát biển và hỏi ý nghĩa trước khi đi.',
      'Chỉ cần nhìn kỹ biển rồi tự đi.',
      'Gấu vẫn nhờ người lớn giải thích và làm theo hướng dẫn.',
      'Đứng ngay giữa đường để đọc biển rõ hơn.',
      'Gấu ở nơi an toàn, quan sát biển và nhờ người lớn hỗ trợ.'
    ),
  ],
};

// ── g2-l5 · Chọn và đội mũ bảo hiểm đúng cách ─────────────────────
const g2L5 = {
  baseHazard: 'Mũ không vừa đầu hoặc chưa đạt chuẩn',
  additional: [
    situation(
      'Mũ vừa đầu nhưng quai mỏng',
      'Gấu chọn mũ vừa đầu. Mẹ kiểm tra thấy quai mỏng. Gấu làm gì?',
      'Nhờ mẹ chỉnh quai cho vừa chắc và kiểm tra lại trước khi đi.',
      'Gấu nhờ mẹ chỉnh quai và kiểm tra lại trước khi lên xe nhé.',
      'Cài quai rất chặt để không rơi.',
      'Gấu nhờ mẹ chỉnh vừa chắc; không tự cài quá chặt.',
      'Để quai lỏng để dễ tháo nhanh.',
      'Gấu cần quai vừa chắc; nhờ mẹ kiểm tra và chỉnh giúp.'
    ),
    situation(
      'Mũ cũ chưa biết đạt chuẩn',
      'Gấu dùng mũ cũ của bạn. Mẹ không biết có đạt chuẩn không. Gấu làm gì?',
      'Nhờ người lớn kiểm tra xem mũ có đạt chuẩn và còn tốt không trước khi đội.',
      'Gấu nhờ người lớn kiểm tra mũ đạt chuẩn và còn tốt trước khi đi xe.',
      'Đội luôn vì màu đẹp và thấy vừa đầu.',
      'Gấu cần mũ đạt chuẩn và còn tốt; nhờ người lớn kiểm tra.',
      'Mặc trang phục đẹp thay vì đội mũ.',
      'Gấu đội mũ bảo hiểm đạt chuẩn và nhờ người lớn kiểm tra trước.'
    ),
    situation(
      'Mũ hơi rộng và rơi xuống mái tóc',
      'Gấu đội mũ nhưng mũ hơi rộng, dễ rơi xuống tóc khi di chuyển. Gấu làm gì?',
      'Nhờ người lớn giúp chọn mũ vừa đầu hơn hoặc chỉnh lại cho vừa và chắc.',
      'Gấu nhờ người lớn giúp chọn mũ vừa hơn hoặc chỉnh lại cho vừa và chắc.',
      'Để mũ rơi xuống tóc vì không muốn khó chịu.',
      'Gấu cần mũ vừa đầu và chắc; nhờ người lớn giúp chọn hoặc chỉnh.',
      'Thử đeo mũ bằng dây quanh cằm để giữ.',
      'Gấu nhờ người lớn giúp chỉnh mũ vừa đầu và cài quai đúng cách.'
    ),
    situation(
      'Mũ có vết nứt nhỏ trên vỏ',
      'Gấu thấy mũ bảo hiểm có vết nứt nhỏ trên vỏ bọc. Gấu làm gì?',
      'Nhờ người lớn kiểm tra xem mũ còn an toàn và đạt chuẩn không, không đội khi có vết nứt nghiêm trọng.',
      'Gấu nhờ người lớn kiểm tra mũ; nếu có vết nứt nghiêm trọng, chọn mũ khác.',
      'Vẫn đội vì vết nứt nhỏ không sao.',
      'Gấu cần mũ còn tốt và đạt chuẩn; nhờ người lớn kiểm tra kỹ.',
      'Thay mũ bằng mũ cũ của người khác không biết nguồn gốc.',
      'Gấu nhờ người lớn kiểm tra mũ có đạt chuẩn, chọn mũ phù hợp.'
    ),
  ],
};

export const GRADE_2_SITUATIONS = {
  'g2-l1': g2L1,
  'g2-l2': g2L2,
  'g2-l3': g2L3,
  'g2-l4': g2L4,
  'g2-l5': g2L5,
};
