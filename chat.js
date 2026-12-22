/* Trợ lý trả lời tự động của MienTay Lodge.
   - Trả lời theo nội dung soạn sẵn bên dưới (không dùng AI, không tốn phí, không gửi câu hỏi đi đâu).
   - Bảng giá, ưu đãi, giờ mở cửa lấy từ Google Sheets mà index.html đã tải về (localStorage 'mtl-data').
   - Sửa câu trả lời: tìm tên chủ đề (room, price, way...) trong A.vi, A.en...
   - Thêm từ khóa: sửa K. Dấu "=" đứng trước nghĩa là phải gõ đúng dấu mới khớp (chó khác cho). */
(() => {
  const PHONE = '0976 133 999', ZALO = '0849 666 799';
  const MAPS = 'https://maps.app.goo.gl/T84ZMemNxQgeZCGy8';
  const DEST = 'Khu Du lịch Sinh thái MIỀN TÂY Lodge, Đường Trần Thị Nhượng, Tân Dương, Đồng Tháp';
  const FB = 'https://www.facebook.com/profile.php?id=61554325952330';

  // ===== Chữ trên khung chat =====
  const UI = {
    vi: { sub: 'Trợ lý du lịch của bạn', hi: 'Xin chào! 👋\nMình là trợ lý của MienTay Lodge.\nBạn cần mình hỗ trợ gì hôm nay?', ph: 'Nhập câu hỏi của bạn...', send: 'Gửi', min: 'Thu nhỏ', close: 'Đóng và xóa trò chuyện', open: 'Mở trợ lý trò chuyện',
      menu: ['Xem phòng & giá', 'Đặt phòng', 'Hướng dẫn di chuyển', 'Tiện ích & dịch vụ', 'Thông tin khác'],
      more: { faq: 'Câu hỏi thường gặp', hours: 'Giờ mở cửa', cafe: 'Café & ẩm thực', map: 'Các khu tham quan', park: 'Bãi đậu xe', group: 'Đi đoàn, sự kiện', offer: 'Ưu đãi', story: 'Câu chuyện Lodge', contact: 'Liên hệ' },
      b: { call: 'Gọi điện', zalo: 'Nhắn Zalo', mess: 'Messenger', form: 'Điền phiếu đặt', photos: 'Xem ảnh', prices: 'Xem bảng giá', dir: 'Chỉ đường từ chỗ tôi', gdir: 'Xem đường đi', gmap: 'Mở Google Maps', plan: 'Xem sơ đồ', offers: 'Xem ưu đãi', read: 'Đọc câu chuyện', back: 'Xem các mục khác', fb: 'Xem Facebook', video: 'Xem video', rev: 'Đánh giá Facebook' },
      faq: 'Bạn muốn hỏi về nhóm nào?', pickq: 'Bạn chọn câu hỏi nhé:', groups: ['Đặt phòng', 'Tham quan', 'Đường đi', 'Giờ mở cửa & ăn uống', 'Thông tin khác'], until: 'đến' },
    en: { sub: 'Your travel assistant', hi: 'Hello! 👋\nI am the MienTay Lodge assistant.\nHow can I help you today?', ph: 'Type your question...', send: 'Send', min: 'Minimise', close: 'Close and clear chat', open: 'Open chat assistant',
      menu: ['Rooms & rates', 'Book a stay', 'Getting here', 'Facilities & services', 'Other information'],
      more: { faq: 'Common questions', hours: 'Opening hours', cafe: 'Café & food', map: 'Areas to visit', park: 'Parking', group: 'Groups & events', offer: 'Offers', story: 'Our story', contact: 'Contact' },
      b: { call: 'Call', zalo: 'Zalo', mess: 'Messenger', form: 'Fill in booking form', photos: 'See photos', prices: 'See price list', dir: 'Directions from me', gdir: 'See the route', gmap: 'Open Google Maps', plan: 'See site map', offers: 'See offers', read: 'Read our story', back: 'Other topics', fb: 'See Facebook', video: 'Watch videos', rev: 'Facebook reviews' },
      faq: 'Which topic is your question about?', pickq: 'Pick a question:', groups: ['Booking', 'Visiting', 'Directions', 'Hours & food', 'Other'], until: 'until' },
    zh: { sub: '您的旅行助手', hi: '您好！👋\n我是 MienTay Lodge 的助手。\n今天有什么可以帮您？', ph: '请输入您的问题...', send: '发送', min: '最小化', close: '关闭并清除对话', open: '打开聊天助手',
      menu: ['客房与价格', '预订住宿', '交通指南', '设施与服务', '其他信息'],
      more: { hours: '营业时间', cafe: '咖啡与餐饮', map: '游览区域', park: '停车场', group: '团体与活动', offer: '优惠', story: '我们的故事', contact: '联系方式' },
      b: { call: '电话', zalo: 'Zalo', mess: 'Messenger', form: '填写预订单', photos: '查看照片', prices: '查看价目表', dir: '从我的位置导航', gmap: '打开 Google 地图', plan: '查看导览图', offers: '查看优惠', read: '阅读故事', back: '其他主题', fb: '查看 Facebook' }, until: '截至' },
    ko: { sub: '여행 도우미', hi: '안녕하세요! 👋\nMienTay Lodge 도우미입니다.\n무엇을 도와드릴까요?', ph: '질문을 입력하세요...', send: '보내기', min: '최소화', close: '대화 닫고 지우기', open: '채팅 도우미 열기',
      menu: ['객실 및 요금', '숙박 예약', '오시는 길', '시설 및 서비스', '기타 정보'],
      more: { hours: '영업시간', cafe: '카페 & 음식', map: '관람 구역', park: '주차장', group: '단체 & 행사', offer: '할인 혜택', story: '우리 이야기', contact: '연락처' },
      b: { call: '전화', zalo: 'Zalo', mess: 'Messenger', form: '예약서 작성', photos: '사진 보기', prices: '요금표 보기', dir: '내 위치에서 길찾기', gmap: 'Google 지도 열기', plan: '안내도 보기', offers: '혜택 보기', read: '이야기 읽기', back: '다른 주제', fb: 'Facebook 보기' }, until: '까지' },
    ja: { sub: 'あなたの旅行アシスタント', hi: 'こんにちは！👋\nMienTay Lodge のアシスタントです。\nご用件をお聞かせください。', ph: '質問を入力してください...', send: '送信', min: '最小化', close: '閉じて会話を消去', open: 'チャットを開く',
      menu: ['客室と料金', '宿泊予約', 'アクセス', '施設とサービス', 'その他の情報'],
      more: { hours: '営業時間', cafe: 'カフェと食事', map: '見学エリア', park: '駐車場', group: '団体・イベント', offer: '特典', story: '私たちの物語', contact: 'お問い合わせ' },
      b: { call: '電話', zalo: 'Zalo', mess: 'Messenger', form: '予約フォームへ', photos: '写真を見る', prices: '料金表を見る', dir: '現在地からのルート', gmap: 'Google マップを開く', plan: '案内図を見る', offers: '特典を見る', read: '物語を読む', back: '他の項目', fb: 'Facebook を見る' }, until: 'まで' },
    fr: { sub: 'Votre assistante de voyage', hi: 'Bonjour ! 👋\nJe suis l’assistante de MienTay Lodge.\nComment puis-je vous aider ?', ph: 'Écrivez votre question...', send: 'Envoyer', min: 'Réduire', close: 'Fermer et effacer', open: 'Ouvrir l’assistante',
      menu: ['Chambres et tarifs', 'Réserver', 'Comment venir', 'Services sur place', 'Autres informations'],
      more: { hours: 'Horaires', cafe: 'Café et repas', map: 'Espaces à visiter', park: 'Parking', group: 'Groupes, événements', offer: 'Offres', story: 'Notre histoire', contact: 'Contact' },
      b: { call: 'Appeler', zalo: 'Zalo', mess: 'Messenger', form: 'Remplir le formulaire', photos: 'Voir les photos', prices: 'Voir les tarifs', dir: 'Itinéraire depuis ici', gmap: 'Ouvrir Google Maps', plan: 'Voir le plan', offers: 'Voir les offres', read: 'Lire l’histoire', back: 'Autres sujets', fb: 'Voir Facebook' }, until: 'jusqu’au' }
  };

  // ===== Câu trả lời. {H} = giờ mở cửa. Chỉ ghi điều đã có trên trang, không tự đặt ra giá. =====
  const A = {
    vi: {
      room: 'MienTay Lodge có khu homestay: những căn nhà gạch mái lá mộc mạc giữa vườn hoa, yên bình và gần gũi.',
      noprice: 'Bảng giá đang được cập nhật trên trang. Bạn gọi hoặc nhắn Zalo để được báo giá chính xác nhé.',
      price: 'Đây là bảng giá hiện có:',
      book: 'Cách đặt phòng trên trang:\n1. Bấm nút "Điền phiếu đặt" bên dưới, dịch vụ Lưu trú, nghỉ dưỡng đã được chọn sẵn.\n2. Chọn số khách, ngày đến, ngày về và giờ dự kiến.\n3. Ghi tên và số điện thoại. Có yêu cầu riêng thì ghi ở phần Ghi chú.\n4. Bấm "Đặt phòng qua Zalo". Trang báo đặt hẹn thành công là Lodge đã nhận được phiếu.\n5. Lodge gọi lại để xác nhận phòng trống và giá.\n\nTrên điện thoại, nếu bảng chia sẻ hiện ra, bạn có thể chọn Zalo để gửi thêm ảnh phiếu hoặc đóng lại.',
      way: 'Lodge nằm trên đường Trần Thị Nhượng, Tân Dương, Đồng Tháp, thuộc khu làng hoa Sa Đéc. Có 2 cổng vào, đều từ đường Trần Thị Nhượng. Bấm chỉ đường để Google Maps tính quãng đường và thời gian đi.',
      svc: 'Tại Lodge có:\n• Khu café và nhà hàng ẩm thực\n• Khu homestay giữa vườn hoa\n• Vườn hoa check-in, vườn nho, rừng nhiệt đới\n• Khu trải nghiệm trồng hoa kiểng\n• Quầy lưu niệm, bãi xe ô tô và xe 2 bánh, khu WC',
      other: 'Bạn muốn biết thêm về mục nào?',
      hours: 'Giờ mở cửa: {H}.',
      cafe: 'Lodge có khu café giữa vườn xanh và khu nhà hàng ẩm thực. Thực đơn đang được cập nhật trên trang, bạn gọi hoặc nhắn Zalo để hỏi món và đặt bàn nhé.',
      map: 'Lodge có 25 khu trên sơ đồ. Nổi bật là vườn hoa bốn mùa, vườn hoa ôn đới, vườn hoa bát quái, cầu hoa, vườn nho, vườn sa mạc xương rồng, vương quốc tổ chim, đồi hoa mộng mơ và rừng nhiệt đới. Tha hồ chụp ảnh nhé!',
      park: 'Có bãi xe ô tô và bãi xe 2 bánh, ngay cạnh Cổng 1 trên đường Trần Thị Nhượng.',
      group: 'Lodge có nhận khách đoàn và sự kiện. Bạn chọn "Đi đoàn, sự kiện" trong phiếu đặt, hoặc gọi trước để Lodge sắp xếp theo số khách.',
      offer: 'Ưu đãi đang áp dụng:',
      nooffer: 'Hiện trang chưa đăng ưu đãi nào. Bạn theo dõi fanpage để nhận tin mới nhất nhé.',
      story: 'Lodge do anh Đoàn Hữu Nhiều gầy dựng. Rời ngành công an, anh bắt đầu hành trình trồng thêm sắc màu cho Sa Đéc, và Miền Tây Lodge ra đời từ tình yêu hoa và đất ấy.',
      contact: 'Điện thoại: ' + PHONE + '\nZalo: ' + ZALO + ' (A Nhiều)\nEmail: mientaylodge@gmail.com',
      nodata: 'Thông tin này mình chưa có. Bạn gọi hoặc nhắn Zalo hỏi trực tiếp Lodge để có câu trả lời chính xác nhé.',
      none: 'Mình chưa hiểu câu hỏi này. Bạn thử hỏi ngắn hơn, chọn một mục bên dưới, hoặc liên hệ Lodge nhé.',
      hello: 'Chào bạn! Bạn muốn hỏi về mục nào?',
      thanks: 'Cảm ơn bạn! Hẹn gặp bạn tại MienTay Lodge 🌸'
    },
    en: {
      room: 'MienTay Lodge has a homestay area: rustic brick cottages with thatched roofs in a flower garden, peaceful and homely.',
      noprice: 'The price list is still being updated on this site. Please call or message us on Zalo for exact rates.',
      price: 'Here is the current price list:',
      book: 'How to book a stay:\n1. Tap "Fill in booking form" below. Overnight stay is already selected.\n2. Choose the number of guests, arrival and departure dates, and arrival time.\n3. Enter your name and phone number. Add any request in the note.\n4. Tap "Book via Zalo". When the page says your booking was successful, the Lodge has received your form.\n5. The Lodge calls you back to confirm availability and price.\n\nOn a phone, if a share sheet opens, you can pick Zalo to also send the form as an image, or just close it.',
      way: 'We are on Tran Thi Nhuong Street, Tan Duong, Dong Thap, in the Sa Dec flower village area. There are 2 gates, both reached from Tran Thi Nhuong Street. Tap directions and Google Maps will work out distance and travel time.',
      svc: 'At the Lodge you will find:\n• Café and restaurant\n• Homestay area in a flower garden\n• Flower gardens for photos, a vineyard and a tropical forest\n• Flower-growing experience area\n• Souvenir counter, car and motorbike parking, toilets',
      other: 'What would you like to know more about?',
      hours: 'Opening hours: {H}.',
      cafe: 'There is a garden café and a restaurant. The menu is still being updated on this site, so please call or message us on Zalo to ask about dishes or reserve a table.',
      map: 'The site map shows 25 areas. Highlights are the four-season garden, temperate garden, bagua garden, flower bridge, vineyard, cactus desert garden, bird nest kingdom, dreamy flower hill and tropical forest. Plenty of photo spots!',
      park: 'Yes, there is a car park and a motorbike park, right next to Gate 1 on Tran Thi Nhuong Street.',
      group: 'We welcome groups and events. Choose "Group tour, event" in the booking form, or call ahead so we can prepare for your group size.',
      offer: 'Current offers:',
      nooffer: 'No offers are posted right now. Follow our fanpage for the latest news.',
      story: 'The Lodge was founded by Mr. Doan Huu Nhieu. After leaving the police force he set out to plant more colour for Sa Dec, and MienTay Lodge grew from that love of flowers and the land.',
      contact: 'Phone: ' + PHONE + '\nZalo: ' + ZALO + ' (Mr. Nhieu)\nEmail: mientaylodge@gmail.com',
      nodata: 'I do not have that information. Please call or message the Lodge on Zalo for an exact answer.',
      none: 'Sorry, I did not understand that. Try a shorter question, pick a topic below, or contact the Lodge.',
      hello: 'Hello! What would you like to know about?',
      thanks: 'Thank you! See you at MienTay Lodge 🌸'
    },
    zh: {
      room: 'MienTay Lodge 设有民宿区：花园中的茅草屋顶砖房，质朴宁静，温馨亲切。',
      noprice: '价目表仍在更新中。请致电或通过 Zalo 联系我们获取准确价格。',
      price: '当前价目表：',
      book: '预订住宿步骤：\n1. 点击下方“填写预订单”，服务已自动选为“住宿”。\n2. 选择人数、到达日期、离开日期和预计时间。\n3. 填写姓名和电话，如有特别要求请写在备注中。\n4. 点击“通过 Zalo 预订”。页面显示预约成功，即表示我们已收到。\n5. 我们会致电确认空房和价格。\n\n手机上如弹出分享窗口，可选择 Zalo 再发送预订单图片，也可直接关闭。',
      way: '我们位于同塔省 Tân Dương，Trần Thị Nhượng 路，属于沙沥花村地区。共有 2 个入口，均从 Trần Thị Nhượng 路进入。点击导航，Google 地图会计算距离和时间。',
      svc: '园区设有：\n• 咖啡区和餐厅\n• 花园民宿区\n• 花园打卡点、葡萄园、热带雨林\n• 花卉种植体验区\n• 纪念品柜台、汽车和摩托车停车场、洗手间',
      other: '您想了解哪方面？',
      hours: '营业时间：{H}。',
      cafe: '园内有花园咖啡区和餐厅。菜单仍在更新中，请致电或通过 Zalo 咨询菜品和订位。',
      map: '导览图上共有 25 个区域，亮点包括四季花园、温带花园、八卦花园、花桥、葡萄园、仙人掌沙漠园、鸟巢王国、梦幻花丘和热带雨林，非常适合拍照！',
      park: '有汽车停车场和摩托车停车场，就在 Trần Thị Nhượng 路 1 号门旁。',
      group: '我们接待团体和活动。请在预订单中选择团体/活动，或提前致电，以便按人数安排。',
      offer: '当前优惠：',
      nooffer: '目前网站没有发布优惠。请关注我们的 Facebook 主页获取最新消息。',
      story: '园区由 Đoàn Hữu Nhiều 先生创办。他离开警察岗位后，开始为沙沥增添更多色彩，MienTay Lodge 便诞生于这份对花与土地的热爱。',
      contact: '电话：' + PHONE + '\nZalo：' + ZALO + '（Nhiều 先生）\n邮箱：mientaylodge@gmail.com',
      nodata: '我暂时没有这方面的信息。请致电或通过 Zalo 直接咨询，以获得准确答复。',
      none: '抱歉，我没有理解您的问题。请换个简短的问法，选择下方主题，或直接联系我们。',
      hello: '您好！您想了解哪方面？',
      thanks: '谢谢！期待在 MienTay Lodge 与您相见 🌸'
    },
    ko: {
      room: 'MienTay Lodge에는 홈스테이 구역이 있습니다. 꽃정원 속 초가지붕 벽돌집으로, 소박하고 평화로운 공간입니다.',
      noprice: '요금표는 아직 업데이트 중입니다. 정확한 요금은 전화나 Zalo로 문의해 주세요.',
      price: '현재 요금표입니다:',
      book: '숙박 예약 방법:\n1. 아래 \'예약서 작성\'을 누르세요. 서비스는 \'숙박\'으로 선택되어 있습니다.\n2. 인원, 도착일, 출발일, 예상 시간을 선택하세요.\n3. 이름과 전화번호를 입력하고, 요청 사항은 메모에 적어 주세요.\n4. \'Zalo로 예약하기\'를 누르세요. 예약 완료 메시지가 나오면 접수된 것입니다.\n5. 빈 객실과 요금 확인을 위해 전화드립니다.\n\n휴대폰에서 공유 창이 열리면 Zalo를 선택해 예약서 이미지를 추가로 보내거나 닫으셔도 됩니다.',
      way: '동탑성 Tân Dương, Trần Thị Nhượng 거리, 사덱 꽃마을 지역에 있습니다. 입구는 2곳이며 모두 Trần Thị Nhượng 거리에서 들어옵니다. 길찾기를 누르면 Google 지도가 거리와 시간을 계산해 줍니다.',
      svc: '시설 안내:\n• 카페와 레스토랑\n• 꽃정원 속 홈스테이\n• 포토존 꽃정원, 포도원, 열대숲\n• 꽃 심기 체험 구역\n• 기념품 코너, 자동차·오토바이 주차장, 화장실',
      other: '어떤 내용이 궁금하신가요?',
      hours: '영업시간: {H}.',
      cafe: '정원 카페와 레스토랑이 있습니다. 메뉴는 업데이트 중이니 메뉴 문의나 자리 예약은 전화나 Zalo로 연락해 주세요.',
      map: '안내도에는 25개 구역이 있습니다. 사계절 꽃정원, 온대 꽃정원, 팔괘 꽃정원, 꽃다리, 포도원, 선인장 사막 정원, 새 둥지 왕국, 꿈의 꽃언덕, 열대숲이 대표적이며 사진 찍기 좋습니다!',
      park: '네, Trần Thị Nhượng 거리 1번 게이트 바로 옆에 자동차 주차장과 오토바이 주차장이 있습니다.',
      group: '단체와 행사도 환영합니다. 예약서에서 단체/행사를 선택하시거나, 인원에 맞게 준비할 수 있도록 미리 전화해 주세요.',
      offer: '현재 혜택:',
      nooffer: '현재 등록된 혜택이 없습니다. 최신 소식은 Facebook 페이지에서 확인해 주세요.',
      story: 'Đoàn Hữu Nhiều 씨가 설립했습니다. 경찰을 떠난 뒤 사덱에 더 많은 색을 심는 여정을 시작했고, 꽃과 땅에 대한 사랑에서 MienTay Lodge가 태어났습니다.',
      contact: '전화: ' + PHONE + '\nZalo: ' + ZALO + ' (니에우 씨)\n이메일: mientaylodge@gmail.com',
      nodata: '해당 정보는 제가 가지고 있지 않습니다. 정확한 답변은 전화나 Zalo로 직접 문의해 주세요.',
      none: '죄송합니다, 질문을 이해하지 못했습니다. 더 짧게 입력하시거나 아래 주제를 선택하시거나 직접 연락해 주세요.',
      hello: '안녕하세요! 무엇이 궁금하신가요?',
      thanks: '감사합니다! MienTay Lodge에서 뵙겠습니다 🌸'
    },
    ja: {
      room: 'MienTay Lodge にはホームステイエリアがあります。花園の中に建つ草ぶき屋根のレンガの家で、素朴で穏やかな空間です。',
      noprice: '料金表は現在更新中です。正確な料金はお電話または Zalo でお問い合わせください。',
      price: '現在の料金表です：',
      book: '宿泊予約の手順：\n1. 下の「予約フォームへ」を押します。サービスは「宿泊」が選択済みです。\n2. 人数、到着日、出発日、到着予定時刻を選びます。\n3. お名前と電話番号を入力し、ご要望は備考にご記入ください。\n4. 「Zaloで予約する」を押します。予約完了の表示が出れば受付済みです。\n5. 空室と料金の確認のお電話を差し上げます。\n\nスマートフォンで共有画面が開いたら、Zalo を選んで予約票の画像も送るか、そのまま閉じてください。',
      way: 'ドンタップ省 Tân Dương の Trần Thị Nhượng 通り、サデック花村エリアにあります。入口は 2 か所あり、どちらも Trần Thị Nhượng 通りから入れます。ルートを押すと Google マップが距離と時間を計算します。',
      svc: '施設のご案内：\n• カフェとレストラン\n• 花園の中のホームステイ\n• フォトスポットの花園、ぶどう園、熱帯林\n• 花の栽培体験エリア\n• お土産コーナー、自動車・バイク駐車場、お手洗い',
      other: '何についてお知りになりたいですか？',
      hours: '営業時間：{H}。',
      cafe: '庭園カフェとレストランがあります。メニューは更新中ですので、お料理のご質問や席のご予約はお電話か Zalo でお願いします。',
      map: '案内図には 25 のエリアがあります。四季の花園、温帯の花園、八卦の花園、花の橋、ぶどう園、サボテン砂漠園、鳥の巣王国、夢の花の丘、熱帯林が見どころで、写真撮影にぴったりです！',
      park: 'はい、Trần Thị Nhượng 通りのゲート 1 のすぐ横に、自動車用とバイク用の駐車場があります。',
      group: '団体やイベントも歓迎です。予約フォームで団体・イベントを選ぶか、人数に合わせて準備できるよう事前にお電話ください。',
      offer: '現在の特典：',
      nooffer: '現在掲載中の特典はありません。最新情報は Facebook ページをご覧ください。',
      story: '創設者は Đoàn Hữu Nhiều さんです。警察を離れた後、サデックにさらなる彩りを植える旅を始め、花と大地への愛から MienTay Lodge が生まれました。',
      contact: '電話：' + PHONE + '\nZalo：' + ZALO + '（ニエウさん）\nメール：mientaylodge@gmail.com',
      nodata: 'その情報は持ち合わせておりません。正確な回答は、お電話か Zalo で直接お問い合わせください。',
      none: '申し訳ありません、ご質問を理解できませんでした。短い言葉で入力するか、下の項目を選ぶか、直接お問い合わせください。',
      hello: 'こんにちは！何についてお知りになりたいですか？',
      thanks: 'ありがとうございます！MienTay Lodge でお待ちしております 🌸'
    },
    fr: {
      room: 'MienTay Lodge dispose d’un espace homestay : des maisonnettes en brique au toit de chaume, au milieu d’un jardin fleuri, simples et paisibles.',
      noprice: 'Les tarifs sont en cours de mise à jour sur ce site. Appelez-nous ou écrivez-nous sur Zalo pour un prix exact.',
      price: 'Voici les tarifs actuels :',
      book: 'Pour réserver un séjour :\n1. Touchez « Remplir le formulaire » ci-dessous. Le service « Nuitée » est déjà choisi.\n2. Choisissez le nombre de personnes, les dates d’arrivée et de départ, et l’heure prévue.\n3. Indiquez votre nom et votre téléphone. Ajoutez vos demandes dans la note.\n4. Touchez « Réserver via Zalo ». Dès que la page confirme l’enregistrement, le Lodge a reçu votre demande.\n5. Le Lodge vous rappelle pour confirmer la disponibilité et le prix.\n\nSur téléphone, si le menu de partage s’ouvre, choisissez Zalo pour envoyer aussi l’image du formulaire, ou fermez-le.',
      way: 'Nous sommes rue Trần Thị Nhượng, Tân Dương, Đồng Tháp, dans le secteur du village des fleurs de Sa Đéc. Il y a 2 entrées, toutes deux depuis la rue Trần Thị Nhượng. Touchez « Itinéraire » et Google Maps calculera la distance et la durée.',
      svc: 'Sur place :\n• Café et restaurant\n• Homestay au milieu des fleurs\n• Jardins fleuris pour vos photos, vigne et forêt tropicale\n• Atelier de culture des fleurs\n• Souvenirs, parking voitures et motos, toilettes',
      other: 'Que souhaitez-vous savoir ?',
      hours: 'Horaires : {H}.',
      cafe: 'Il y a un café dans le jardin et un restaurant. La carte est en cours de mise à jour : appelez-nous ou écrivez-nous sur Zalo pour les plats ou réserver une table.',
      map: 'Le plan compte 25 espaces. À ne pas manquer : le jardin des quatre saisons, le jardin tempéré, le jardin bagua, le pont fleuri, la vigne, le jardin de cactus, le royaume des nids, la colline fleurie et la forêt tropicale. Parfait pour les photos !',
      park: 'Oui, il y a un parking voitures et un parking motos, juste à côté de l’entrée 1, rue Trần Thị Nhượng.',
      group: 'Nous accueillons les groupes et les événements. Choisissez l’option groupe dans le formulaire, ou appelez à l’avance pour que nous préparions votre venue.',
      offer: 'Offres en cours :',
      nooffer: 'Aucune offre n’est publiée pour le moment. Suivez notre page Facebook pour les nouveautés.',
      story: 'Le Lodge a été fondé par M. Đoàn Hữu Nhiều. Après avoir quitté la police, il a entrepris de planter plus de couleurs à Sa Đéc : MienTay Lodge est né de cet amour des fleurs et de la terre.',
      contact: 'Téléphone : ' + PHONE + '\nZalo : ' + ZALO + ' (M. Nhiều)\nE-mail : mientaylodge@gmail.com',
      nodata: 'Je n’ai pas cette information. Appelez le Lodge ou écrivez sur Zalo pour une réponse exacte.',
      none: 'Désolée, je n’ai pas compris. Essayez une question plus courte, choisissez un sujet ci-dessous ou contactez le Lodge.',
      hello: 'Bonjour ! Que souhaitez-vous savoir ?',
      thanks: 'Merci ! À bientôt à MienTay Lodge 🌸'
    }
  };

  // ===== Từ khóa nhận câu hỏi (chung cho mọi ngôn ngữ) =====
  const K = {
    room: 'phòng|phòng nghỉ|giá phòng|xem phòng|loại phòng|homestay|lưu trú|nghỉ đêm|qua đêm|ngủ lại|ở lại|nghỉ dưỡng|khách sạn|nhà nghỉ|room|rooms|room rate|room rates|stay|overnight|accommodation|cottage|hotel|chambre|chambres|nuit|hébergement|客房|房间|房價|房价|住宿|民宿|객실|방|숙박|숙소|部屋|客室|宿泊|泊ま',
    price: 'giá|giá cả|bảng giá|báo giá|bao nhiêu|bao nhiêu tiền|nhiêu tiền|chi phí|tiền vé|giá vé|=vé|vé vào cổng|vé cổng|vé tham quan|mua vé|có tốn phí|tính tiền|tính phí|mất tiền|=tiền|miễn phí|thu phí|price|prices|rate|rates|cost|how much|ticket|tickets|entrance fee|fee|free entry|prix|tarif|tarifs|combien|billet|entrée payante|价格|多少钱|门票|费用|票价|가격|요금|얼마|입장료|料金|値段|いくら|入場料',
    book: 'đặt phòng|cách đặt phòng|cách đặt|hướng dẫn đặt phòng|hướng dẫn đặt|đặt phòng như thế nào|đặt phòng thế nào|đặt phòng làm sao|đặt phòng sao|đặt phòng ở đâu|how to book|how do i book|comment réserver|怎么预订|예약 방법|予約方法|book phòng|đặt chỗ|đặt lịch|đặt trước|đặt hẹn|đặt dịch vụ|đặt bàn|thuê phòng|còn phòng|hết phòng|phòng trống|còn chỗ|giữ chỗ|=đặt|book|booking|reserve|reservation|availability|available|réserver|réservation|disponible|disponibilité|预订|预约|订房|空房|예약|빈방|予約|空室',
    way: 'đường đi|chỉ đường|đường đến|đường tới|cách đi|đi như thế nào|đi thế nào|đi sao|đi bằng gì|di chuyển|hướng dẫn di chuyển|địa chỉ|ở đâu|chỗ nào|nằm đâu|vị trí|bản đồ|google map|google maps|bao xa|mấy km|bao nhiêu km|cách bao xa|cách bao nhiêu km|mất bao lâu|đi mất bao lâu|từ sài gòn|từ cần thơ|từ cao lãnh|từ vĩnh long|từ hồ chí minh|address|where|location|directions|direction|how to get|get there|how far|distance|adresse|où|itinéraire|comment venir|地址|在哪|怎么去|怎么走|位置|交通|路线|주소|어디|위치|가는 길|오시는 길|길찾기|住所|どこ|場所|行き方|アクセス',
    svc: 'tiện ích|tiện nghi|dịch vụ|có gì|có những gì|có gì chơi|chơi gì|trải nghiệm|hoạt động|vui chơi|trồng hoa|quà lưu niệm|lưu niệm|nhà vệ sinh|toilet|=wc|facilities|services|service|amenities|activities|things to do|what to do|souvenir|restroom|activités|souvenirs|toilettes|que faire|设施|服务|活动|体验|洗手间|厕所|纪念品|시설|서비스|체험|화장실|기념품|施設|サービス|体験|トイレ|お土産',
    hours: 'giờ mở cửa|mở cửa|đóng cửa|mấy giờ|mấy giờ mở cửa|mấy giờ đóng cửa|giờ hoạt động|giờ giấc|hoạt động mấy giờ|cuối tuần|ngày lễ|chủ nhật|=tết|open|opening|opening hours|hours|close|closing|what time|horaire|horaires|ouvert|ouverture|fermeture|营业时间|几点|开门|关门|开放时间|영업시간|몇 시|몇시|오픈|営業時間|何時|開店|閉店|定休日',
    cafe: 'cà phê|cafe|café|coffee|nước uống|đồ uống|đồ ăn|ăn uống|ăn gì|uống gì|món ăn|thực đơn|menu|menu có gì|quán có gì|có món gì|bán gì|nhà hàng|ẩm thực|quán ăn|ăn trưa|ăn tối|food|drink|drinks|restaurant|lunch|dinner|eat|manger|repas|déjeuner|dîner|carte|咖啡|餐厅|菜单|吃|餐饮|카페|커피|메뉴|식당|음식|레스토랑|カフェ|コーヒー|メニュー|食事|レストラン',
    map: 'tham quan|khu tham quan|sơ đồ|vườn hoa|vườn nho|=nho|hoa gì|mùa hoa|chụp ảnh|chụp hình|check in|sống ảo|cảnh đẹp|xương rồng|tổ chim|rừng nhiệt đới|đồi hoa|cầu hoa|hoa hướng dương|photo|photos|picture|pictures|garden|gardens|flower|flowers|site map|vineyard|sightseeing|jardin|jardins|fleurs|visite|visiter|plan du site|花园|拍照|打卡|导览图|葡萄|游览|景点|花|정원|사진|포토존|안내도|꽃|포도|庭園|写真|案内図|見どころ|ぶどう',
    park: 'bãi xe|bãi đậu xe|đậu xe|đỗ xe|gửi xe|giữ xe|chỗ đậu xe|chỗ để xe|để xe|bãi đỗ xe|parking|park|car park|stationnement|se garer|停车|停车场|주차|주차장|駐車|駐車場',
    group: 'đi đoàn|khách đoàn|đoàn|theo đoàn|tour|sự kiện|tổ chức|tiệc|sinh nhật|đám cưới|chụp ảnh cưới|team building|hội nghị|công ty|trường học|học sinh|gia đình|group|groups|event|events|party|wedding|birthday|family|groupe|groupes|événement|mariage|anniversaire|famille|团体|活动场地|生日|婚礼|家庭|단체|행사|생일|결혼|가족|団体|イベント|誕生日|結婚|家族',
    offer: 'ưu đãi|khuyến mãi|khuyến mại|giảm giá|voucher|mã giảm|offer|offers|discount|promotion|deal|offre|offres|promo|réduction|优惠|折扣|促销|할인|혜택|프로모션|割引|特典|クーポン',
    story: 'câu chuyện|chủ|ai là chủ|người sáng lập|sáng lập|giới thiệu|anh nhiều|đoàn hữu nhiều|lịch sử|story|owner|founder|about|histoire|fondateur|propriétaire|à propos|故事|创办人|老板|创始人|이야기|설립자|사장|物語|創設者|オーナー',
    contact: 'liên hệ|số điện thoại|điện thoại|=sđt|=sdt|hotline|zalo|email|=mail|messenger|facebook|fanpage|gọi điện|gặp nhân viên|nhân viên|tư vấn viên|người thật|contact|phone|phone number|call|staff|human|téléphone|contacter|numéro|appeler|联系|电话|客服|연락처|전화|직원|連絡|電話|問い合わせ|スタッフ',
    // các câu trang chưa có thông tin: nói thật và mời liên hệ
    nodata: 'wifi|wi fi|hồ bơi|bể bơi|máy lạnh|điều hòa|thú cưng|mang chó|=chó|mèo|đặt cọc|tiền cọc|cọc|hủy phòng|huỷ phòng|đổi ngày|hoàn tiền|thanh toán|chuyển khoản|quẹt thẻ|tiền mặt|hóa đơn|nhận phòng|trả phòng|giờ nhận phòng|giờ trả phòng|giờ check in|check out|bữa sáng|ăn sáng|đưa đón|xe đưa đón|sân bay|thuê xe|xe đạp|mang đồ ăn|người khuyết tật|xe lăn|tuyển dụng|tuyển nhân viên|pool|swimming|pet|pets|dog|dogs|cat|deposit|cancel|cancellation|refund|payment|pay|credit card|cash|check in time|checkin time|breakfast|shuttle|airport|wheelchair|bike rental|piscine|chien|animaux|acompte|annuler|annulation|paiement|carte bancaire|petit déjeuner|navette|无线网|泳池|宠物|押金|取消|退款|付款|支付|早餐|接送|机场|와이파이|수영장|반려동물|보증금|취소|환불|결제|조식|공항|체크인 시간|プール|ペット|キャンセル|返金|支払|朝食|送迎|空港|チェックイン時間',
    hello: 'xin chào|chào|chào bạn|chào shop|alo|=hi|hello|hey|good morning|bonjour|salut|你好|您好|안녕|안녕하세요|こんにちは',
    thanks: 'cảm ơn|cám ơn|thank|thanks|thank you|tạm biệt|bye|merci|au revoir|谢谢|再见|감사|고마워|ありがとう'
  };

  // ===== Hiểu câu hỏi =====
  const norm = s => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ').trim();
  const strip = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').normalize('NFC');
  const isAscii = s => /^[\x00-\x7f]*$/.test(s);
  const CJK = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;
  // hoà/hòa, thuỷ/thủy... là một chữ: so theo chữ gốc và dấu thanh, không theo vị trí dấu
  const key = w => { const d = w.normalize('NFD'), tone = (d.match(/[\u0300\u0301\u0303\u0309\u0323]/g) || []).join(''); return d.replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '').normalize('NFC') + tone; };
  const QA = window.MTL_QA || []; // 40 câu hỏi thường gặp, nằm trong hoi-dap.js
  const LIST = QA.map((x, i) => ['q' + i, x.k + '|' + x.q + '|' + x.qe]).concat(Object.keys(K).map(t => [t, K[t]]));
  const PH = [];
  for (const [t, words] of LIST) for (let p of words.split('|')) {
    const exact = p[0] === '='; if (exact) p = p.slice(1);
    p = norm(p);
    PH.push(CJK.test(p) ? { t, cjk: p, len: p.length } : { t, w: p.split(' ').map(x => ({ k: key(x), a: strip(x) })), exact, len: p.replace(/ /g, '').length + p.split(' ').length * 2 });
  }
  PH.sort((a, b) => b.len - a.len); // cụm dài khớp trước, chữ đã khớp thì không tính lại ("gia đình" không thành "giá")
  function detect(q) {
    let s = norm(q); const score = {}, add = (p, n) => { score[p.t] = (score[p.t] || 0) + n; };
    if (CJK.test(s)) for (const p of PH) if (p.cjk && s.includes(p.cjk)) { add(p, p.len * 3); s = s.replace(p.cjk, ' '); }
    const W = s.split(' ').filter(Boolean).map(x => ({ k: key(x), a: isAscii(x) ? x : null }));
    for (const p of PH) {
      if (!p.w) continue;
      for (let i = 0; i + p.w.length <= W.length; i++)
        if (p.w.every((w, j) => { const u = W[i + j]; return u && (u.k === w.k || (!p.exact && u.a === w.a)); })) { add(p, p.len); for (let j = 0; j < p.w.length; j++) W[i + j] = null; }
    }
    let r = Object.keys(score).sort((a, b) => score[b] - score[a]);
    // câu hỏi thường gặp cụ thể hơn chủ đề chung nên được ưu tiên
    const faq = r.find(t => /^q\d/.test(t));
    if (faq && !(score.nodata > score[faq])) return score.price ? [faq, 'price'] : [faq];
    const real = r.filter(t => t !== 'hello' && t !== 'thanks');
    if (real.length) r = real;
    // "giá phòng", "đặt phòng giá bao nhiêu": phần phòng đã kèm bảng giá
    if (r.includes('room')) r = r.filter(t => t !== 'price');
    if (r[0] === 'nodata') return ['nodata'];
    return r.slice(0, 2);
  }

  // ===== Dữ liệu từ Google Sheets =====
  const lang = () => { const l = document.documentElement.lang; return UI[l] ? l : 'vi'; };
  const sheet = () => { try { const d = JSON.parse(localStorage.getItem('mtl-data') || 'null'); return d && d.ok ? d : {}; } catch { return {}; } };
  const pick = (o, k) => String((lang() !== 'vi' && o[k + '_en']) || o[k] || '');
  const DEFH = { vi: '07:00 – 22:00, tất cả các ngày', en: '07:00 – 22:00, every day', zh: '07:00 – 22:00，每天', ko: '07:00 – 22:00, 매일', ja: '07:00 – 22:00、毎日', fr: '07:00 – 22:00, tous les jours' };
  const hours = () => pick(sheet().caidat || {}, 'gio_mo_cua') || DEFH[lang()];

  const link = (n, href) => ({ n, href });
  const go = (n, id, f) => ({ n, id, f });
  const CONTACT = () => [link('call', 'tel:' + PHONE.replace(/ /g, '')), link('zalo', 'https://zalo.me/' + ZALO.replace(/ /g, '')), link('mess', 'https://m.me/61554325952330')];
  const dir = from => 'https://www.google.com/maps/dir/?api=1' + (from ? '&origin=' + encodeURIComponent(from) : '') + '&destination=' + encodeURIComponent(DEST);
  const svc = i => () => { const d = document.getElementById('dv'); if (d) d.selectedIndex = i; };
  const BTN = k => {
    const c = { call: 0, zalo: 1, mess: 2 }[k];
    if (c != null) return CONTACT()[c];
    if (k.startsWith('tu:')) return { n: 'gdir', href: dir(k.slice(3)) };
    return { form: go('form', 'dat-dich-vu', svc(3)), cafe: go('form', 'dat-dich-vu', svc(0)), group: go('form', 'dat-dich-vu', svc(4)), plan: go('plan', 'so-do'), photos: go('photos', 'thu-vien'), video: go('video', 'video'), read: go('read', 'cau-chuyen'), dir: link('dir', dir()), gmap: link('gmap', MAPS), fb: link('fb', FB), rev: link('rev', FB + '&sk=reviews') }[k];
  };
  const stay = () => { const d = document.getElementById('dv'); if (d) d.selectedIndex = 3; };
  const party = () => { const d = document.getElementById('dv'); if (d) d.selectedIndex = 4; };

  /** Trả về {text, rows, img, btns} cho một chủ đề */
  function answer(t) {
    const a = A[lang()], d = sheet(), bg = (d.banggia || []).filter(r => r.muc && r.gia), ud = d.uudai || [];
    const rows = bg.slice(0, 10).map(r => [pick(r, 'muc') + (r.ghichu ? ' (' + r.ghichu + ')' : ''), r.gia]);
    const PR = go('prices', 'bang-gia');
    if (/^q\d/.test(t)) { const x = QA[+t.slice(1)], vi = lang() === 'vi'; return { img: x.img, text: (vi ? x.a : x.ae).replace('{H}', hours()), btns: x.b ? x.b.split(',').map(BTN) : null }; }
    if (/^g\d/.test(t)) { const vi = lang() === 'vi'; return { text: UI[lang()].pickq, list: QA.map((x, i) => [vi ? x.q : x.qe, 'q' + i, x.g]).filter(x => x[2] === +t.slice(1)) }; }
    if (t === 'faq') return { text: UI[lang()].faq, list: UI[lang()].groups.map((n, i) => [n, 'g' + i]) };
    switch (t) {
      case 'room': return { img: 'img/2044-s.webp', text: a.room + '\n\n' + (rows.length ? a.price : a.noprice), rows, btns: [go('form', 'dat-dich-vu', stay), ...(rows.length ? [PR] : []), go('photos', 'thu-vien'), ...CONTACT().slice(0, 2)] };
      case 'price': return { text: rows.length ? a.price : a.noprice, rows, btns: [...(rows.length ? [PR] : []), ...CONTACT()] };
      case 'book': return { text: a.book, btns: [go('form', 'dat-dich-vu', stay), ...CONTACT().slice(0, 2)] };
      case 'way': return { text: a.way, btns: [link('dir', 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(DEST)), link('gmap', MAPS)] };
      case 'svc': return { text: a.svc, btns: [go('plan', 'so-do'), go('photos', 'thu-vien')] };
      case 'other': return { text: a.other, more: true };
      case 'hours': return { text: a.hours.replace('{H}', hours()), btns: [link('dir', 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(DEST))] };
      case 'cafe': return { text: a.cafe, btns: CONTACT() };
      case 'map': return { img: 'img/so-do-s.webp', text: a.map, btns: [go('plan', 'so-do'), go('photos', 'thu-vien')] };
      case 'park': return { text: a.park, btns: [go('plan', 'so-do')] };
      case 'group': return { text: a.group, btns: [go('form', 'dat-dich-vu', party), ...CONTACT().slice(0, 2)] };
      case 'offer': return ud.length
        ? { text: a.offer + '\n' + ud.slice(0, 5).map(r => '• ' + pick(r, 'tieude') + (pick(r, 'mota') ? ': ' + pick(r, 'mota') : '') + (r.hethan ? ' (' + UI[lang()].until + ' ' + r.hethan + ')' : '')).join('\n'), btns: [go('offers', 'uu-dai')] }
        : { text: a.nooffer, btns: [link('fb', FB)] };
      case 'story': return { text: a.story, btns: [go('read', 'cau-chuyen')] };
      case 'contact': return { text: a.contact, btns: CONTACT() };
      case 'nodata': return { text: a.nodata, btns: CONTACT() };
      case 'hello': return { text: a.hello, menu: true };
      case 'thanks': return { text: a.thanks };
      default: return { text: a.none, menu: true, btns: CONTACT() };
    }
  }

  // ===== Giao diện =====
  const css = `
.cb-on .float{bottom:104px}.cb-open .float,.cb-open .top{visibility:hidden}
.cb-l{position:fixed;right:12px;bottom:16px;z-index:9;width:76px;height:76px;padding:0;border:3px solid #fff;border-radius:50%;background:#12291a;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.35);transition:transform .2s}
.cb-l:hover{transform:scale(1.05)}.cb-l img{width:100%;height:100%;border-radius:50%}
.cb-l i{position:absolute;right:-6px;bottom:-4px;width:30px;height:30px;border:3px solid #fff;border-radius:50%;background:#1c6b38;display:flex;align-items:center;justify-content:center;gap:3px}
.cb-l i:before,.cb-l i:after,.cb-l i b{content:"";width:4px;height:4px;border-radius:50%;background:#fff}
.cb-open .cb-l{visibility:hidden}
.cb{--cb-bub:light-dark(#e9e4da,#24382a);--cb-line:light-dark(#cbbd9f,#4a6350);--cb-ic:light-dark(#1c3d21,#e5c76b);position:fixed;right:16px;bottom:16px;z-index:20;width:392px;height:min(640px,calc(100dvh - 32px));display:flex;flex-direction:column;border-radius:24px;overflow:hidden;background:#1c3d21;color:var(--ink);box-shadow:0 20px 60px rgba(0,0,0,.4);font-size:15px;line-height:1.5}
.cb[hidden]{display:none}
.cb-h{position:relative;flex:none;display:flex;align-items:center;gap:12px;padding:12px 10px 14px 16px;color:#fff}
.cb-h>img{width:58px;height:58px;border-radius:50%;border:2px solid #fff;flex:none}
.cb-h div{flex:1}.cb-h strong{display:block;font-size:19px;line-height:1.25;font-weight:600}.cb-h span{font-size:14px;opacity:.9}
.cb-h button{position:relative;z-index:1;width:40px;height:44px;flex:none;border:0;background:none;color:#fff;cursor:pointer;display:grid;place-items:center;padding:0}
.cb-h button svg{width:22px;height:22px}
.cb-h .lt{position:absolute;right:14px;bottom:-4px;width:84px;height:46px;color:#fff;opacity:.16;pointer-events:none}
.cb-b{position:relative;flex:1;min-height:0;display:flex;flex-direction:column;border-radius:22px 22px 0 0;background:var(--bg);overflow:hidden}
.cb-b:before{content:"";position:absolute;inset:auto 0 0;height:150px;pointer-events:none;opacity:.5;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 130 150'%3E%3Cg fill='%237fa36b' opacity='.45'%3E%3Cellipse cx='32' cy='104' rx='46' ry='20'/%3E%3Cellipse cx='84' cy='130' rx='42' ry='15'/%3E%3C/g%3E%3Cpath d='M70 128C74 100 66 80 74 58' stroke='%237fa36b' stroke-width='2.5' fill='none' opacity='.6'/%3E%3Cg fill='%23e5c76b' opacity='.6'%3E%3Cpath d='M74 14c12 14 12 32 0 46-12-14-12-32 0-46z'/%3E%3Cpath d='M74 60c-16-4-22-18-20-34 12 6 20 18 20 34zM74 60c16-4 22-18 20-34-12 6-20 18-20 34z'/%3E%3C/g%3E%3C/svg%3E") left bottom/130px 150px no-repeat,url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 130 90'%3E%3Cg fill='%237fa36b' opacity='.4'%3E%3Cellipse cx='92' cy='34' rx='46' ry='18'/%3E%3Cellipse cx='62' cy='66' rx='44' ry='15'/%3E%3C/g%3E%3C/svg%3E") right bottom/130px 90px no-repeat}
.cb-m{position:relative;flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:18px 14px 8px;display:flex;flex-direction:column;gap:12px}
.cb-r{display:flex;gap:10px;align-items:flex-start;flex:none}.cb-r>img{width:42px;height:42px;border-radius:50%;flex:none;border:1px solid var(--cb-line)}
.cb-c{flex:1;display:flex;flex-direction:column;align-items:flex-start;gap:10px}
.cb-t{background:var(--cb-bub);border-radius:16px;padding:10px 14px;max-width:100%;white-space:pre-line;overflow-wrap:anywhere}
.cb-t img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:10px;margin:2px 0 8px}
.cb-t dl{margin:8px 0 0;display:grid;gap:6px;white-space:normal}.cb-t dl div{display:flex;justify-content:space-between;gap:12px;border-top:1px solid var(--cb-line);padding-top:6px}.cb-t dd{margin:0;font-weight:600;text-align:right}
.cb-u{align-self:flex-end;flex:none;max-width:82%;background:#1c3d21;color:#fff;border-radius:16px 16px 4px 16px;padding:9px 14px;white-space:pre-line;overflow-wrap:anywhere}
.cb-o{display:grid;gap:7px;width:100%}
.cb-o button{display:flex;align-items:center;gap:16px;min-height:44px;padding:0 18px;border:1px solid var(--cb-line);border-radius:999px;background:var(--card);color:var(--ink);font:500 15px "Be Vietnam Pro",system-ui,sans-serif;text-align:left;cursor:pointer}
.cb-o svg{width:24px;height:24px;flex:none;color:var(--cb-ic)}
.cb-q button{border-radius:14px;padding:9px 14px;line-height:1.4}
.cb-k{display:flex;flex-wrap:wrap;gap:8px}
.cb-k a,.cb-k button{display:inline-flex;align-items:center;min-height:40px;padding:0 14px;border:1px solid var(--cb-ic);border-radius:999px;background:var(--card);color:var(--cb-ic);font:600 14px "Be Vietnam Pro",system-ui,sans-serif;text-decoration:none;cursor:pointer}
.cb-k .p{background:#1c3d21;border-color:#1c3d21;color:#fff}
@media(hover:hover){.cb-o button:hover,.cb-k :is(a,button):not(.p):hover{background:var(--cb-bub)}}
.cb-f{position:relative;flex:none;display:flex;align-items:center;margin:8px 14px 14px;border:1px solid var(--cb-line);border-radius:999px;background:var(--card);padding:4px 5px 4px 18px}
.cb-f:focus-within{border-color:var(--cb-ic)}
.cb-f input{flex:1;height:44px;border:0;background:none;color:var(--ink);font:16px "Be Vietnam Pro",system-ui,sans-serif;outline:0}
.cb-f input::placeholder{color:var(--mute);opacity:1}
.cb-f button{width:44px;height:44px;flex:none;border:0;border-radius:50%;background:#1c3d21;color:#fff;cursor:pointer;display:grid;place-items:center;padding:0}.cb-f button svg{width:21px;height:21px}
@media(max-width:480px){.cb{left:8px;right:8px;bottom:8px;width:auto;height:min(640px,calc(100dvh - 16px))}.cb-l{width:68px;height:68px}.cb-on .float{bottom:96px}}`;

  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const LOTUS = '<path d="M12 19c-3.500-2.500-3.500-9 0-13 3.500 4 3.500 10.500 0 13z"/><path d="M12 19c-4 0-6.500-4-6-9 2 .4 3.200 1.300 4 2.500M12 19c4 0 6.500-4 6-9-2 .4-3.200 1.300-4 2.500"/><path d="M12 19c-4.500 1.200-8.500-.8-10-4.500 1.500-.5 3-.5 4.300 0M12 19c4.500 1.200 8.500-.8 10-4.500-1.500-.5-3-.5-4.300 0"/>';
  const IC = [
    '<path d="M3 19v-7h18v7M3 16h18M5 12V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5M8 12V9.500h3.200V12M12.800 12V9.500H16V12"/>',
    '<rect x="3.500" y="5" width="17" height="15.500" rx="2"/><path d="M3.500 10h17M8 3v4M16 3v4M8 13.500h.01M12 13.500h.01M16 13.500h.01M8 17h.01M12 17h.01"/>',
    '<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.600a2.600 2.600 0 1 1 0-5.200 2.600 2.600 0 0 1 0 5.200z"/>',
    LOTUS, '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.500h.01"/>'];
  const MENU = ['room', 'book', 'way', 'svc', 'other'];

  document.head.append(el('style', '', css));
  const L = el('button', 'cb-l'); L.type = 'button'; L.setAttribute('aria-expanded', 'false'); L.setAttribute('aria-controls', 'cb');
  L.innerHTML = '<img src="img/tro-ly-nut.webp" alt="" width="70" height="70"><i><b></b></i>';
  const P = el('div', 'cb'); P.id = 'cb'; P.hidden = true; P.setAttribute('role', 'dialog'); P.setAttribute('aria-label', 'MienTay Lodge');
  P.innerHTML = `<div class="cb-h"><img src="img/tro-ly.webp" alt="" width="58" height="58"><div><strong>MienTay Lodge</strong><span></span></div><button type="button">${svg('<path d="M5 12h14"/>')}</button><button type="button">${svg('<path d="M6 6l12 12M18 6L6 18"/>')}</button><span class="lt">${svg(LOTUS)}</span></div>
<div class="cb-b"><div class="cb-m" role="log" aria-live="polite" tabindex="0"></div><form class="cb-f"><input id="cbq" type="text" maxlength="200" autocomplete="off" enterkeyhint="send"><button type="submit">${svg('<path fill="currentColor" d="M21 3L10.500 13.500M21 3l-6.500 18-4-7.500L3 9.500 21 3z" fill-opacity=".25"/>')}</button></form></div>`;
  document.body.append(L, P); document.documentElement.classList.add('cb-on');
  const sub = P.querySelector('.cb-h div span'), [bMin, bX] = P.querySelectorAll('.cb-h button'), log = P.querySelector('.cb-m'), form = P.querySelector('form'), inp = form.querySelector('input'), bSend = form.querySelector('button');

  function menu() {
    const o = el('div', 'cb-o');
    MENU.forEach((t, i) => { const b = el('button'); b.type = 'button'; b.innerHTML = svg(IC[i]); b.append(el('span', '', UI[lang()].menu[i])); b.onclick = () => ask(UI[lang()].menu[i], [t]); o.append(b); });
    return o;
  }
  function chips(list) {
    const k = el('div', 'cb-k');
    list.forEach((b, i) => {
      const e = el(b.href ? 'a' : 'button', i ? '' : 'p', UI[lang()].b[b.n]);
      if (b.href) { e.href = b.href; if (/^http/.test(b.href)) { e.target = '_blank'; e.rel = 'noopener'; } }
      else { e.type = 'button'; e.onclick = () => jump(b); }
      k.append(e);
    });
    return k;
  }
  function jump(b) {
    const s = document.getElementById(b.id); if (b.f) b.f(); toggle(false);
    if (s) s.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }
  function say(r) {
    const row = el('div', 'cb-r'), av = el('img'); av.src = 'img/tro-ly.webp'; av.alt = ''; av.width = av.height = 42;
    const c = el('div', 'cb-c'), t = el('div', 'cb-t');
    if (r.img) { const im = el('img'); im.src = r.img; im.alt = ''; t.append(im); }
    t.append(r.text);
    if (r.rows && r.rows.length) { const dl = el('dl'); r.rows.forEach(([a, b]) => { const d = el('div'); d.append(el('dt', '', a), el('dd', '', b)); dl.append(d); }); t.append(dl); }
    c.append(t);
    if (r.btns) c.append(chips(r.btns));
    if (r.menu) c.append(menu());
    if (r.list) { const o = el('div', 'cb-o cb-q'); r.list.forEach(([n, id]) => { const b = el('button', '', n); b.type = 'button'; b.onclick = () => ask(n, [id]); o.append(b); }); c.append(o); }
    if (r.more) { const k = el('div', 'cb-k'), m = UI[lang()].more; for (const id in m) { const b = el('button', '', m[id]); b.type = 'button'; b.onclick = () => ask(m[id], [id]); k.append(b); } c.append(k); }
    row.append(av, c); log.append(row); return row;
  }
  function ask(q, topics) {
    const u = el('div', 'cb-u', q); log.append(u);
    (topics || detect(q)).concat(topics || detect(q).length ? [] : ['none']).forEach(t => say(answer(t)));
    log.scrollTop = Math.max(0, u.offsetTop - 12); // thấy câu hỏi và đầu câu trả lời
  }
  function reset() { log.textContent = ''; say({ text: UI[lang()].hi, menu: true }); log.scrollTop = 0; }
  function labels() {
    const u = UI[lang()]; sub.textContent = u.sub; inp.placeholder = u.ph; inp.setAttribute('aria-label', u.ph);
    bSend.setAttribute('aria-label', u.send); bMin.setAttribute('aria-label', u.min); bX.setAttribute('aria-label', u.close); L.setAttribute('aria-label', u.open);
    reset();
  }
  function toggle(on) {
    P.hidden = !on; document.documentElement.classList.toggle('cb-open', on); L.setAttribute('aria-expanded', on);
    if (on && matchMedia('(hover:hover)').matches) inp.focus();
    if (!on) L.focus({ preventScroll: true });
  }
  L.onclick = () => { toggle(true); if (log.children.length === 1) log.scrollTop = 0; }; bMin.onclick = () => toggle(false); bX.onclick = () => { toggle(false); reset(); };
  P.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
  form.addEventListener('submit', e => { e.preventDefault(); const q = inp.value.trim(); if (!q) return; inp.value = ''; ask(q); });
  new MutationObserver(labels).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  labels();
  window.mtlChat = { detect }; // để kiểm tra
})();
