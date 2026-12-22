// Grade 4 supplemental situations — Bé Gấu ATGT
// 4 additional situations per lesson, each with: hazard, prompt, safeText, safeFeedback, unsafeChoices
// Language: simple Vietnamese for Grade 4 (ages 9–10); adultPresent implied by parent/module consumer.
// DO NOT rename fields or exports. Parent module owns scene building, choice rotation, scene IDs.

export const GRADE_4_SITUATIONS = {
  'g4-l1': {
    baseHazard: 'phanh xe đạp không hoạt động tốt',
    additional: [
      {
        hazard: 'lốp xe quá cũ, bánh xe trơn',
        prompt: 'Gấu định đi xe nhưng thấy hai lốp xe có vẻ cũ và trơn. Gấu làm gì?',
        safeText: 'Nhờ người lớn kiểm tra kỹ lốp, thay mới nếu cần trước khi đi.',
        safeFeedback: 'Tốt! Gấu nhờ người lớn kiểm tra và thay thế nếu cần.',
        unsafeChoices: [
          { text: 'Vẫn đi vì xe vẫn có thể chạy được.', feedback: 'Gấu không đi với lốp cũ; nhờ người lớn thay mới.' },
          { text: 'Đi chậm để giảm rủi ro.', feedback: 'Gấu không đi với lốp trơn; hãy đợi người lớn kiểm tra.' },
        ],
      },
      {
        hazard: 'yên xe đạp quá cao, chân không chạm đất vững vàng',
        prompt: 'Gấu ngồi lên xe đạp nhưng yên xe quá cao, mũi chân khó chạm đất vững vàng. Gấu làm gì?',
        safeText: 'Nhờ người lớn điều chỉnh độ cao yên xe cho vừa để ngồi thẳng lưng và chống chân vững vàng.',
        safeFeedback: 'Đúng! Gấu nhờ người lớn chỉnh yên xe vừa tầm trước khi tập đi.',
        unsafeChoices: [
          { text: 'Vẫn ngồi và cố tự chỉnh yên khi xe đang chạy.', feedback: 'Gấu không tự chỉnh khi đang đi; nhờ người lớn chỉnh trước.' },
          { text: 'Cố kiễng chân mỗi lần dừng xe.', feedback: 'Yên xe quá cao khiến khó giữ thăng bằng; nhờ người lớn chỉnh lại trước.' },
        ],
      },
      {
        hazard: 'xe đạp có tiếng kêu lạ khi lái',
        prompt: 'Khi Gấu đạp xe, xe phát ra tiếng kêu lạ từ bộ phận xích xe. Gấu làm gì?',
        safeText: 'Dừng xe, báo người lớn và đợi họ kiểm tra xích xe trước khi tiếp tục.',
        safeFeedback: 'Tốt! Gấu dừng lại và nhờ người lớn xem xét tiếng kêu lạ.',
        unsafeChoices: [
          { text: 'Vẫn đi và thử nghe xem có sao không.', feedback: 'Gấu không tự thử; nhờ người lớn kiểm tra ngay.' },
          { text: 'Tăng tốc để tiếng kêu nhanh mất.', feedback: 'Gấu không tăng tốc khi xích xe có vấn đề; hãy dừng lại.' },
        ],
      },
      {
        hazard: 'không có nơi được phép luyện xe ở gần nhà',
        prompt: 'Gấu muốn luyện xe đạp nhưng quanh nhà không có nơi dành cho xe đạp. Gấu làm gì?',
        safeText: 'Nhờ người lớn chọn nơi được phép và an toàn để luyện tập theo sự giám sát.',
        safeFeedback: 'Đúng! Gấu không tự lựa chọn nơi không rõ; nhờ người lớn chỉ đường an toàn.',
        unsafeChoices: [
          { text: 'Luyện ở cuối ngõ không có biển báo.', feedback: 'Gấu không tự chọn nơi không rõ; hỏi người lớn chọn chỗ.' },
          { text: 'Vào làng hay đường phố không có người lớn.', feedback: 'Gấu không đi một mình vào nơi không biết; nhờ người lớn.' },
        ],
      },
    ],
  },

  'g4-l2': {
    baseHazard: 'đèn xanh nhưng người điều khiển ra hiệu dừng',
    additional: [
      {
        hazard: 'người điều khiển chỉ tay và ra hiệu khác đèn',
        prompt: 'Đèn đang xanh nhưng người điều khiển giao thông cầm tay chỉ tay và tạo hiệu lệnh khác. Gấu đi cùng người lớn làm gì?',
        safeText: 'Dừng lại ở nơi an toàn, làm theo hiệu lệnh của người điều khiển, không đi tiếp.',
        safeFeedback: 'Chính xác! Gấu dừng lại và làm theo người điều khiển, không chỉ nhìn đèn.',
        unsafeChoices: [
          { text: 'Vẫn đi vì đèn đã cho phép.', feedback: 'Gấu không đi khi có hiệu lệnh khác; đứng chờ cùng người lớn.' },
          { text: 'Nhìn đèn xanh rồi đi nhanh.', feedback: 'Gấu dừng lại và nghe người điều khiển; đèn không phải là tất cả.' },
        ],
      },
      {
        hazard: 'người điều khiển đang hướng dẫn một nhóm người',
        prompt: 'Người điều khiển giao thông đang hướng dẫn cho một nhóm người đi bộ. Gấu với mẹ chưa biết họ đang làm gì. Gấu làm gì?',
        safeText: 'Ở nơi an toàn, nhờ người lớn quan sát và làm theo hướng dẫn của người điều khiển.',
        safeFeedback: 'Tốt! Gấu ở cùng người lớn và đợi hiệu lệnh rõ ràng.',
        unsafeChoices: [
          { text: 'Đi qua ngay khi chưa có chỉ thị rõ ràng.', feedback: 'Gấu không đi một mình; chờ người lớn hướng dẫn.' },
          { text: 'Tự chụp ảnh với người điều khiển.', feedback: 'Gấu không chủ ý làm phiền; ở cạnh người lớn và làm theo hướng dẫn.' },
        ],
      },
      {
        hazard: 'người điều khiển làm hiệu lệnh ngược với biển báo',
        prompt: 'Biển báo cho phép rẽ, nhưng người điều khiển giao thông lại ra hiệu dừng. Gấu cùng người lớn làm gì?',
        safeText: 'Dừng lại, làm theo hiệu lệnh của người điều khiển và nhờ người lớn giải thích khi có cơ hội.',
        safeFeedback: 'Đúng! Gấu tin và làm theo người điều khiển, không chỉ dựa vào biển báo.',
        unsafeChoices: [
          { text: 'Chỉ nghe biển báo rồi rẽ.', feedback: 'Gấu không rẽ theo biển khi có hiệu lệnh khác; dừng lại.' },
          { text: 'Hỏi người lớn trước rồi mới dừng.', feedback: 'Gấu dừng lại ngay, sau đó nhờ người lớn giải thích.' },
        ],
      },
      {
        hazard: 'bạn hiểu lầm hiệu lệnh khi đèn xanh',
        prompt: 'Gấu thấy một bạn nhỏ tin rằng chỉ cần đèn xanh là được đi, dù người điều khiển đang ngừng. Gấu làm gì?',
        safeText: 'Nhắc bạn ấy đến người lớn và chỉ đi khi người lớn và hiệu lệnh cho phép.',
        safeFeedback: 'Giỏi! Gấu nhắc bạn và ở cạnh người lớn, không đi khi chưa được phép.',
        unsafeChoices: [
          { text: 'Kêu bạn đi nhanh vì sợ bị kẹt.', feedback: 'Gấu không ép bạn đi; nhờ người lớn hướng dẫn.' },
          { text: 'Đi theo bạn mà không hỏi.', feedback: 'Gấu ở với người lớn và không đi theo bạn khi chưa rõ.' },
        ],
      },
    ],
  },

  'g4-l3': {
    baseHazard: 'bạn nói tai nạn chỉ làm mọi người đến muộn',
    additional: [
      {
        hazard: 'tai nạn khiến người đi bộ bị thương và gia đình lo lắng',
        prompt: 'Bạn học nói tai nạn giao thông "chỉ làm mọi người đến muộn". Gấu nhớ điều gì?',
        safeText: 'Tai nạn có thể gây thương tích và ảnh hưởng gia đình, nên tuân thủ an toàn để phòng tránh.',
        safeFeedback: 'Đúng rồi. Ta nói về hậu quả bằng sự tôn trọng và tập trung vào cách phòng tránh.',
        unsafeChoices: [
          { text: 'Tai nạn không ảnh hưởng gì nếu xe nhỏ.', feedback: 'Mọi người đều cần được bảo vệ; không nên xem nhẹ nguy cơ.' },
          { text: 'Kể lại hình ảnh đáng sợ để làm bạn sợ.', feedback: 'Mình không dùng hình ảnh gây sợ; hãy nói cách giữ an toàn.' },
        ],
      },
      {
        hazard: 'tai nạn làm giao thông xung quanh bị tắc nghẽn',
        prompt: 'Một tai nạn nhỏ đã khiến giao thông xung quanh bị tắc và người lớn vội vã. Gấu suy nghĩ thế nào?',
        safeText: 'Tai nạn gây ảnh hưởng cả cộng đồng, nên tuân thủ quy tắc giúp phòng tránh từ trước.',
        safeFeedback: 'Đúng! Gấu hiểu tai nạn không chỉ ảnh hưởng cá nhân, mà cả mọi người xung quanh.',
        unsafeChoices: [
          { text: 'Tắc đường là chuyện bình thường, chẳng sao.', feedback: 'Gấu không coi thường; hãy nhớ tuân thủ để giảm tai nạn.' },
          { text: 'Kể chuyện tai nạn cho bạn nghe để vui.', feedback: 'Gấu không kể để tạo sự sợ; hãy chỉ chú ý cách phòng tránh.' },
        ],
      },
      {
        hazard: 'bạn nghĩ chỉ cần chú ý là không cần tuân thủ',
        prompt: 'Bạn nói: "Chỉ cần nhìn kỹ là được, không cần nghe người điều khiển." Gấu trả lời sao?',
        safeText: 'Phải cả nhìn kỹ và làm theo người điều khiển, vì tai nạn vẫn có thể xảy ra nếu chỉ tự ý quyết định.',
        safeFeedback: 'Chính xác! Gấu nhắc bạn tuân thủ đầy đủ, không chỉ dựa vào bản thân.',
        unsafeChoices: [
          { text: 'Đồng ý vì nhìn kỹ đã đủ rồi.', feedback: 'Gấu không đồng ý; phải cả làm theo người lớn hướng dẫn.' },
          { text: 'Dọa bạn thật sợ để bạn phải nghe lời.', feedback: 'Gấu không dùng lời hù dọa; hãy giải thích cách giữ an toàn thật dễ hiểu.' },
        ],
      },
      {
        hazard: 'người lớn bị tai nạn vì không giữ khoảng cách',
        prompt: 'Gấu nghe người lớn trong gia đình kể về việc họ gần như bị tai nạn vì không giữ khoảng cách. Gấu nên làm gì?',
        safeText: 'Lắng nghe và nhớ tuân thủ các quy tắc an toàn, đặc biệt là giữ khoảng cách và chú ý người khác.',
        safeFeedback: 'Tốt lắm! Gấu học từ kinh nghiệm và giữ cả mình lẫn người khác an toàn.',
        unsafeChoices: [
          { text: 'Thấy việc đó chỉ là trùng hợp, không quan tâm.', feedback: 'Gấu không coi thường; hãy nhớ tôn trọng quy tắc.' },
          { text: 'Tự cho rằng mình sẽ không bao giờ gặp.', feedback: 'Gấu ghi nhớ và luôn cẩn thận, không tự cho là an toàn hoàn toàn.' },
        ],
      },
    ],
  },

  'g4-l4': {
    baseHazard: 'tầm nhìn bị che khuất ở lối qua đường',
    additional: [
      {
        hazard: 'xe tải đỗ che khuất góc nhìn',
        prompt: 'Xe tải đang đỗ che khuất tầm nhìn nơi lối qua đường. Gấu đi cùng người lớn nên làm gì?',
        safeText: 'Dừng ở vị trí an toàn, báo người lớn và chờ mẹ chọn nơi có thể quan sát rõ hơn.',
        safeFeedback: 'Tốt lắm! Gấu không bước ra từ sau xe tải; người lớn giúp chọn nơi an toàn.',
        unsafeChoices: [
          { text: 'Thò người ra phía trước xe tải để nhìn.', feedback: 'Gấu không tiến ra sát xe; đứng cạnh người lớn ở nơi nhìn thấy được.' },
          { text: 'Chạy qua nhanh khi không rõ xe có ở không.', feedback: 'Khi tầm nhìn bị che, hãy dừng và hỏi người lớn.' },
        ],
      },
      {
        hazard: 'cây xanh dài che khuất đường giao nhau',
        prompt: 'Gấu và người lớn đến góc đường mà cây xanh che khuất tầm nhìn. Gấu làm gì?',
        safeText: 'Dừng lại, nhờ người lớn chọn góc quan sát rõ hơn và đi cùng họ khi họ bảo an toàn.',
        safeFeedback: 'Đúng rồi! Gấu nhờ người lớn chỉ chỗ nhìn rõ trước khi đi.',
        unsafeChoices: [
          { text: 'Đi ngay vì chỉ có xe cộ ít.', feedback: 'Gấu không đi khi tầm nhìn bị che; chờ người lớn xác nhận.' },
          { text: 'Tự bẻ cành cây để tạo khoảng trống.', feedback: 'Gấu không tự ý xử lý vật cản; nhờ người lớn giúp.' },
        ],
      },
      {
        hazard: 'tường nhà che khuất khi rẽ góc',
        prompt: 'Gấu đi đến góc nơi tường nhà che mất tầm nhìn vào ngõ. Gấu làm gì cùng người lớn?',
        safeText: 'Dừng tại chỗ an toàn, nhờ người lớn quan sát từ góc tốt hơn và chỉ điểm đi tiếp.',
        safeFeedback: 'Tốt! Gấu không tự ý qua; nhờ người lớn tìm chỗ nhìn rõ.',
        unsafeChoices: [
          { text: 'Đi chậm qua góc vì tin không có xe.', feedback: 'Gấu không tự đoán; đứng cạnh người lớn và chờ hướng dẫn.' },
          { text: 'Tựa vào tường để nghe có xe không.', feedback: 'Gấu không dựa vào ngõ; nhờ người lớn chọn nơi rõ hơn.' },
        ],
      },
      {
        hazard: 'xe máy đang đỗ che khuất đường ở gần trường',
        prompt: 'Gấu đến một nơi có xe máy đỗ che khuất đường giao nhau gần trường. Gấu làm gì?',
        safeText: 'Dừng ở nơi an toàn, nhờ người lớn dẫn đến góc nhìn rõ hơn và đi cùng họ.',
        safeFeedback: 'Đúng! Gấu không tự đi ra từ khuất; nhờ người lớn giúp.',
        unsafeChoices: [
          { text: 'Nhảy nhón từ sau xe đến khi hết ngõ.', feedback: 'Gấu không tự ra từ sau xe; đứng cạnh người lớn.' },
          { text: 'Kêu bạn cùng đi qua nhanh.', feedback: 'Gấu không tập trung vào tốc độ; nhờ người lớn xử lý.' },
        ],
      },
    ],
  },

  'g4-l5': {
    baseHazard: 'sắp đi thuyền cùng gia đình',
    additional: [
      {
        hazard: 'áo phao chưa được cài đúng cách',
        prompt: 'Trước khi lên thuyền, Gấu mặc áo phao nhưng chưa cài khóa dây đai đúng cách. Gấu làm gì?',
        safeText: 'Nhờ người lớn kiểm tra và cài khóa dây đai áo phao cho chặt trước khi lên thuyền.',
        safeFeedback: 'Đúng rồi! Gấu nhờ người lớn giúp cài đúng cách để phòng tránh nguy hiểm.',
        unsafeChoices: [
          { text: 'Tự cài khóa dây đai qua loa mà không cần người lớn kiểm tra.', feedback: 'Gấu không tự làm vội; nhờ người lớn kiểm tra và cài khóa đúng cách.' },
          { text: 'Mặc áo phao hờ và lên ngay vì nghĩ đã sẵn sàng.', feedback: 'Gấu đợi người lớn kiểm tra và cài chặt khóa áo phao trước khi lên thuyền.' },
        ],
      },
      {
        hazard: 'không có người lớn giám sát khi lên thuyền',
        prompt: 'Gấu muốn lên thuyền nhưng người lớn chưa ở bên cạnh. Gấu làm gì?',
        safeText: 'Chờ người lớn đến và làm theo hướng dẫn của họ trước khi lên thuyền.',
        safeFeedback: 'Tốt lắm! Gấu không tự lên khi chưa có người lớn; hãy đợi họ.',
        unsafeChoices: [
          { text: 'Tự lên thuyền một mình vì không muốn chậm.', feedback: 'Gấu không đi một mình; hãy đợi người lớn đến.' },
          { text: 'Ngồi trên bè ngoài bến một mình.', feedback: 'Gấu không tự tách khỏi người lớn; hãy ở bên họ.' },
        ],
      },
      {
        hazard: 'thuyền đã rời bến, Gấu đứng dậy đi lại',
        prompt: 'Khi thuyền đang chạy, Gấu muốn đứng dậy tìm chỗ ngồi khác. Gấu làm gì?',
        safeText: 'Ở yên nơi ngồi, không đứng dậy khi thuyền đang di chuyển và nghe người vận hành.',
        safeFeedback: 'Đúng rồi! Gấu ngồi yên và làm theo hướng dẫn của người vận hành.',
        unsafeChoices: [
          { text: 'Đứng lên vì muốn nhìn cảnh đẹp hơn.', feedback: 'Gấu không đứng lên khi thuyền chạy; hãy ngồi yên.' },
          { text: 'Chạy quanh thuyền để thỏa thích.', feedback: 'Gấu không chạy trên thuyền; hãy ngồi đúng chỗ.' },
        ],
      },
      {
        hazard: 'bạn muốn đứng dậy và chơi đùa trên thuyền',
        prompt: 'Bạn trên thuyền muốn đứng dậy và chơi đùa khi thuyền vẫn đang chạy. Gấu làm gì?',
        safeText: 'Nhắc bạn ngồi yên, ở cùng người lớn và làm theo hướng dẫn của người vận hành.',
        safeFeedback: 'Giỏi! Gấu nhắc bạn và giữ yên cho đến khi thuyền dừng.',
        unsafeChoices: [
          { text: 'Cùng đứng dậy vì thấy vui.', feedback: 'Gấu không làm theo; hãy nhắc bạn ngồi yên và nghe người lớn.' },
          { text: 'Kêu bạn đứng lên cùng mình.', feedback: 'Gấu không mời; hãy nhớ an toàn và ngồi yên.' },
        ],
      },
    ],
  },
};
