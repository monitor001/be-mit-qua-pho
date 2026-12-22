/**
 * Bé Gấu ATGT — Grade 5 supplemental situations (4 additions per lesson)
 *
 * Xuất GRADE_5_SITUATIONS dùng bởi parent curriculum để mở rộng 4 tình huống
 * bổ sung cho mỗi bài lớp 5. Mỗi bài giữ nguyên 1 tình huống base trong
 * curriculum.mjs; file này chỉ cung cấp 4 tình huống mới, không trùng lặp.
 *
 * Hợp đồng dữ liệu (đóng băng, không đổi tên trường/exp):
 *   export const GRADE_5_SITUATIONS = {
 *     'g5-l1': { baseHazard: '...', additional: [ { hazard, prompt, safeText, safeFeedback, unsafeChoices: [ { text, feedback }, { text, feedback } ] }, ...4 ] },
 *     'g5-l2': { ... 4 additional },
 *     'g5-l3': { ... 4 additional },
 *     'g5-l4': { ... 4 additional },
 *     'g5-l5': { ... 4 additional },
 *   };
 *
 * Parent xây scene 3 lựa chọn, adultPresent=true, scene ID duy nhất, xoay vị trí
 * đáp án. Không mã hóa thứ tự chọn hay cờ an toàn/unsafe trong dữ liệu.
 */

