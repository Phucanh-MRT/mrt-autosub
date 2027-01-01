// BỘ MÀU CHO CHỮ CẢ VIDEO. Kho lấy từ thư viện bảng màu của hub MRT Auto Video Editor (paletteLib.ts), thêm 2 bộ Tết.
// Mỗi dòng: [mã, nhóm, tên, mô tả, mọi màu, nền 60, khối 30, nhấn 10, màu chữ]. vaiBo() đổi bộ màu thành màu cho từng vai chữ, tự nâng sáng / hạ tối cho rõ trên video.
export const NHOM_BO = [["vq", "Chuẩn mỹ thuật"], ["tet", "Tết, lễ hội"], ["app", "Theo app, thương hiệu"], ["fa", "Theo phong cách hình"], ["k10", "Bảng màu cổ điển"], ["k11", "Xu hướng 2026"], ["k10b", "2 nền + 1 nhấn"]];
const KHO = [
  ["vq-mrt", "vq", "Xanh cổ vịt & cam quýt", "điện ảnh 3D ấm, sản phẩm, công nghệ gần gũi", "#062F36 #14727A #F56A24 #F5EBDD #FF9952 #FFF9F2", "#062F36", "#14727A", "#F56A24", "#FFF9F2"],
  ["vq-navygold", "vq", "Xanh than & vàng kim", "tài chính, bất động sản cao cấp", "#0B1B36 #24406E #D9A441 #EADFC8 #F3CF86 #FBF6EA", "#0B1B36", "#24406E", "#D9A441", "#FBF6EA"],
  ["vq-coral", "vq", "Xanh biển & san hô", "du lịch biển, tươi mát", "#F2F8FA #2A7FA8 #F0654B #9CCFDD #F9C2AE #0E2C3D", "#F2F8FA", "#2A7FA8", "#F0654B", "#0E2C3D"],
  ["vq-ice", "vq", "Xanh băng & trắng", "y tế, sạch, tối giản", "#F6FAFD #8CB9D9 #1F6FB2 #DCEAF4 #5AA7C7 #12293C", "#F6FAFD", "#8CB9D9", "#1F6FB2", "#12293C"],
  ["vq-emerald", "vq", "Ngọc lục bảo & sâm panh", "sang, trang sức, spa", "#06382C #1B7A5E #E6C48F #F4E9D6 #9CC9AE #FDF7EA", "#06382C", "#1B7A5E", "#E6C48F", "#FDF7EA"],
  ["vq-lavender", "vq", "Oải hương & kem", "dịu, làm đẹp, tâm sự", "#FBF6EC #B9A5DB #6F4FB0 #E6DBF3 #E8A8B8 #2C2142", "#FBF6EC", "#B9A5DB", "#6F4FB0", "#2C2142"],
  ["vq-peachmint", "vq", "Đào & bạc hà", "trẻ em, đồ uống, vui nhẹ", "#FFF4EC #9ED9C3 #E8694A #FFD0B5 #54A88B #38261F", "#FFF4EC", "#9ED9C3", "#E8694A", "#38261F"],
  ["vq-sage", "vq", "Xanh xô thơm & be", "sống xanh, nội thất", "#F3EDE0 #93A98A #4F6F4A #D9CDB4 #C78B5A #27311F", "#F3EDE0", "#93A98A", "#4F6F4A", "#27311F"],
  ["vq-electric", "vq", "Xanh đêm & lơ điện", "công nghệ, AI, dữ liệu", "#071226 #1D3B78 #1FD6F2 #9FB6E8 #7C6BFF #F0F7FF", "#071226", "#1D3B78", "#1FD6F2", "#F0F7FF"],
  ["vq-charcoal", "vq", "Than chì & cam", "kỹ thuật, máy móc", "#1C1F22 #4B545C #FF7A1F #C9CED3 #F2B66D #FAFAF8", "#1C1F22", "#4B545C", "#FF7A1F", "#FAFAF8"],
  ["vq-blackgold", "vq", "Đen & vàng", "xa xỉ, lễ trao giải", "#0D0B08 #3A3020 #E3B23C #8C7440 #F5DFA3 #FBF5E6", "#0D0B08", "#3A3020", "#E3B23C", "#FBF5E6"],
  ["vq-terracotta", "vq", "Đất nung & cát", "ẩm thực, thủ công, gốm", "#F6EADB #C98F6B #B4472A #E4C9A6 #7D8F6A #3A2118", "#F6EADB", "#C98F6B", "#B4472A", "#3A2118"],
  ["vq-ivory", "vq", "Xanh rừng & ngà", "thiên nhiên, nông sản", "#F7F3E6 #5C8A5E #1E5B3A #D5DDBE #C9842F #1B2A1F", "#F7F3E6", "#5C8A5E", "#1E5B3A", "#1B2A1F"],
  ["vq-candy", "vq", "Kẹo ngọt pastel", "trẻ em, sinh nhật", "#FFF3F8 #F7A8C9 #E0407F #A9D8F5 #FFD768 #4A2340", "#FFF3F8", "#F7A8C9", "#E0407F", "#4A2340"],
  ["vq-scandi", "vq", "Bắc Âu dịu", "nội thất, tối giản ấm", "#F4F2EE #B8C0C2 #3F5E6B #DDD5C8 #D29B6C #23292C", "#F4F2EE", "#B8C0C2", "#3F5E6B", "#23292C"],
  ["vq-warm", "vq", "Điện ảnh ấm", "hoài niệm, gia đình", "#24150F #7A4028 #F2A04A #D9B48C #C8553A #FFF3E2", "#24150F", "#7A4028", "#F2A04A", "#FFF3E2"],
  ["vq-cool", "vq", "Điện ảnh lạnh", "trinh thám, khoa học", "#0E1A22 #3B5F73 #F0B46A #9DB7C4 #5FA3B8 #EFF5F7", "#0E1A22", "#3B5F73", "#F0B46A", "#EFF5F7"],
  ["vq-retro", "vq", "Phim cũ", "thập niên 70–90", "#2A221C #8A5A3C #E7B54A #4F7F78 #D4563B #F6E9CF", "#2A221C", "#8A5A3C", "#E7B54A", "#F6E9CF"],
  ["vq-paper", "vq", "Giấy cũ", "lịch sử, thư tín", "#F1E6CC #B79A6C #8C2F23 #D8C39B #4E6A66 #33261A", "#F1E6CC", "#B79A6C", "#8C2F23", "#33261A"],
  ["vq-ink", "vq", "Mực Á Đông", "thơ, triết lý, thư pháp", "#F5F0E4 #8E8B82 #B3271E #CFC8B8 #4A5A55 #1B1A18", "#F5F0E4", "#8E8B82", "#B3271E", "#1B1A18"],
  ["vq-heritage", "vq", "Di sản Việt", "Tết, làng nghề, lễ hội", "#FBF1DC #C9973F #B01E23 #E9C98A #2F6B4F #3A1410", "#FBF1DC", "#C9973F", "#B01E23", "#3A1410"],
  ["vq-mono", "vq", "Đơn sắc tối giản", "thời trang, tuyên ngôn", "#FAFAFA #A6A6A6 #1E1E1E #D9D9D9 #6E6E6E #0F0F0F", "#FAFAFA", "#A6A6A6", "#1E1E1E", "#0F0F0F"],
  ["vq-editorial", "vq", "Tạp chí hiện đại", "tin tức, phân tích", "#FFFFFF #1D3557 #E63946 #C9D3DE #457B9D #14181D", "#FFFFFF", "#1D3557", "#E63946", "#14181D"],
  ["vq-cyber", "vq", "Neon tương lai", "game, đêm, công nghệ", "#0A0618 #3A1A78 #FF2E88 #22E1FF #B78BFF #F7F0FF", "#0A0618", "#3A1A78", "#FF2E88", "#F7F0FF"],
  ["vq-clay", "vq", "Đất nặn pastel", "hoạt hình 3D mềm", "#F4ECFA #C3A9E8 #F0803C #FFD166 #7CC8B4 #3B2A50", "#F4ECFA", "#C3A9E8", "#F0803C", "#3B2A50"],
  ["vq-clean", "vq", "Công nghệ sạch", "app, phần mềm, hướng dẫn", "#F5F8FF #6C8DF5 #2557E8 #CFE0FF #19B79B #101A33", "#F5F8FF", "#6C8DF5", "#2557E8", "#101A33"],
  ["vq-product", "vq", "Sản phẩm cao cấp", "quảng cáo, mỹ phẩm", "#1A1514 #5B4740 #E8B48A #C7A693 #A8584A #FDF4EC", "#1A1514", "#5B4740", "#E8B48A", "#FDF4EC"],
  ["vq-doc", "vq", "Tài liệu tự nhiên", "phóng sự, đời sống", "#EFEBE2 #7E8C78 #A65A2A #C4BBA5 #3F6A7D #26241E", "#EFEBE2", "#7E8C78", "#A65A2A", "#26241E"],
  ["vq-sunset", "vq", "Hoàng hôn hổ phách", "du lịch, cảm xúc", "#2B1430 #8E3B5C #FF9E3D #F6C48D #E8556A #FFF2E4", "#2B1430", "#8E3B5C", "#FF9E3D", "#FFF2E4"],
  ["vq-deep", "vq", "Đại dương sâu", "khám phá, bí ẩn", "#031B2E #0E5A7F #3CE0C0 #7FB8CF #F6C85F #EAF7FA", "#031B2E", "#0E5A7F", "#3CE0C0", "#EAF7FA"],
  ["app-etax", "app", "Đỏ eTax", "đỏ đô, đỏ tươi, vàng huy hiệu: app thuế; đỏ đo từ ảnh màn hình eTax Mobile", "#9C0000 #D22B2B #F5C542 #FFF5F3 #2B0B0B #F4B8B2", "#FFF5F3", "#9C0000", "#D22B2B", "#2B0B0B"],
  ["app-zalo", "app", "Xanh Zalo", "xanh dương tươi: nhắn tin", "#0068FF #0050C8 #8EC5FF #F3F8FF #0B1F44", "#F3F8FF", "#0068FF", "#0050C8", "#0B1F44"],
  ["app-facebook", "app", "Xanh Facebook", "xanh dương: mạng xã hội", "#0866FF #0A4FC2 #A9CCFF #F2F6FF #10203F", "#F2F6FF", "#0866FF", "#0A4FC2", "#10203F"],
  ["app-youtube", "app", "Đỏ YouTube", "đỏ tươi, đen, trắng: video", "#FF0000 #B80000 #606060 #FAFAFA #0F0F0F", "#FAFAFA", "#FF0000", "#B80000", "#0F0F0F"],
  ["app-tiktok", "app", "Neon TikTok", "đen, hồng đỏ, xanh lơ: video ngắn", "#000000 #FE2C55 #25F4EE #FFFFFF #161823", "#FFFFFF", "#25F4EE", "#FE2C55", "#161823"],
  ["app-shopee", "app", "Cam Shopee", "cam đỏ: mua sắm", "#EE4D2D #C73A1E #FFB38A #FFF6F2 #33130B", "#FFF6F2", "#EE4D2D", "#C73A1E", "#33130B"],
  ["app-momo", "app", "Hồng MoMo", "hồng cánh sen: ví điện tử", "#A50064 #D82D8B #F7B5D8 #FFF3FA #3A0024", "#FFF3FA", "#A50064", "#D82D8B", "#3A0024"],
  ["app-telegram", "app", "Xanh Telegram", "xanh da trời: nhắn tin", "#229ED9 #1578A8 #A6DCF5 #F2FAFE #0C2A3A", "#F2FAFE", "#229ED9", "#1578A8", "#0C2A3A"],
  ["app-claude", "app", "Đất nung Claude", "cam đất, kem: trợ lý AI", "#D97757 #B4532F #E8D5C4 #FAF6F0 #2B211C", "#FAF6F0", "#D97757", "#B4532F", "#2B211C"],
  ["fa101", "fa", "Bột màu đồ hoạ", "trắng giấy, cam đỏ, lục, tím, vàng: tươi, nghệ thuật", "#F7F7F2 #D65B40 #287E67 #773675 #EAB52D #658FC1", "#F7F7F2", "#658FC1", "#EAB52D", "#773675"],
  ["fa102", "fa", "Rối len nỉ", "vàng nghệ, lam ngọc, đỏ đất: ấm, thủ công", "#E7B642 #168DA5 #B8542E #586647 #F0EBE2 #77548B", "#F0EBE2", "#168DA5", "#E7B642", "#586647"],
  ["fa103", "fa", "Bếp đất sét", "xanh xám, cam, mù tạt: vui nhộn, hài", "#88B1BC #EB792A #E6AF32 #C75B45 #F0D5AE #40312A", "#F0D5AE", "#88B1BC", "#EB792A", "#40312A"],
  ["fa104", "fa", "Ánh ngày siêu thực", "xanh xám, cỏ úa, nâu cáo: tự nhiên, điện ảnh", "#8CAEBF #879374 #EFE4DF #A36B45 #DAC4B9", "#EFE4DF", "#DAC4B9", "#8CAEBF", "#A36B45"],
  ["fa105", "fa", "Rừng phát sáng", "rêu đêm, kem, vàng ấm: kỳ ảo", "#142E30 #41614B #F0EADB #EFA94D #DF8158", "#F0EADB", "#41614B", "#EFA94D", "#142E30"],
  ["fa106", "fa", "Chàm tiên phong", "chàm, tím, hồng san hô, vàng: đồ hoạ mạnh", "#171B43 #433A9D #EE626E #F59454 #F7C952", "#F7C952", "#433A9D", "#F59454", "#171B43"],
  ["fa107", "fa", "Hoa lá lãng mạn", "xanh lam, kem, đào, lục: mơ mộng", "#347FB8 #F4E5C8 #F3C2AC #E86A55 #22634E #D4A16D #527CC6", "#F4E5C8", "#347FB8", "#E86A55", "#22634E"],
  ["fa108", "fa", "Đêm cực quang", "xanh đêm, ngọc, tím, hồng: huyền ảo", "#101729 #173C76 #126B99 #38C9B8 #7554A9 #C26EA9", "#38C9B8", "#C26EA9", "#126B99", "#101729"],
  ["fa109", "fa", "Cổ tích tuyết", "rêu, nâu đen, hồng da, đỏ: cổ tích châu Âu", "#535B36 #251E1C #EAC0B6 #A93624 #E8D8BE #9C7A60", "#E8D8BE", "#535B36", "#A93624", "#251E1C"],
  ["fa110", "fa", "Sương trong trẻo", "trắng xanh, xám lam, hồng đất: thanh nhã", "#ECF1F4 #CAD9E7 #64758C #C77B60 #ACC3B3 #B4A5CA", "#ECF1F4", "#CAD9E7", "#C77B60", "#64758C"],
  ["fa111", "fa", "Trời đêm cắt giấy", "navy, đỏ, vàng, kem, rêu: thủ công ấm", "#123454 #C84026 #F3B51D #F0DCB7 #294C43 #242321", "#F0DCB7", "#123454", "#F3B51D", "#242321"],
  ["fa112", "fa", "Đầm đèn lồng", "xanh ướt, rêu tối, đỏ, cam đèn: thơ, hoài cổ", "#365F7B #203E38 #101D20 #BE3424 #C9CBB9 #F5A536", "#C9CBB9", "#365F7B", "#F5A536", "#101D20"],
  ["fa113", "fa", "Cel cổ điển ấm", "nâu, mù tạt, kem, rêu: đời thường, hài", "#B17E55 #D6AC43 #A86448 #F0DFBA #555E45 #352E2C", "#F0DFBA", "#555E45", "#D6AC43", "#352E2C"],
  ["fa201", "fa", "In Riso 3 màu", "hồng huỳnh quang, lưu ly, cam: trẻ, nổi bật", "#F245A0 #184CC8 #FF801C #F9E7C8", "#F9E7C8", "#F245A0", "#FF801C", "#184CC8"],
  ["fa202", "fa", "Hổ phách vẽ tay", "cam đất, rêu, kem đào, nâu: ấm, kể chuyện", "#D66D38 #344436 #F3C38B #743A29", "#F3C38B", "#743A29", "#D66D38", "#344436"],
  ["fa203", "fa", "Bình minh sử thi", "mực lục, sương lam, hồng: hùng vĩ", "#263C43 #718A82 #A7B7D9 #E9B8D0", "#E9B8D0", "#718A82", "#A7B7D9", "#263C43"],
  ["fa204", "fa", "Bến cảng xanh lãng mạn", "xanh coban, san hô, kem, caramel: đô thị", "#0757BC #E78670 #EEE0C9 #B66B35", "#EEE0C9", "#B66B35", "#E78670", "#0757BC"],
  ["fa205", "fa", "Sứ gothic", "than đêm, xám sứ, đỏ sẫm, gỗ: u buồn, sang", "#222830 #ADB0AE #733B30 #B28049", "#ADB0AE", "#733B30", "#B28049", "#222830"],
  ["fa206", "fa", "Cắt dán tạp chí", "đỏ gạch, kem, xanh đá, đất nung: báo chí", "#9F3024 #E6CFAB #384F54 #C57E5A", "#E6CFAB", "#C57E5A", "#9F3024", "#384F54"],
  ["fa207", "fa", "Kim bạc khoáng sắc", "lưu ly, lục thạch, vàng lá: phương Đông sang", "#3525A6 #6A986F #D8C599 #9FCFDD", "#9FCFDD", "#6A986F", "#D8C599", "#3525A6"],
  ["fa208", "fa", "Đồ chơi tâm trạng", "xanh trời, hồng da, than, san hô: Gen Z tự trào", "#3674D3 #F7DCE0 #29282C #E78D7D", "#F7DCE0", "#E78D7D", "#3674D3", "#29282C"],
  ["fa209", "fa", "Thần thoại xanh vàng", "lục ngọc, rêu, vàng cổ, cam: huyền thoại", "#1F6269 #668044 #C6AC67 #D47937", "#C6AC67", "#668044", "#D47937", "#1F6269"],
  ["fa210", "fa", "Áp phích cổ điển", "gạch, xanh xám, kem, than: hài văn phòng", "#B34831 #354D50 #E7CBA1 #282724", "#E7CBA1", "#354D50", "#B34831", "#282724"],
  ["fa211", "fa", "Rối thu nhỏ", "navy than, đỏ, kem be, gỗ: tinh xảo", "#263040 #8A2626 #C3AB85 #6C492F", "#C3AB85", "#6C492F", "#8A2626", "#263040"],
  ["fa212", "fa", "Trà phương Đông", "lục xám, ngà, cam đất, xanh nhạt: thanh nhã", "#9C9D7E #E8DBBD #C6783D #A8C3CE", "#E8DBBD", "#9C9D7E", "#A8C3CE", "#C6783D"],
  ["fa213", "fa", "Ngọc Ba Tư", "coban, ngọc lam, đỏ son, vàng: rực rỡ, cổ", "#1045A0 #28A3A1 #C54A28 #D8B16E", "#D8B16E", "#28A3A1", "#C54A28", "#1045A0"],
  ["fa214", "fa", "Hoàng hôn cổ trang", "nâu đen, mơ, đỏ son, hồng, tím: ấm, cổ", "#17100F #E9A65B #CF5447 #D67D80 #744255 #572F24 #D94834", "#E9A65B", "#744255", "#D94834", "#17100F"],
  ["fa215", "fa", "Công bút đêm trăng", "xanh sương, lục đậm, ngà, hồng đậu: tĩnh lặng", "#536B83 #243E38 #E4D4C0 #B88B8C #C69B75 #24272A", "#E4D4C0", "#536B83", "#C69B75", "#24272A"],
  ["fa216", "fa", "Ngược sáng vàng", "lam rừng, kem, vàng, rêu: cổ tích ấm", "#174F64 #397A95 #EDE0C1 #F3BA70 #70894A #B77544", "#EDE0C1", "#397A95", "#F3BA70", "#174F64"],
  ["fa217", "fa", "Hoa lá rực rỡ", "coban, lục, cỏ, kem, tím, vàng: tươi vui", "#2871A9 #284E3F #8DB34C #EDE4D1 #8E85CF #F5CC55", "#EDE4D1", "#2871A9", "#F5CC55", "#284E3F"],
  ["fa218", "fa", "Cổ điển thập niên 50", "xám lam, cam, đào, đen, kem: hoài cổ", "#566484 #E8A65C #EAA07D #20201D #E9C99E #C75440", "#E9C99E", "#566484", "#E8A65C", "#20201D"],
  ["fa219", "fa", "Tím phù thuỷ", "tím than, tím, hồng đào, vàng: kỳ ảo sang", "#392A41 #695086 #A45CAE #F3A695 #F8C86B #F8E0D4", "#F8E0D4", "#695086", "#F8C86B", "#392A41"],
  ["k70", "k10", "Xanh dương đơn sắc", "tin cậy, công nghệ, doanh nghiệp", "#071E55 #143074 #2046A1 #3963C8 #3868D9", "#071E55", "#2046A1", "#3868D9", ""],
  ["k71", "k10", "Retro ấm", "mù tạt, xanh cổ vịt, hồng đào", "#ECB865 #255F63 #695356 #DB7B65 #FBC9BE", "#255F63", "#FBC9BE", "#ECB865", ""],
  ["k72", "k10", "Biển mùa hè", "vàng nắng, cam đào, xanh biển", "#FAB10C #F4B076 #27A2BB #D6D6D6 #85BFCD", "#27A2BB", "#D6D6D6", "#FAB10C", ""],
  ["k73", "k10", "Đất nung cà phê", "Đất nung, mộc, cà phê, handmade", "#CC7952 #943D2C #474344 #E5BD77 #DFD0BB", "#DFD0BB", "#CC7952", "#943D2C", "#474344"],
  ["k74", "k10", "Pastel tươi", "bạc hà, kem, cam nhạt, xanh lá non", "#85CBCC #A8DEE0 #F9E2AE #FBC78D #A7D676", "#F9E2AE", "#85CBCC", "#FBC78D", ""],
  ["k75", "k10", "Lạnh thanh lịch", "navy, xanh cổ vịt, hồng khói", "#31405F #094152 #194F6B #C995A2 #BFC6CC", "#194F6B", "#BFC6CC", "#C995A2", ""],
  ["k76", "k10", "Hoàng hôn", "cam san hô, vàng, tím than", "#DF825F #F8956F #DFB15B #4D446F #706695", "#4D446F", "#706695", "#F8956F", ""],
  ["k77", "k10", "Rừng tối sang trọng", "xanh rêu đen, vàng đồng", "#041E1B #053630 #23321D #D59F35 #DD855F", "#041E1B", "#053630", "#D59F35", ""],
  ["k78", "k10", "Mơ mộng", "xanh, lavender, hồng", "#33539E #7FACD6 #BFB8DA #E8B7D4 #A5678E", "#BFB8DA", "#7FACD6", "#A5678E", "#33539E"],
  ["k79", "k10", "Vintage pha trộn", "be, xám rêu, mận, san hô, vàng", "#B8A79F #555F57 #774068 #D76A63 #E9CD84", "#555F57", "#B8A79F", "#D76A63", ""],
  ["k80", "k10", "Mát lạnh", "ngọc, bạc hà, xanh băng", "#60EFDB #BEF2E5 #C5E7F1 #79CEED #6F89A2", "#C5E7F1", "#79CEED", "#60EFDB", ""],
  ["k81", "k10", "Vang và rêu", "rêu, kem, đỏ đô", "#737955 #C8C6B1 #53242C #B2393E #CF514A", "#C8C6B1", "#737955", "#B2393E", "#53242C"],
  ["k82", "k10", "Công nghiệp hiện đại", "than, xám, cam, cổ vịt", "#222830 #B0B5B5 #ECBD8B #F4841A #004C56", "#222830", "#004C56", "#F4841A", ""],
  ["k83", "k10", "Nude tối giản", "be, kem, đá", "#E2D3CD #E3DAD5 #E6CDB5 #F7D8B5 #D0C8B6", "#E3DAD5", "#E6CDB5", "#D0C8B6", ""],
  ["k84", "k10", "Ấm cảm xúc", "nâu hồng, tím mận, đỏ hồng, kem", "#856968 #553A59 #B8535A #E9B57C #E8DDC9", "#E8DDC9", "#B8535A", "#E9B57C", "#553A59"],
  ["k85", "k10", "Neon đêm", "navy đen, xanh, hồng rực", "#050831 #133072 #415BA7 #F946AB #E1035A", "#050831", "#133072", "#F946AB", ""],
  ["k86", "k10", "Sô-cô-la hồng neon", "ngọt, táo bạo", "#2D0C03 #98514B #F9B785 #F4F6EB #FF1A49", "#F4F6EB", "#98514B", "#FF1A49", "#2D0C03"],
  ["k87", "k10", "Kẹo ngọt pastel", "tím, vàng, hồng, xanh", "#D6A3DC #F7DB70 #EABEBF #75CCE8 #A5DEE5", "#A5DEE5", "#EABEBF", "#F7DB70", ""],
  ["k88", "k10", "Trái cây tươi", "cam, vàng, xanh lá", "#FC6B05 #FFB62B #65B017 #99D8DB #9BB7BB", "#99D8DB", "#65B017", "#FC6B05", ""],
  ["k89", "k10", "Hồng nude", "nữ tính, mỹ phẩm", "#870040 #CE4A87 #FF82BF #F8BAD6 #DBC2A4", "#F8BAD6", "#CE4A87", "#DBC2A4", "#870040"],
  ["k90", "k10", "Biển và cát", "xanh cổ vịt, kem, nâu", "#537C8E #2DBDBD #EFF1E4 #CEAE7F #865840", "#EFF1E4", "#537C8E", "#2DBDBD", "#865840"],
  ["k91", "k10", "Nhiệt đới đậm", "nâu đen, cam, vàng, xanh lá", "#240C00 #F18500 #FFCA01 #648D00 #005200", "#240C00", "#005200", "#FFCA01", ""],
  ["k92", "k10", "Pastel mát", "ngọc, lavender, hồng, cam đào", "#47CACC #63BCC9 #CDB3D4 #E7B7C8 #FFBE88", "#47CACC", "#E7B7C8", "#FFBE88", ""],
  ["k93", "k10", "Navy tối giản", "Navy tối giản thanh lịch + be", "#1C2135 #5A6794 #8794C0 #E7E9EE #D8CDB0", "#E7E9EE", "#5A6794", "#D8CDB0", "#1C2135"],
  ["k94", "k10", "Rừng mùa thu", "nâu, cam, xanh lá", "#632A00 #EE932A #74C58D #549227 #012C00", "#012C00", "#549227", "#EE932A", ""],
  ["k95", "k10", "Đêm xanh hồng", "công nghệ trẻ", "#041B2D #004E9A #428CD4 #FF9CDA #EA4492", "#041B2D", "#004E9A", "#EA4492", ""],
  ["k96", "k10", "Hiện đại vui", "cam, xanh lá, tím đen, hồng nhạt", "#FFB15C #469B72 #1D152D #F0EEEF #F0C9CE", "#F0EEEF", "#469B72", "#FFB15C", "#1D152D"],
  ["k97", "k10", "Năng lượng rực", "xanh biển, vàng chanh, cam", "#35BBCA #0191B4 #F8D90F #D3DD18 #FE7A15", "#0191B4", "#35BBCA", "#F8D90F", ""],
  ["k98", "k10", "Tương phản mạnh", "đỏ đô, xanh lá, đen", "#9BBCCD #5D9700 #D2374A #A70618 #0D0F11", "#0D0F11", "#A70618", "#9BBCCD", ""],
  ["k99", "k10", "Hồng đơn sắc", "rượu vang → hồng phấn", "#7E1037 #C14E76 #DF7DA6 #F7B2CF #FFE4E1", "#FFE4E1", "#DF7DA6", "#C14E76", "#7E1037"],
  ["k100", "k10", "Xám xanh Bắc Âu", "tĩnh, tối giản, Bắc Âu", "#4A707A #7697A0 #94B0B7 #C2C8C5 #DDDDDA", "#DDDDDA", "#94B0B7", "#4A707A", ""],
  ["k11a", "k11", "Mận đen cam hồng", "tối, nóng, lạnh: sang và nổi", "#351E28 #FF5C34 #D7EFFF #F5F1E8", "#351E28", "#FF5C34", "#D7EFFF", "#F5F1E8"],
  ["k11b", "k11", "Ngọc xám tĩnh", "tối giản tự nhiên, dịu, quiet luxury", "#AEB8A0 #F5F1E8 #351E28 #D7EFFF", "#F5F1E8", "#AEB8A0", "#351E28", "#351E28"],
  ["k11c", "k11", "Xanh băng cam", "tươi mát, năng động", "#D7EFFF #FFFFFF #FF5C34 #1F2D5C", "#D7EFFF", "#FFFFFF", "#FF5C34", "#1F2D5C"],
  ["k11d", "k11", "Wasabi mận đen", "Gen Z, cá tính; wasabi chỉ làm nhấn", "#351E28 #8A8F96 #E9F056 #F5F1E8", "#351E28", "#8A8F96", "#E9F056", "#E9F056"],
  ["hb3", "k10b", "Nhấn hồng sen trên xám sương – đen", "tối giản đen trắng kem, một điểm rực", "#ECE6DC #050505 #E65BC4", "#ECE6DC", "#050505", "#E65BC4", ""],
  ["hb26", "k10b", "Nhấn đỏ trên đen – ngà", "tối giản đen trắng kem, một điểm rực", "#171717 #FDFBEF #FE5105", "#171717", "#FDFBEF", "#FE5105", ""],
  ["hb36", "k10b", "Nhấn hồng sen trên đen – trắng", "tối giản đen trắng kem, một điểm rực", "#000002 #FEFEFE #E8007C", "#000002", "#FEFEFE", "#E8007C", ""],
  ["hb31", "k10b", "Nhấn đỏ trên đen – xám sương", "tối giản đen trắng kem, một điểm rực", "#111217 #DEE6E9 #EF233C", "#111217", "#DEE6E9", "#EF233C", ""],
  ["hb4", "k10b", "Nhấn xanh chanh trên đen – xanh hoàng gia", "công nghệ, neon trên nền tối", "#030207 #1B58C3 #D6FF2D", "#030207", "#1B58C3", "#D6FF2D", ""],
  ["hb13", "k10b", "Nhấn hồng sen trên đen – xanh thép", "công nghệ, neon trên nền tối", "#0A0A0A #0A85A4 #EF0F93", "#0A0A0A", "#0A85A4", "#EF0F93", ""],
  ["hb17", "k10b", "Nhấn san hô trên đen – xanh hoàng gia", "công nghệ, neon trên nền tối", "#02070A #0D2F89 #EF674F", "#02070A", "#0D2F89", "#EF674F", ""],
  ["hb23", "k10b", "Nhấn bạc hà trên đen – tím", "công nghệ, neon trên nền tối", "#000002 #570EF1 #88FFC0", "#000002", "#570EF1", "#88FFC0", ""],
  ["hb32", "k10b", "Nhấn xanh chanh trên đen – tím", "công nghệ, neon trên nền tối", "#18181C #723BFA #B9F500", "#18181C", "#723BFA", "#B9F500", ""],
  ["hb10", "k10b", "Nhấn đỏ trên đen – bạc hà", "công nghệ, neon trên nền tối", "#090909 #88FFC0 #BA0015", "#090909", "#88FFC0", "#BA0015", ""],
  ["hb11", "k10b", "Nhấn tím trên xanh chanh – đen", "công nghệ, neon trên nền tối", "#FCFF18 #090909 #9747F4", "#FCFF18", "#090909", "#9747F4", ""],
  ["hb1", "k10b", "Nhấn vàng trên xanh da trời – xanh than", "xanh dương tin cậy, một điểm nóng", "#62A7EA #0C1B48 #F2EA1E", "#62A7EA", "#0C1B48", "#F2EA1E", ""],
  ["hb7", "k10b", "Nhấn đỏ trên xanh da trời – trắng", "xanh dương tin cậy, một điểm nóng", "#64B0D2 #FCFCFE #EB2F33", "#64B0D2", "#FCFCFE", "#EB2F33", ""],
  ["hb8", "k10b", "Nhấn đỏ trên xanh nửa đêm – xanh da trời", "xanh dương tin cậy, một điểm nóng", "#091223 #64B0D2 #EE2724", "#091223", "#64B0D2", "#EE2724", ""],
  ["hb16", "k10b", "Nhấn hồng sen trên xanh da trời – trắng", "xanh dương tin cậy, một điểm nóng", "#10A3D9 #FFFFFF #CD2294", "#10A3D9", "#FFFFFF", "#CD2294", ""],
  ["hb18", "k10b", "Nhấn hồng sen trên xanh hoàng gia – trắng", "xanh dương tin cậy, một điểm nóng", "#0D2F89 #FBFFFE #F482CA", "#0D2F89", "#FBFFFE", "#F482CA", ""],
  ["hb19", "k10b", "Nhấn san hô trên xanh phấn – xanh nửa đêm", "xanh dương tin cậy, một điểm nóng", "#B8E3EA #032C40 #F16071", "#B8E3EA", "#032C40", "#F16071", ""],
  ["hb21", "k10b", "Nhấn đỏ trên đen – xanh phấn", "xanh dương tin cậy, một điểm nóng", "#090401 #B8E2F2 #CF0020", "#090401", "#B8E2F2", "#CF0020", ""],
  ["hb24", "k10b", "Nhấn hồng tím trên xám sương – xanh than", "xanh dương tin cậy, một điểm nóng", "#DEF7FB #04214D #ED4B7A", "#DEF7FB", "#04214D", "#ED4B7A", ""],
  ["hb28", "k10b", "Nhấn đỏ trên xanh thép – trắng", "xanh dương tin cậy, một điểm nóng", "#0EA2FA #FDFDFF #E21804", "#0EA2FA", "#FDFDFF", "#E21804", ""],
  ["hb35", "k10b", "Nhấn đỏ trên xanh nửa đêm – xanh da trời", "xanh dương tin cậy, một điểm nóng", "#06213C #68A0C3 #DB1B34", "#06213C", "#68A0C3", "#DB1B34", ""],
  ["hb30", "k10b", "Nhấn xanh lá trên xanh hoàng gia – xanh lơ", "xanh dương tin cậy, một điểm nóng", "#0641A7 #10E8F7 #8BFF83", "#0641A7", "#10E8F7", "#8BFF83", ""],
  ["hb2", "k10b", "Nhấn cam trên than chì – ngà", "thiên nhiên, xanh lá, đất", "#013230 #F3EBDD #FF6A1F", "#013230", "#F3EBDD", "#FF6A1F", ""],
  ["hb9", "k10b", "Nhấn xanh chanh trên đỏ – xanh rừng", "thiên nhiên, xanh lá, đất", "#ED480E #086948 #DFFF59", "#ED480E", "#086948", "#DFFF59", ""],
  ["hb22", "k10b", "Nhấn xanh chanh trên đỏ – xanh rừng", "thiên nhiên, xanh lá, đất", "#EA4204 #06623D #E1FF53", "#EA4204", "#06623D", "#E1FF53", ""],
  ["hb25", "k10b", "Nhấn xanh chanh trên xanh lá – xanh rừng", "thiên nhiên, xanh lá, đất", "#0CC752 #30572B #ECF665", "#0CC752", "#30572B", "#ECF665", ""],
  ["hb34", "k10b", "Nhấn cam trên xanh rừng – ngọc lục bảo", "thiên nhiên, xanh lá, đất", "#04311C #0FCB6D #FF6A1F", "#04311C", "#0FCB6D", "#FF6A1F", ""],
  ["hb12", "k10b", "Nhấn cam trên sô-cô-la – cát", "thiên nhiên, xanh lá, đất", "#503C24 #F3DB9B #D57D24", "#503C24", "#F3DB9B", "#D57D24", ""],
  ["hb6", "k10b", "Nhấn nâu đỏ trên xám – be", "cao cấp, ấm, cổ điển", "#A5A79A #E6D3B5 #510207", "#A5A79A", "#E6D3B5", "#510207", ""],
  ["hb14", "k10b", "Nhấn vàng mù tạt trên xám sương – mận", "cao cấp, ấm, cổ điển", "#E5E4E0 #370832 #E2AF06", "#E5E4E0", "#370832", "#E2AF06", ""],
  ["hb15", "k10b", "Nhấn xám sương trên nâu – xám sương", "cao cấp, ấm, cổ điển", "#6D4C39 #DCE4E7 #E5DEEE", "#6D4C39", "#DCE4E7", "#E5DEEE", ""],
  ["hb20", "k10b", "Nhấn vàng trên kem – đỏ đô", "cao cấp, ấm, cổ điển", "#FAF0D7 #6B0729 #F8CC13", "#FAF0D7", "#6B0729", "#F8CC13", ""],
  ["hb27", "k10b", "Nhấn xanh nửa đêm trên đỏ thẫm – be", "cao cấp, ấm, cổ điển", "#A72D37 #F0E8DB #1A2841", "#A72D37", "#F0E8DB", "#1A2841", ""],
  ["hb5", "k10b", "Nhấn đỏ trên oải hương – mận", "cao cấp, ấm, cổ điển", "#E3A7DD #3B0046 #F04E0D", "#E3A7DD", "#3B0046", "#F04E0D", ""],
  ["hb29", "k10b", "Nhấn xanh chanh trên đỏ – trắng", "vui tươi, trẻ, Gen Z", "#DF190E #FDFDFF #C8FF0B", "#DF190E", "#FDFDFF", "#C8FF0B", ""],
  ["hb33", "k10b", "Nhấn vàng trên hồng tím – hồng phấn", "vui tươi, trẻ, Gen Z", "#BC164D #FFD0DF #FFE164", "#BC164D", "#FFD0DF", "#FFE164", ""],
  ["tet1","tet","Đỏ vàng ngày Tết","may mắn, khai trương","#C11F26 #F9D00F #7A1214 #FFE9B8 #E8742A","#FFE9B8","#C11F26","#F9D00F","#7A1214"],
  ["tet2","tet","Đỏ đô vàng Tết","nền tối, trang trọng","#3D0709 #C11F26 #F9D00F #FFE9B8 #E8742A","#3D0709","#C11F26","#F9D00F","#FFE9B8"],
];
export const BO_MAU = KHO.map(([id, nhom, ten, mo, cols, c60, c30, c10, ink]) => ({ id, nhom, ten, mo, cols: cols.split(' '), c60, c30, c10, ink })); const TRA = new Map(BO_MAU.map((b) => [b.id, b])); export const timBo = (id) => TRA.get(id);

