// Grade 1 supplemental situations — Bé Gấu ATGT
// 4 additional situations per lesson, each with: hazard, prompt, safeText, safeFeedback, unsafeChoices
// Language: simple Vietnamese for Grade 1 (ages 6–7); adultPresent implied by parent/module consumer.

export const GRADE_1_SITUATIONS = {
  'g1-l1': {
    baseHazard: 'đường có xe chạy gần lối đi bộ',
    additional: [
      {
        hazard: 'vỉa hè bị chặn bởi công trình',
        prompt: 'Em đang đi với người lớn, nhưng vỉa hè có một đoạn bị chắn bởi công trình đang sửa. Em làm gì?',
        safeText: 'Nhờ người lớn chỉ cho lối đi bộ an toàn khác và đi theo họ.',
        safeFeedback: 'Tốt! Em hỏi người lớn và đi theo đường an toàn mới nhé.',
        unsafeChoices: [
          { text: 'Nhảy qua rào chắn để giữ lối.', feedback: 'Phải đi cùng người lớn, không tự qua chướng ngại.' },
          { text: 'Đi sát rào chắn rồi quay về.', feedback: 'Em cần đi bên lối an toàn với người lớn, không đứng sát rào.' },
        ],
      },
      {
        hazard: 'xe máy chạy ngoài lề vỉa hè',
        prompt: 'Gấu và người lớn đang đi trên vỉa hè, một chiếc xe máy chạy nhanh sát vào lề. Gấu làm gì?',
        safeText: 'Dừng lại gần người lớn, nhờ họ quan sát và đi tiếp khi an toàn.',
        safeFeedback: 'Đúng! Gấu ở cạnh người lớn và chờ đến khi an toàn rồi đi.',
        unsafeChoices: [
          { text: 'Nhảy qua đường để nhanh hết chỗ xe.', feedback: 'Gấu không nhảy xuống đường; nắm chặt tay người lớn và chờ.' },
          { text: 'Quay ngược lại với xe.', feedback: 'Gấu giữ nguyên hướng đi cùng người lớn, không quay ngược.' },
        ],
      },
      {
        hazard: 'cửa hàng trên đường hút sự chú ý',
        prompt: 'Đi trên vỉa hè, Gấu thấy một cửa hàng đang bán đồ chơi mới. Em muốn nhìn nhưng đang gần đường. Gấu làm gì?',
        safeText: 'Giữ tay người lớn, đi thẳng đến nơi an toàn rồi mới nhìn cửa hàng với họ.',
        safeFeedback: 'Giỏi! Gấu đi đến chỗ an toàn, sau đó cùng người lớn quay lại xem nhé.',
        unsafeChoices: [
          { text: 'Nhảy xuống lòng đường để nhìn gần hơn.', feedback: 'Em không xuống đường chỉ để xem đồ; ở với người lớn.' },
          { text: 'Đi sang lối qua đường một mình để đến cửa hàng.', feedback: 'Gấu không đi một mình; qua đường cần người lớn.' },
        ],
      },
      {
        hazard: 'đèn tín hiệu chưa cho phép qua',
        prompt: 'Gấu và người lớn đang đứng ở lối qua đường, đèn cho người đi bộ vẫn còn đỏ. Đi bộ qua giờ này, Gấu làm gì?',
        safeText: 'Ở cạnh người lớn, đợi đèn xanh cho người đi bộ rồi cùng qua.',
        safeFeedback: 'Tốt lắm! Gấu đợi tín hiệu phù hợp cùng người lớn.',
        unsafeChoices: [
          { text: 'Chạy qua ngay khi có ít xe.', feedback: 'Gấu không chạy qua dù xe ít; vẫn cần đèn cho phép.' },
          { text: 'Đi theo người lớn đã đi trước.', feedback: 'Gấu ở cùng người lớn và đi khi họ ra hiệu.' },
        ],
      },
    ],
  },

  'g1-l2': {
    baseHazard: 'đèn đỏ dành cho người đi bộ',
    additional: [
      {
        hazard: 'đèn xanh nhưng xe vẫn chưa dừng',
        prompt: 'Đèn cho phép người đi bộ đã xanh, nhưng vài xe vẫn đang tới gần. Gấu với người lớn làm gì?',
        safeText: 'Nhờ người lớn quan sát, đợi xe dừng hẳn rồi cùng đi khi an toàn.',
        safeFeedback: 'Đúng! Người lớn kiểm tra xe rồi dẫn Gấu qua khi đã an toàn.',
        unsafeChoices: [
          { text: 'Đi ngay vì đèn đã cho phép.', feedback: 'Gấu không đi ngay; phải đợi xe dừng và người lớn ra hiệu.' },
          { text: 'Nhảy nhanh qua trước xe.', feedback: 'Gấu không đuổi theo xe; đứng chờ với người lớn.' },
        ],
      },
      {
        hazard: 'đèn người đi bộ bị hỏng không bật',
        prompt: 'Gấu và người lớn đến lối qua đường, nhưng đèn cho người đi bộ không sáng. Gấu làm gì?',
        safeText: 'Ở cạnh người lớn, nhờ họ quan sát cả hai phía và dẫn Gấu qua khi an toàn.',
        safeFeedback: 'Tốt! Người lớn giúp Gấu quan sát và quyết định lúc an toàn.',
        unsafeChoices: [
          { text: 'Tự đi vì không có đèn nào.', feedback: 'Không có đèn không có nghĩa là có thể tự đi; vẫn cần người lớn.' },
          { text: 'Ra đến lối trung tâm để xem có xe không.', feedback: 'Gấu đứng gần người lớn; không tự ra giữa đường.' },
        ],
      },
      {
        hazard: 'xe buýt đang dừng ở lối qua đường',
        prompt: 'Xe buýt đang dừng ở chỗ lối qua đường. Gấu cùng người lớn làm gì?',
        safeText: 'Chờ xe buýt khởi hành, nhờ người lớn chọn hướng đi an toàn khác hoặc chờ đến khi đường trống.',
        safeFeedback: 'Giỏi! Gấu đợi xe buýt đi và nhờ người lớn chọn lối an toàn.',
        unsafeChoices: [
          { text: 'Vượt qua trước xe buýt.', feedback: 'Gấu không vượt trước xe lớn; đợi người lớn hướng dẫn.' },
          { text: 'Nhảy qua khe giữa xe buýt và vỉa hè.', feedback: 'Em không nhảy qua khe; ở cạnh người lớn và chờ.' },
        ],
      },
      {
        hazard: 'bạn cùng đợi nảy tính vượt đèn đỏ',
        prompt: 'Gấu đang đợi đèn xanh với người lớn. Một bạn cùng lứa tuổi nảy tính chạy qua khi đèn còn đỏ. Gấu làm gì?',
        safeText: 'Ở cạnh người lớn, không làm theo bạn; cùng chờ tín hiệu phù hợp.',
        safeFeedback: 'Đúng! Gấu ở với người lớn và đợi đến khi được phép qua.',
        unsafeChoices: [
          { text: 'Theo bạn chạy qua nhanh.', feedback: 'Gấu không theo bạn khi chưa có tín hiệu; vẫn ở cạnh người lớn.' },
          { text: 'Gọi bạn đừng đi nhưng rồi cũng đi theo.', feedback: 'Gấu giữ nguyên đứng với người lớn, không đi khi chưa đến lúc.' },
        ],
      },
    ],
  },

  'g1-l3': {
    baseHazard: 'bạn gọi từ phía lòng đường',
    additional: [
      {
        hazard: 'đồ chơi rơi ra gần đường',
        prompt: 'Gấu đang đi với người lớn, chiếc đồ chơi của em rơi xuống gần lòng đường. Gấu làm gì?',
        safeText: 'Nhờ người lớn giúp nhặt đồ, không tự xuống lòng đường.',
        safeFeedback: 'Tốt! Gấu nhờ người lớn và không tự xuống đường.',
        unsafeChoices: [
          { text: 'Cúi xuống lòng đường để nhặt ngay.', feedback: 'Gấu không xuống đường một mình; nhờ người lớn giúp.' },
          { text: 'Chạy theo đồ cho nhanh.', feedback: 'Gấu giữ yên và nhờ người lớn; không chạy theo đồ ra đường.' },
        ],
      },
      {
        hazard: 'tai nghe khi đi bộ trên đường',
        prompt: 'Gấu muốn nghe nhạc khi đi bộ cùng người lớn trên đường. Em làm gì?',
        safeText: 'Không đeo tai nghe khi đang đi trên đường; chú ý người lớn và xe cộ.',
        safeFeedback: 'Đúng! Gấu chú ý đường và người lớn, không đeo tai nghe khi đi.',
        unsafeChoices: [
          { text: 'Đeo cả hai tai nghe để nghe rõ.', feedback: 'Em không được đeo tai nghe khi đi đường; phải lắng nghe người lớn.' },
          { text: 'Đeo một tai để nghe nhạc, một tai để nghe người lớn.', feedback: 'Gấu không dùng tai nghe khi đang đi trên đường; hãy tập trung đường.' },
        ],
      },
      {
        hazard: 'đoạn đường bị che khuất',
        prompt: 'Gấu và người lớn đi đến một đoạn đường bị cây xanh che khuất tầm nhìn. Gấu làm gì?',
        safeText: 'Nắm chặt tay người lớn, đi chậm và nhờ họ quan sát trước khi qua.',
        safeFeedback: 'Tốt! Gấu nhờ người lớn quan sát nơi che khuất trước khi đi.',
        unsafeChoices: [
          { text: 'Chạy nhanh qua đoạn che để khỏi bị kẹt.', feedback: 'Gấu không chạy qua; nhờ người lớn kiểm tra và dẫn.' },
          { text: 'Để người lớn đứng sang một bên để quan sát.', feedback: 'Gấu ở gần người lớn; không để người lớn chỉ riêng một mình.' },
        ],
      },
      {
        hazard: 'lối đi bộ có chướng ngại vật',
        prompt: 'Trên lối đi bộ có một chiếc xe đạp đẩy ngang đường. Gấu với người lớn làm gì?',
        safeText: 'Nhờ người lớn chỉ lối đi quanh vật cản an toàn, đi cùng họ.',
        safeFeedback: 'Giỏi! Gấu nhờ người lớn chọn lối đi an toàn qua chướng ngại.',
        unsafeChoices: [
          { text: 'Nhảy qua xe đạp ngay trên lối đi.', feedback: 'Gấu không nhảy qua vật cản; nhờ người lớn hướng dẫn.' },
          { text: 'Rời lối đi bộ sang lòng đường để qua.', feedback: 'Gấu không xuống lòng đường; nhờ người lớn chỉ lối an toàn.' },
        ],
      },
    ],
  },

  'g1-l4': {
    baseHazard: 'xe đang di chuyển khi lên',
    additional: [
      {
        hazard: 'không có chỗ ngồi rõ ràng trong xe',
        prompt: 'Xe đưa đón đã dừng, nhưng bên trong không thấy chỗ ngồi rõ ràng cho Gấu. Gấu làm gì?',
        safeText: 'Nhờ người lớn chỉ chỗ ngồi an toàn và ngồi đúng nơi họ hướng dẫn.',
        safeFeedback: 'Tốt! Gấu nhờ người lớn và ngồi đúng vị trí an toàn.',
        unsafeChoices: [
          { text: 'Ngồi tùy tiện ở bất cứ chỗ nào trong xe.', feedback: 'Gấu ngồi đúng nơi người lớn chỉ, không tùy tiện.' },
          { text: 'Đứng dựng trong xe vì không có ghế.', feedback: 'Gấu ngồi yên; nếu không có ghế, nhờ người lớn tìm chỗ.' },
        ],
      },
      {
        hazard: 'cổng xe đang mở khi xe chưa dừng',
        prompt: 'Gấu muốn xuống xe nhưng cổng xe vẫn đang mở khi xe chưa hoàn toàn dừng. Gấu làm gì?',
        safeText: 'Chờ xe dừng hẳn, nhờ người lớn mở cửa và hướng dẫn xuống.',
        safeFeedback: 'Đúng! Gấu đợi xe dừng và làm theo người lớn khi xuống.',
        unsafeChoices: [
          { text: 'Tự mở cửa và nhảy xuống trước.', feedback: 'Gấu không tự xuống; đợi xe dừng và nhờ người lớn.' },
          { text: 'Đứng ở cửa sổ để nhanh hơn.', feedback: 'Gấu đợi xe dừng hẳn và làm theo hướng dẫn của người lớn.' },
        ],
      },
      {
        hazard: 'xe đang rẽ khi có Gấu ngồi',
        prompt: 'Gấu đang ngồi trong xe, xe đang rẽ góc. Gấu làm gì để an toàn?',
        safeText: 'Ngồi yên, nắm đúng chỗ, không thò tay ra ngoài và nghe người lớn.',
        safeFeedback: 'Tốt! Gấu ngồi yên, không chạm ra ngoài và nghe người lớn.',
        unsafeChoices: [
          { text: 'Thò đầu ra ngoài cửa sổ để xem đường.', feedback: 'Gấu không thò ra ngoài; giữ đầu và tay trong xe.' },
          { text: 'Đứng lên vì sợ xe rẽ sẽ va.', feedback: 'Gấu ngồi yên và nghe người lớn; không đứng lên trong xe đang chạy.' },
        ],
      },
      {
        hazard: 'xe đang xuống dốc hoặc đường không bằng phẳng',
        prompt: 'Xe đưa đón đang đi xuống dốc, Gấu cảm thấy có chút võng. Gấu làm gì?',
        safeText: 'Ngồi lại, nắm chặt người lớn hoặc tay vịn, nghe họ hướng dẫn.',
        safeFeedback: 'Đúng! Gấu ngồi yên, nắm chắc và nghe người lớn.',
        unsafeChoices: [
          { text: 'Cố đứng lên để xem đường rõ.', feedback: 'Gấu không đứng lên; ngồi yên và nghe người lớn.' },
          { text: 'Nhảy xuống xe vì cảm thấy không thoải mái.', feedback: 'Gấu không nhảy xuống; đợi xe dừng và nghe người lớn.' },
        ],
      },
    ],
  },

  'g1-l5': {
    baseHazard: 'chưa đội mũ bảo hiểm',
    additional: [
      {
        hazard: 'mũ bảo hiểm hơi quá lớn',
        prompt: 'Gấu có một chiếc mũ bảo hiểm, nhưng khi đội lên hơi quá lớn, bị lệch xuống. Gấu làm gì?',
        safeText: 'Nhờ người lớn kiểm tra độ hợp, đừng đi với mũ quá lớn; chọn mũ vừa hơn phù hợp.',
        safeFeedback: 'Tốt! Gấu nhờ người lớn kiểm tra mũ và chọn mũ vừa đầu.',
        unsafeChoices: [
          { text: 'Vẫn đội mũ đó và đi bằng cách siết chặt.', feedback: 'Gấu không đi với mũ quá lớn; nhờ người lớn chọn mũ phù hợp.' },
          { text: 'Đội mũ nhưng không quai.', feedback: 'Gấu cần cả đội mũ và cài quai đúng cách.' },
        ],
      },
      {
        hazard: 'quai mũ bị lệch và không chắc',
        prompt: 'Gấu đội mũ bảo hiểm nhưng quai bị lệch một bên, không chặt. Gấu làm gì?',
        safeText: 'Nhờ người lớn giúp chỉnh quai, cài đúng cách trước khi đi.',
        safeFeedback: 'Đúng! Gấu nhờ người lớn chỉnh quai và kiểm tra trước khi đi.',
        unsafeChoices: [
          { text: 'Đi với quai lệch vì mũ vẫn đỡ đầu.', feedback: 'Gấu không đi với quai lệch; cần cài đúng trước khi đi.' },
          { text: 'Siết chặt quai bằng mình mà không hỏi người lớn.', feedback: 'Gấu nhờ người lớn giúp; không tự điều chỉnh quai.' },
        ],
      },
      {
        hazard: 'mũ bảo hiểm có dấu hiệu hư hỏng',
        prompt: 'Gấu nhìn vào mũ bảo hiểm và thấy có vẻ nứt trên vỏ mũ. Gấu làm gì?',
        safeText: 'Nhờ người lớn kiểm tra mũ, báo họ có vết nứt, đợi thay mũ mới trước khi đi.',
        safeFeedback: 'Tốt! Gấu báo người lớn và không đi với mũ hỏng.',
        unsafeChoices: [
          { text: 'Che vết nứt bằng băng dính và tiếp tục đi.', feedback: 'Gấu không đi với mũ hỏng; nhờ người lớn thay mới.' },
          { text: 'Không nói cho người lớn, tiếp tục dùng.', feedback: 'Gấu phải báo người lớn để thay mũ mới an toàn.' },
        ],
      },
      {
        hazard: 'quên quai mũ khi rời khỏi nhà',
        prompt: 'Gấu đội mũ bảo hiểm nhưng ra khỏi nhà rồi mới nhớ quên cài quai. Gấu làm gì?',
        safeText: 'Trở lại và cài quai đúng cách trước khi đi, hoặc nhờ người lớn kiểm tra.',
        safeFeedback: 'Đúng! Gấu trở lại cài quai trước khi đi; an toàn là hàng đầu.',
        unsafeChoices: [
          { text: 'Tiếp tục đi vì đã có mũ trên đầu.', feedback: 'Gấu không đi khi quai chưa cài; dừng lại và nhờ người lớn cài đúng.' },
          { text: 'Chỉ cài quai khi đã trong xe.', feedback: 'Gấu cài quai trước khi xuất phát, không đợi trong xe.' },
        ],
      },
    ],
  },
};