export const GRADE_5_SITUATIONS = {
  // ─── Bài 1: Điều khiển xe đạp chuyển hướng an toàn ─────────────────────
  'g5-l1': {
    baseHazard: 'Rẽ đột ngột không quan sát',
    additional: [
      {
        hazard: 'Rẽ khi có xe đang tới',
        prompt: 'Gấu đang luyện xe đạp ở nơi người lớn cho phép. Đến đoạn đường có xe đang đi, Gấu muốn rẽ trái. Gấu làm gì trước khi rẽ?',
        safeText: 'Dừng cạnh lề, quan sát xe đang tới, chờ xe xa và nhờ người lớn xác nhận an toàn rồi ra hiệu tay và rẽ.',
        safeFeedback: 'Đúng rồi! Gấu không rẽ giữa dòng xe; chờ khoảng trống an toàn và làm theo hướng dẫn người lớn.',
        unsafeChoices: [
          { text: 'Rẽ ngay khi thấy có khoảng trống.', feedback: 'Gấu cần chờ xe xa đủ và nhờ người lớn xác nhận an toàn.' },
          { text: 'Qua ngang hai bánh xe đối diện.', feedback: 'Không qua ngang xe đang tới; đợi người lớn chỉ cách an toàn.' },
        ],
      },
      {
        hazard: 'Chọn lối rẽ không rõ ràng',
        prompt: 'Trong bài tập, người lớn cho Gấu chọn giữa hai lối: một lối có vạch kẻ đường rõ, một lối mờ và khó nhìn. Gấu chọn lối nào an toàn hơn?',
        safeText: 'Chọn lối có vạch rõ ràng, quan sát kỹ và làm theo hướng dẫn của người lớn.',
        safeFeedback: 'Hay lắm! Gấu chọn lối rõ ràng, dễ nhìn và làm theo hướng dẫn người lớn.',
        unsafeChoices: [
          { text: 'Đi vào lối có vạch mờ, khó nhận.', feedback: 'Lối mờ dễ gây nhầm lẫn; chọn lối có vạch rõ ràng.' },
          { text: 'Theo bạn đi trước khi người lớn chỉ.', feedback: 'Gấu đi cùng người lớn và làm theo hướng dẫn, không đi trước.' },
        ],
      },
      {
        hazard: 'Quên mất bước báo hiệu',
        prompt: 'Gấu vừa học xong bài tập rẽ xe. Để làm đúng, Gấu cần nhớ những bước nào theo thứ tự?',
        safeText: 'Giảm tốc — quan sát — ra hiệu tay — rẽ khi an toàn. Thực hiện đúng thứ tự và làm chậm rãi.',
        safeFeedback: 'Giỏi lắm! Gấu nhớ đủ bước và làm đúng thứ tự theo hướng dẫn người lớn.',
        unsafeChoices: [
          { text: 'Chỉ nhớ bước cuối cùng là rẽ.', feedback: 'Cần đủ bước: giảm tốc, quan sát, báo hiệu rồi mới rẽ.' },
          { text: 'Rẽ theo bạn mà không báo hiệu.', feedback: 'Gấu cần ra hiệu và làm theo hướng dẫn, không rẽ theo bạn.' },
        ],
      },
      {
        hazard: 'Mất tập trung khi rẽ',
        prompt: 'Gấu đang luyện rẽ và vừa bắt đầu nói chuyện với bạn bên cạnh. Gấu nên làm gì?',
        safeText: 'Dừng lại cùng người lớn, tập trung thực hiện bài tập trước — trò chuyện khi đã hoàn thành và được người lớn cho phép.',
        safeFeedback: 'Tốt! Gấu tập trung thực hiện trước, trò chuyện sau khi người lớn cho phép.',
        unsafeChoices: [
          { text: 'Vừa rẽ vừa nói chuyện với bạn.', feedback: 'Gấu tập trung bài tập trước; trò chuyện sau khi hoàn thành.' },
          { text: 'Rẽ theo bạn mà không nhìn quanh.', feedback: 'Không rẽ theo bạn; quan sát và làm theo hướng dẫn người lớn.' },
        ],
      },
    ],
  },

  // ─── Bài 2: Phòng tránh tai nạn giao thông nơi tầm nhìn bị che khuất ────
  'g5-l2': {
    baseHazard: 'Bước ra từ sau xe đỗ',
    additional: [
      {
        hazard: 'Vượt qua sau xe tải đỗ',
        prompt: 'Xe tải đỗ che khuất góc đường. Gấu muốn sang đường cùng người lớn. Gấu làm gì?',
        safeText: 'Dừng xa xe, không bước ra từ sau xe; nhờ người lớn chọn vị trí dừng an toàn để quan sát rõ hơn.',
        safeFeedback: 'Chính xác! Gấu đứng chờ ở chỗ an toàn và nhờ người lớn giúp.',
        unsafeChoices: [
          { text: 'Đứng ngay sau xe và nhảy ra.', feedback: 'Không đứng sau xe đỗ; tìm chỗ an toàn và nhờ người lớn.' },
          { text: 'Qua từ cạnh sau xe khi thấy có chỗ.', feedback: 'Không qua từ sau xe đỗ; đợi người lớn chọn cách an toàn.' },
        ],
      },
      {
        hazard: 'Che khuất từ cây xanh',
        prompt: 'Ngõ nhỏ có cây xanh che khuất tầm nhìn khi sang đường. Gấu bước đến đó với người lớn. Gấu làm gì?',
        safeText: 'Đứng cạnh người lớn ở chỗ có thể nhìn rõ cả hai phía, chờ người lớn chỉ cách an toàn.',
        safeFeedback: 'Hay lắm! Gấu đứng cạnh người lớn và quan sát theo hướng dẫn.',
        unsafeChoices: [
          { text: 'Đứng ngay góc khuất, che khuất.', feedback: 'Không đứng ngay góc khuất; tìm chỗ nhìn rõ hai phía.' },
          { text: 'Theo bạn đi trước khi người lớn nhắc.', feedback: 'Gấu đi cùng người lớn và làm theo hướng dẫn.' },
        ],
      },
      {
        hazard: 'Che khuất từ rào chắn công trình',
        prompt: 'Gấu đi cùng người lớn qua phố nhỏ, có một công trình nhỏ che khuất lối qua đường. Gấu làm gì?',
        safeText: 'Dừng trước công trình, người lớn nhẹ nhàng chỉ lối an toàn và Gấu làm theo hướng dẫn.',
        safeFeedback: 'Tốt! Gấu không vượt qua khuất tầm nhìn; nhờ người lớn giúp chọn lối.',
        unsafeChoices: [
          { text: 'Vượt qua từ phía che khuất.', feedback: 'Không đi khi tầm nhìn bị che; nhờ người lớn chọn lối khác.' },
          { text: 'Đứng sau công trình để ngắm.', feedback: 'Gấu đứng trước công trình, vừa mắt và làm theo người lớn.' },
        ],
      },
      {
        hazard: 'Xe đang lùi đỗ che khuất',
        prompt: 'Xe tải đang lùi ra khỏi bãi đỗ, che khuất góc nhìn của Gấu. Gấu ở cùng mẹ. Gấu làm gì?',
        safeText: 'Dừng lại chỗ an toàn, không tiến lại cạnh xe lùi; nhờ mẹ tránh khu vực đó và dẫn đi nơi khác.',
        safeFeedback: 'Đúng rồi! Gấu không đứng cạnh xe lùi; mẹ sẽ dẫn đi nơi an toàn.',
        unsafeChoices: [
          { text: 'Theo xe lùi để xem kỹ hơn.', feedback: 'Không theo xe lùi; giữ khoảng cách an toàn với người lớn.' },
          { text: 'Đứng ngay sau xe khi nó đang lùi.', feedback: 'Gấu không đứng sau xe đang lùi; người lớn sẽ dẫn đi nơi khác.' },
        ],
      },
    ],
  },

  // ─── Bài 3: Tham gia giao thông đường hàng không an toàn ────────────────
  'g5-l3': {
    baseHazard: 'Tự tách khỏi người lớn ở sân bay',
    additional: [
      {
        hazard: 'Xem máy bay gần cửa khởi hành',
        prompt: 'Gấu đang ở sân bay cùng bố mẹ. Gấu muốn tự đi lại gần cửa khởi hành để xem máy bay cất cánh. Gấu làm gì?',
        safeText: 'Ở cạnh người lớn, hỏi xem có được đi gần hơn không và chỉ đi nơi được phép cùng người lớn.',
        safeFeedback: 'Hay lắm! Gấu ở cạnh người lớn và hỏi trước khi đi gần hơn.',
        unsafeChoices: [
          { text: 'Tự đi vào khu vực cửa khởi hành.', feedback: 'Gấu không tự đi vào khu vực hạn chế; phải hỏi người lớn trước.' },
          { text: 'Tự chạy qua cửa kiểm soát khi chưa hỏi bố mẹ.', feedback: 'Gấu không tự chạy qua cửa kiểm soát; luôn đi cùng và hỏi ý kiến người lớn.' },
        ],
      },
      {
        hazard: 'Đứng dậy khi máy bay cất/hạ cánh',
        prompt: 'Máy bay đang cất cánh, Gấu muốn đứng dậy đi lại trong máy bay. Gấu làm gì?',
        safeText: 'Ngồi yên đúng chỗ, cài dây an toàn và làm theo hướng dẫn của tiếp viên.',
        safeFeedback: 'Đúng rồi! Gấu ngồi cố định và làm theo hướng dẫn của tiếp viên.',
        unsafeChoices: [
          { text: 'Đứng dậy đi lại trong lúc cất cánh.', feedback: 'Gấu ngồi yên và cài dây cho đến khi tiếp viên cho phép.' },
          { text: 'Gấu đứng lên để xem cửa kính.', feedback: 'Gấu ngồi đúng chỗ và nghe hướng dẫn của tiếp viên.' },
        ],
      },
      {
        hazard: 'Rời chỗ khi có âm thanh bất thường',
        prompt: 'Gấu nghe thấy một âm thanh gì đó trong máy bay. Gấu lo ngại và muốn đi tìm bố/mẹ ngay. Gấu làm gì?',
        safeText: 'Ở yên chỗ, nhấc tay gọi bố/mẹ hoặc tiếp viên gần nhất; làm theo hướng dẫn của nhân viên.',
        safeFeedback: 'Tốt! Gấu ở yên và báo người lớn/giúp đỡ đúng cách.',
        unsafeChoices: [
          { text: 'Tự đi tìm người lớn khi máy bay đang di chuyển.', feedback: 'Gấu ở yên chỗ và nhờ nhân viên/người lớn gần nhất giúp.' },
          { text: 'Gấu quay lại hàng ghế cạnh.', feedback: 'Gấu ở yên và nhấc tay gọi người lớn hoặc tiếp viên gần nhất.' },
        ],
      },
      {
        hazard: 'Ra ngoài khi đáp xuống',
        prompt: 'Máy bay vừa hạ cánh, Gấu muốn đi ra phía cửa sổ để xem đường băng. Gấu làm gì?',
        safeText: 'Ngồi yên, cài dây an toàn và xem theo hướng dẫn của tiếp viên; không đứng dậy hay ra ngoài khi chưa được cho phép.',
        safeFeedback: 'Hay lắm! Gấu ngồi yên và làm theo hướng dẫn của tiếp viên.',
        unsafeChoices: [
          { text: 'Tự mở cửa và ra ngoài nhìn.', feedback: 'Gấu không mở cửa hay ra ngoài; làm theo hướng dẫn của tiếp viên.' },
          { text: 'Gấu đứng dậy ngay khi máy bay hạ cánh.', feedback: 'Gấu ngồi yên cho đến khi máy bay dừng và tiếp viên cho phép.' },
        ],
      },
    ],
  },

  // ─── Bài 4: Ứng xử khi gặp sự cố giao thông ────────────────────────────
  'g5-l4': {
    baseHazard: 'Tiến gần hiện trường sự cố',
    additional: [
      {
        hazard: 'Xem va chạm từ xa',
        prompt: 'Gấu đang đi cùng cô giáo và thấy một va chạm xe từ xa. Gấu làm gì?',
        safeText: 'Ở cùng cô tại chỗ an toàn, báo cô và để người lớn gọi trợ giúp.',
        safeFeedback: 'Tốt lắm! Gấu không vào khu vực nguy hiểm; cô sẽ xử lý tiếp.',
        unsafeChoices: [
          { text: 'Vào giữa đường để nhìn lại gần hơn.', feedback: 'Gấu giữ khoảng cách an toàn và ở cùng cô giáo.' },
          { text: 'Quay lại lớp mà không báo cô.', feedback: 'Gấu báo cô trước khi làm gì khác.' },
        ],
      },
      {
        hazard: 'Tự vào hiện trường tai nạn',
        prompt: 'Gấu thấy tai nạn giao thông gần cổng trường. Gấu muốn chạy ra xem. Gấu làm gì?',
        safeText: 'Ở lại chỗ an toàn, nhờ cô giáo hoặc người phụ trách hướng dẫn và không tự vào hiện trường.',
        safeFeedback: 'Đúng rồi! Gấu không vào khu vực nguy hiểm; nhờ người lớn hỗ trợ.',
        unsafeChoices: [
          { text: 'Vào ngay giữa hiện trường tai nạn.', feedback: 'Gấu không vào hiện trường; giữ khoảng cách và nhờ người lớn.' },
          { text: 'Tự gọi xe cứu hộ một mình.', feedback: 'Gấu ở lại và nhờ người lớn gọi hỗ trợ.' },
        ],
      },
      {
        hazard: 'Quay/chụp hình sự cố',
        prompt: 'Gấu xem tai nạn giao thông từ xa. Bạn yêu cầu Gấu quay video và đăng lên mạng. Gấu làm gì?',
        safeText: 'Không quay hay chia sẻ hình ảnh người gặp nạn; báo người lớn và tôn trọng người khác.',
        safeFeedback: 'Hay lắm! Gấu không quay hay chia sẻ; nhờ người lớn giúp đúng cách.',
        unsafeChoices: [
          { text: 'Quay video và đăng lên mạng ngay.', feedback: 'Gấu không quay/chia sẻ; báo người lớn để tôn trọng nạn nhân.' },
          { text: 'Xem rồi quay lại lớp không nói gì.', feedback: 'Gấu báo người lớn trước khi rời khỏi hiện trường.' },
        ],
      },
      {
        hazard: 'Cảnh báo sự cố đường sắt',
        prompt: 'Gấu đang chờ xe buýt cùng người lớn, nghe thấy tiếng chuông báo của đường sắt. Gấu làm gì?',
        safeText: 'Ở yên, lắng nghe hướng dẫn của người lớn và nhân viên; không tự ý qua đường ray.',
        safeFeedback: 'Tốt! Gấu lắng nghe và làm theo hướng dẫn của người lớn/nhân viên.',
        unsafeChoices: [
          { text: 'Qua đường ray khi nghe tiếng báo.', feedback: 'Gấu chờ hướng dẫn của người lớn/nhân viên; không tự qua.' },
          { text: 'Đứng cạnh đường ray để nghe.', feedback: 'Gấu tránh xa đường ray và làm theo hướng dẫn.' },
        ],
      },
    ],
  },

  // ─── Bài 5: Em làm tuyên truyền viên an toàn giao thông ─────────────────
  'g5-l5': {
    baseHazard: 'Tự điều tiết giao thông',
    additional: [
      {
        hazard: 'Tự đứng giữa đường nhắc xe',
        prompt: 'Lớp Gấu làm dự án ATGT. Một bạn muốn đứng giữa đường để nhắc mọi người dừng. Gấu nói gì với bạn?',
        safeText: 'Không tự đứng giữa đường; hãy chia sẻ thông điệp an toàn với giáo viên và người lớn.',
        safeFeedback: 'Đúng rồi! Gấu không tự điều tiết giao thông; chia sẻ với giáo viên để tìm cách an toàn.',
        unsafeChoices: [
          { text: 'Đồng ý đứng giữa đường.', feedback: 'Gấu không đứng giữa đường; nhờ người lớn giúp.' },
          { text: 'Tự ý ra hiệu đèn dùng tay.', feedback: 'Không tự ra hiệu; làm theo giáo viên hoặc người lớn hỗ trợ.' },
        ],
      },
      {
        hazard: 'Truyền thông không kiểm chứng',
        prompt: 'Gấu muốn viết thông điệp cho lớp. Có một thông tin trên mạng chưa rõ nguồn gốc. Gấu làm gì?',
        safeText: 'Kiểm tra thông tin với giáo viên/người lớn, dùng nguồn chính thống trước khi chia sẻ.',
        safeFeedback: 'Hay lắm! Gấu kiểm tra thông tin với người lớn trước khi dùng.',
        unsafeChoices: [
          { text: 'Dùng thông tin mạng chưa kiểm tra.', feedback: 'Gấu kiểm tra nguồn với giáo viên trước khi chia sẻ.' },
          { text: 'Viết thông điệp theo cảm tính.', feedback: 'Gấu hỏi giáo viên để xác nhận thông tin trước.' },
        ],
      },
      {
        hazard: 'Làm xấu hổ người khác',
        prompt: 'Gấu thấy một bạn quên ghi nhớ luật an toàn. Gấu muốn chụp ảnh bạn để nhắc nhở trước lớp. Gấu làm gì?',
        safeText: 'Không quay hay truyền hình ảnh người khác; nhắc nhẹ và tích cực cùng giáo viên.',
        safeFeedback: 'Tốt! Gấu nhắc nhở tử tế, không làm xấu hổ người khác.',
        unsafeChoices: [
          { text: 'Quay ảnh bạn và đăng lên mạng.', feedback: 'Gấu không quay/chia sẻ hình ảnh; nhắc nhở tích cực.' },
          { text: 'Công khai bạn trước lớp.', feedback: 'Gấu nhắc nhở tử tế và tìm giáo viên hỗ trợ.' },
        ],
      },
      {
        hazard: 'Tổ chức chiến dịch không xin phép',
        prompt: 'Gấu muốn tổ chức một chiến dịch ATGT nhỏ cho lớp nhưng chưa có sự cho phép của giáo viên. Gấu làm gì?',
        safeText: 'Gặp giáo viên đề xuất ý tưởng, làm theo kế hoạch có sự cho phép và hướng dẫn của giáo viên.',
        safeFeedback: 'Đúng rồi! Gấu đề xuất với giáo viên và làm theo kế hoạch được cho phép.',
        unsafeChoices: [
          { text: 'Tổ chức ngay không cần hỏi ai.', feedback: 'Gấu hỏi giáo viên trước khi tổ chức bất cứ hoạt động gì.' },
          { text: 'Tự ý làm theo ý thích của mình.', feedback: 'Gấu tìm giáo viên để được hướng dẫn và cho phép.' },
        ],
      },
    ],
  },
};