// ---------- gợi ý theo lời nói (cùng bảng từ khoá với hub, so trên chữ đã bỏ dấu) ----------
const TONG = [
  ["Tết · may mắn", /\b(tet|li xi|nam moi|khai truong|le hoi|phao hoa|mua xuan|may man|giao thua|trung thu)\b/g, ["tet1", "tet2"]],
  ["Tiền · đầu tư", /\b(tien|dau tu|tai chinh|chung khoan|co phieu|lai suat|ngan hang|tiet kiem|kinh doanh|doanh thu|loi nhuan|thu nhap|kiem tien|ban hang|crypto|vang)\b/g, ["k93", "k70", "k82"]],
  ["Công nghệ · AI", /\b(cong nghe|ai|tri tue nhan tao|phan mem|app|ung dung|code|lap trinh|may tinh|dien thoai|robot|chatgpt|claude|gemini|internet|du lieu|blender|3d|hub|website|web|prompt|cpu|gpu|card do hoa)\b/g, ["fa110", "fa108", "k95", "k85", "k93", "k70"]],
  ["Ẩm thực · quán xá", /\b(an|mon|quan|nau|bep|ca phe|tra sua|banh|pho|com|bun|am thuc|ngon|nha hang|mon an|do an)\b/g, ["fa103", "fa113", "k73", "k86", "k91"]],
  ["Làm đẹp · nữ tính", /\b(lam dep|my pham|duong da|son moi|thoi trang|vay|trang diem|toc|nail|nuoc hoa|spa)\b/g, ["fa107", "fa218", "k89", "k99", "k78"]],
  ["Trẻ em · vui tươi", /\b(tre em|be|con nit|mam non|do choi|hoat hinh|hoc sinh|thieu nhi|meo|cun|thu cung)\b/g, ["fa217", "fa102", "fa111", "k87", "k74", "k88"]],
  ["Sức khoẻ · thư giãn", /\b(suc khoe|benh|bac si|thuoc|y te|thien|giac ngu|dinh duong|tap luyen|yoga|chua benh|tri lieu)\b/g, ["fa110", "fa104", "k90", "k100", "k80"]],
  ["Thiên nhiên · nông sản", /\b(cay|rung|nong san|vuon|moi truong|thien nhien|trong trot|nong nghiep|lua|hoa|la)\b/g, ["fa216", "fa105", "fa217", "k94", "k91", "k88"]],
  ["Du lịch · mùa hè", /\b(du lich|bien|dao|mua he|nghi duong|khach san|chuyen bay|phuot|resort|check in)\b/g, ["fa104", "fa204", "k72", "k90", "k97"]],
  ["Sang trọng · cao cấp", /\b(sang trong|cao cap|luxury|bat dong san|biet thu|can ho|kim cuong|thuong luu|vip|dang cap)\b/g, ["fa205", "fa219", "fa207", "k77", "k75", "k93"]],
  ["Tâm sự · chữa lành", /\b(tam su|chua lanh|ky niem|ngay xua|tuoi tho|nho|buon|co don|me|cha|gia dinh|tinh yeu|hanh phuc|nuoc mat|xuc dong)\b/g, ["fa113", "fa202", "fa107", "k84", "k71", "k73"]],
  ["Bí ẩn · kinh dị", /\b(ma|kinh di|bi an|vu an|sat nhan|toi pham|am anh|so hai|ma quai|lua dao|bi mat)\b/g, ["fa205", "fa211", "k98", "k85"]],
  ["Năng lượng · trẻ trung", /\b(the thao|bong da|gym|chay bo|nang luong|gen z|trend|viral|nhay|game|esport|thu thach)\b/g, ["fa201", "fa106", "fa208", "k97", "k96", "k86"]],
  ["Kiến thức · hướng dẫn", /\b(huong dan|cach|meo|buoc|hoc|bai hoc|kien thuc|giai thich|tai sao|vi sao|bi quyet|phan|phong cach)\b/g, ["fa101", "fa210", "k96", "k93"]],
  ["Lịch sử · truyền thống", /\b(lich su|trieu dai|vua|chien tranh|truyen thong|dan gian|co xua|di tich|van hoa|ong ba)\b/g, ["fa207", "fa215", "fa209", "fa112", "k79", "k73", "k71"]],
  ["Tin tức · cảnh báo", /\b(tin tuc|thoi su|chinh sach|luat|canh bao|nguy hiem|khan cap|bao chi|su co)\b/g, ["fa206", "k82", "k98"]],
  ["Giải trí · đêm", /\b(am nhac|bai hat|concert|tiec|phim|su kien|dem|le hoi am nhac|dj)\b/g, ["fa108", "fa219", "k85", "k76", "k95"]],
];
const GIONG = new Set("là mã mà má mạ hoá hóa hoạ họa hoà hòa hoả hỏa quan quân quản quần quận vừa vựa nhỏ nhờ nhó buôn đem biến biên đạo đào dao vâng văng ấn án ẩn lừa lụa lùa phố phổ tiện tiên tiến tiễn rung rụng cay cày mẻ mẹt chả mòn mỏn nâu thiên bẻ".split(' ')); // bỏ dấu xong trùng từ khoá nhưng nghĩa khác
const APP = ['etax', 'zalo', 'facebook', 'youtube', 'tiktok', 'shopee', 'momo', 'telegram', 'claude'];
const boDau = (s) => String(s || '').normalize('NFC').toLowerCase().replace(/\p{L}+/gu, (w) => (GIONG.has(w) ? '_' : w)).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
/** Đọc tên video và lời nói → [{bo, vi: lý do}], hợp nhất đứng đầu. Lời không rõ chủ đề thì trả mảng rỗng. */
export function goiYBo(ten, loi) {
  const a = boDau(ten), b = boDau(loi), dem = (s, rx) => (s.match(rx) || []).length, ra = [], them = (bo, vi) => { if (!ra.some((x) => x.bo === bo)) ra.push({ bo, vi }); };
  for (const x of APP) if (new RegExp(`\\b${x}\\b`).test(a)) them('app-' + x, 'Tên video nhắc ' + TRA.get('app-' + x).ten.split(' ').pop());
  const T = TONG.map(([ten, rx, bo]) => ({ ten, bo, n: dem(a, rx) * 3 + dem(b, rx) })).filter((x) => x.n >= 2).sort((x, y) => y.n - x.n).slice(0, 2); T.forEach((t, i) => t.bo.slice(0, i ? 1 : 3).forEach((x) => them(x, t.ten))); return ra.slice(0, 5);
}

// ---------- đổi bộ màu thành màu cho từng vai chữ ----------
const kep = (x) => Math.max(0, Math.min(1, x)), rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), hex = (a) => '#' + a.map((v) => Math.round(kep(v) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
const sang = (h) => { const [r, g, b] = rgb(h); return Math.sqrt(.299 * r * r + .587 * g * g + .114 * b * b); };
const tuyen = (h) => rgb(h).map((c) => (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)), lum = (h) => { const [r, g, b] = tuyen(h); return .2126 * r + .7152 * g + .0722 * b; };
export const tuongPhan = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const lab = (h) => { const [r, g, b] = tuyen(h), l = Math.cbrt(.4122 * r + .5363 * g + .0515 * b), m = Math.cbrt(.2119 * r + .6807 * g + .1074 * b), s = Math.cbrt(.0883 * r + .2817 * g + .63 * b); return [.2105 * l + .7936 * m - .0041 * s, 1.978 * l - 2.4286 * m + .4506 * s, .0259 * l + .7828 * m - .8087 * s]; };
export const cachMau = (a, b) => { const x = lab(a), y = lab(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); }; const ruc = (h) => { const [, a, b] = lab(h); return Math.hypot(a, b); };
function hsl(h) { const [r, g, b] = rgb(h), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (!d) return [0, 0, l]; return [(M === r ? (g - b) / d + 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) % 6 / 6, d / (1 - Math.abs(2 * l - 1)), l]; }
const tuHsl = (h, s, l) => { const a = s * Math.min(l, 1 - l); return hex([0, 8, 4].map((n) => { const k = (n + h * 12) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); })); };
const nang = (c) => { const [h, s, l] = hsl(c), dich = (h < .06 || h > .94) ? .54 : .62; let x = c, L = l; while (sang(x) < dich && L < .97) { L += .01; x = tuHsl(h, s, L); } return x; }; // đỏ giữ đậm, không ngả hồng
const ha = (c, dich = .405) => { const [h, s, l] = hsl(c); let x = c, L = l; while (sang(x) > dich && L > .03) { L -= .01; x = tuHsl(h, s, L); } return x; };
const pha = (c, k) => hex(rgb(c).map((v) => v + (1 - v) * k)); const nho = new Map();
/** → {toi: {t, v, d}, sang: {t, v, d}, dai: [màu dải, màu chữ trên dải], nen: màu hộp nền, vien: màu viền neon}. toi = chữ trên video thường, sang = chữ trên nền sáng. */
export function vaiBo(id) {
  if (nho.has(id)) return nho.get(id); const b = TRA.get(id); if (!b) return null; const C = [...new Set([b.c10, b.c30, ...b.cols, b.c60, b.ink].filter(Boolean))], theoSang = [...C].sort((x, y) => sang(x) - sang(y));
  let t = theoSang[theoSang.length - 1]; if (ruc(t) > .05) t = pha(t, .8); while (sang(t) < .93) t = pha(t, .15); const den = theoSang[0], toi0 = sang(den) < .3 ? den : '#1B1E22';
  const chon = (sua, nen) => { const X = C.filter((c) => ruc(c) > .045).map((c) => [c, sua(c)]).filter(([, x]) => cachMau(x, nen) > .1); if (!X.length) return null; const A = X.find(([c]) => c === b.c10) || X.sort((p, q) => ruc(q[0]) - ruc(p[0]))[0]; const B = X.filter(([, x]) => cachMau(x, A[1]) > .12).sort((p, q) => (q[0] === b.c30) - (p[0] === b.c30) || cachMau(q[1], A[1]) - cachMau(p[1], A[1]))[0]; return { t: nen, v: A[1], d: B ? B[1] : nen, goc: A[0] }; };
  const T = chon(nang, t) || { t: '#CFD2D6', v: '#FFFFFF', d: '#FFFFFF' }, S = chon(ha, toi0) || { t: '#4A4E54', v: '#111315', d: '#111315' }; const hopChu = (n) => [t, toi0, '#FFFFFF', '#111315'].find((x) => tuongPhan(x, n) >= 4.5); let dai = T.goc || den; while (!hopChu(dai)) dai = ha(dai, sang(dai) - .01);
  const nenC = [b.c60, b.c30, ...b.cols].find((c) => sang(c) < .42 && ruc(c) > .02) || ha(T.goc ? b.c30 : den, .3); const kq = { toi: { t: T.t, v: T.v, d: T.d }, sang: { t: S.t, v: S.v, d: S.d }, dai: [dai, hopChu(dai)], nen: ha(nenC, .32), vien: T.v }; while ('tvd'.split('').some((r) => tuongPhan(T[r], kq.nen) < 3.6) && sang(kq.nen) > .05) kq.nen = ha(kq.nen, sang(kq.nen) - .01); nho.set(id, kq); return kq;
}
/** Tô lại một câu đã dàn. Mỗi mảnh giữ vai trò của nó trong mẫu: chữ phụ → t, cụm to → d, viết tay → v; câu không có viết tay và không có dải thì cụm to nhận màu nhấn. */
export function toBo(id, kq, V, o) {
  const M = vaiBo(id); if (!M) return; const K = o.nenSang ? M.sang : M.toi, s = JSON.stringify, mt = s(V.t.mau), cu = new Map(), vai = new Map(), { manh, tri } = kq;
  if (kq.dang === 'Z') { const ch = manh.filter((q) => q.vai !== 'v' && !q.trenDai), to = ch.reduce((a, q) => (!a || q.c > a.c ? q : a), null); for (const q of manh) vai.set(q, q.vai === 'v' ? 'v' : to && s(q.mau) === s(to.mau) && q.c >= to.c * .8 ? 'd' : 't'); }
  else for (const q of manh) vai.set(q, q.vai === 't' || q.vai === 'm' || (s(q.mau) === mt && s(V[q.vai].mau) !== mt) ? 't' : q.vai);
  const nhan = tri.some((q) => q.loai === 'dai') || manh.some((q) => vai.get(q) === 'v'), tay = (q) => o.mauChu?.[q.vai === 'm' ? 't' : q.vai];
  for (const q of manh) { const g = s(q.mau), r = vai.get(q); if (o.nenSang && !q.trenDai) q.toi = 1; if (q.trenDai) q.mau = M.dai[1]; else if (!tay(q)) q.mau = r === 'd' && !nhan ? K.v : K[r]; if (!q.trenDai) cu.set(g, q.mau); }
  for (const q of tri) { if (o.nenSang) q.toi = 1; q.mau = q.loai === 'dai' ? M.dai[0] : cu.get(s(q.mau)) || K.t; }
}
/** Màu hộp nền và màu nhãn phần: theo bộ màu, trừ khi người dùng tự chọn sau đó. */
export const mauHop = (k, nen) => { const M = k.bo && !k.nenTay && vaiBo(k.bo); return M ? (nen === 'neon' || nen === 'goc' ? M.vien : M.nen) : k.mauNen || '#2F7CF6'; };
export const mauNhanCua = (k) => { const M = k.bo && !k.nhanTay && vaiBo(k.bo); return M ? M.dai[0] : k.mauNhan || '#D5432B'; };
