# Báo cáo đối chiếu sản phẩm web với Catalog Trung Tín

Ngày kiểm tra: 01/12/2026
Nguồn so sánh: `CATALOG TRUNG TÍN.pdf` (23 trang đôi, 45 trang sản phẩm) và `src/data/products.json` (365 sản phẩm).

Hai file chi tiết đi kèm (mở bằng Excel):
- `1-doi-chieu-san-pham-web.csv`: 365 dòng, mỗi sản phẩm web một dòng, gồm mã catalog đề xuất, mức khớp, ghi chú lỗi và đề xuất xử lý.
- `2-catalog-trung-tin.csv`: 539 dòng, toàn bộ catalog đã chép lại (mã, tên, kích thước, nhóm, trang), có cột cho biết mã nào đã có hoặc còn thiếu trên web.

---

## 1. Kết luận chính

1. **Mã sản phẩm trên web không phải mã catalog.** Web đang dùng `TT-001` … `TT-371`. Đây là số thứ tự do commit `8ea907b` tự sinh lại. Catalog dùng `TT 01` … `TT 539`. Hai hệ mã trùng tiền tố "TT" nhưng không trùng nghĩa: `TT-001` trên web là "Tủ Bếp 01", còn `TT 01` trong catalog là "Giá đồ chơi 2 khoang 5 tầng".
2. **Tên và danh sách sản phẩm web lấy từ nguồn khác catalog.** Dữ liệu hiện tại đến từ các file Excel nội bộ (ảnh `cat_xlsx_img_*`, `dcnt_img_*`, `vdtc_img_*`). Phiên bản đầu của web (commit `03d9c4d`, 261 sản phẩm) từng dùng đúng mã catalog, nhưng commit `46c0b60` đã thay toàn bộ.
3. **Mức trùng giữa web và catalog thấp.** Có 110/365 sản phẩm web được xác định là cùng mẫu với một sản phẩm catalog, tương ứng **88/539 mã catalog (16%)**. Còn **451 mã catalog chưa có trên web**.
4. **Dữ liệu web có nhiều lỗi nội bộ:** ảnh không khớp tên, ảnh lệch dòng, ảnh dùng chung, tên trùng, thiếu ảnh (chi tiết ở mục 3).

## 2. Đối chiếu tổng quan

### 2.1 Theo sản phẩm web (365)

| Mức khớp với catalog | Số SP | Ý nghĩa |
|---|---:|---|
| Khớp chắc chắn | 23 | Cùng mẫu, ảnh web và ảnh catalog rõ là một sản phẩm |
| Khớp khả năng cao | 87 | Cùng kết cấu, khác màu, góc chụp hoặc kích thước nhỏ. **Nên có người duyệt bằng mắt** |
| Cùng loại, khác mẫu | 84 | Ví dụ cùng là kệ 3 tầng nhưng khác bố cục. **Không** gán mã catalog |
| Không có trong catalog | 110 | Mẫu mới hoặc ngoài catalog (kệ chủ đề, nhà chơi 3D đời mới, …) |
| Web không có ảnh | 61 | Không thể so mẫu. Một số có gợi ý theo tên trong cột ghi chú |

Trong 110 sản phẩm khớp:
- 66 sản phẩm khớp một-một với một mã catalog, có thể đổi mã và tên ngay.
- 44 sản phẩm ghép theo cặp: hai sản phẩm web cùng khớp một mã catalog, thường do dùng chung một ảnh. Có 22 mã catalog bị tranh chấp như vậy, ví dụ TT 11, TT 78, TT 187, TT 201, TT 204, TT 224, TT 235–246, TT 258, TT 290–294, TT 339.

### 2.2 Theo nhóm catalog (539)

| Nhóm catalog | Số mã | Đã có trên web | Thiếu |
|---|---:|---:|---:|
| Thiết bị nội thất phòng học (tr. 3–18) | 193 | 31 | 162 |
| Thiết bị đồ chơi ngoài trời (tr. 19–32) | 170 | 57 | 113 |
| Thiết bị chăm sóc nuôi dưỡng – bếp (tr. 33–36) | 47 | 0 | 47 |
| Thiết bị nội thất văn phòng (tr. 37–39) | 32 | 0 | 32 |
| Giao thông – vườn cổ tích – môi trường (tr. 40–41) | 26 | 0 | 26 |
| Thiết bị dạy học – đồ chơi – học liệu (tr. 42–47) | 71 | 0 | 71 |
| **Tổng** | **539** | **88** | **451** |

Bốn nhóm cuối hoàn toàn trống trên web. Danh mục "Thiết bị nội thất văn phòng" và "Giao thông & Vườn cổ tích" đang có 0 sản phẩm. Danh mục "Thiết bị chăm sóc nuôi dưỡng" chỉ chứa 5 tủ bếp **đồ chơi**, không phải thiết bị bếp như trong catalog.

## 3. Lỗi dữ liệu trên web

### 3.1 Ảnh sai hoặc lệch so với tên (nghiêm trọng nhất)
- **Từ khoảng TT-326 đến TT-371, ảnh và tên bị lệch dòng.** Ví dụ: "MÂM QUAY 9 CON GIỐNG" (TT-371) hiện ảnh con sâu có bánh xe, tức là ảnh của "Tàu hỏa bánh xe". "THÚ NHÚN CON SÂU" (TT-358) hiện ảnh mặt tiền cửa hàng. "THÚ NHÚN CON TÊ GIÁC" (TT-360) hiện ảnh bộ vận động.
- **Nhóm nhà chơi TT-160…177 cũng lệch.** Ví dụ: "Nhà 3 khối cầu trượt ống" chỉ có 1 tháp và không có ống, "6 khối mái lâu đài" là một bộ xích đu nhỏ.
- **Ảnh không phải sản phẩm:** TT-084 là ảnh tay cầm tấm gỗ, TT-055 là ảnh toàn cảnh thư viện, TT-056 "Kệ bán nguyệt" lại là ghế băng ngoài trời, TT-122 "Bàn lục giác" lại là một chiếc ghế, TT-070 là ảnh xưởng.
- TT-106 bị xoay ngang 90°. TT-081 là ảnh có nhãn thương hiệu nước ngoài.

### 3.2 Ảnh dùng chung
**34 file ảnh** đang được 2 sản phẩm khác nhau cùng dùng. Phần lớn các cặp này là một sản phẩm thật bị nhân đôi.
- Nhà chơi: TT-161/214, 162/210, 166/253, 167/242, 168/243, 169/245, 170/258, 171/248, 172/251, 173/249, 174/250, 175/252, 176/254, 177/256, 180/211, 183/199, 185/257, 195/246.
- Thể chất, thú nhún: TT-260/301, 261/306, 265/282, 267/302, 269/294, 270/303, 271/291, 290/305, 296/308, 309/320, 312/325, 313/324.
- Nội thất: TT-140/141, 145/146, 147/148, 153/154 (trùng nội dung file, khác tên file).

### 3.3 Tên sai chính tả hoặc trùng
- Chính tả: "Gía" (17 SP, đúng là "Giá"), "Tủ ý tế" (TT-027, 028), "Sè 14 / Sè 16" (TT-258, 259, lỗi font), "ỖNG CHUI" (TT-350), tên viết thường đầu câu (TT-004, 046). Cách viết HOA/thường cũng không thống nhất giữa các nhóm.
- Tên trùng: "Bộ kệ mái nhà" (TT-026, 078, 093), "Bàn hình bông hoa" (TT-031, 041), "Bộ bàn lục lăng" (TT-042, 044), "Quầy bán hàng" (TT-131, 132), "Bàn gỗ mầm non" (TT-153, 155), "Bàn gỗ GV" (TT-154, 156), "Bộ thể chất số 9" (TT-268, 270), "Bộ thể chất số 10" (TT-269, 271), "Xích đu tàu hỏa" (TT-328, 356).
- Tên dạng "HỆ THỐNG VUI CHƠI SỐ xx" (TT-178…259) không mô tả sản phẩm, và phần lớn không có ảnh.

### 3.4 Thiếu hoặc sai thông tin khác
- **61 sản phẩm không có ảnh**, phần lớn thuộc dải "Hệ thống vui chơi" TT-179…238.
- Mã nhảy cóc, thiếu TT-049…052, TT-091, TT-134.
- **Sai danh mục:** 49 sản phẩm ngoài trời (hệ thống vui chơi, thang leo, vách leo, ống chui) đang nằm trong "Nội thất phòng học". Tủ bếp đồ chơi đang nằm trong "Chăm sóc nuôi dưỡng".
- Thông số kỹ thuật là văn mẫu dùng chung: chất liệu "Gỗ tự nhiên / Thép sơn tĩnh điện / Nhựa LDPE" cho mọi sản phẩm, bảo hành "12–24 tháng". Trường "Kích thước" nhiều chỗ chứa lẫn đoạn mô tả vật liệu.
- Kích thước web khác catalog ở nhiều SP đã khớp mẫu, ví dụ TT-028 có C80 trên web nhưng C110 trong catalog. Khi chuyển sang mã catalog thì nên lấy kích thước theo catalog.

### 3.5 Lưu ý về chính catalog (giữ nguyên khi nhập, nhưng nên biết)
- Trang 10 in nhầm mã "TT 194" cho "Giá đồ chơi con gà". Đúng ra là **TT 94**, vì TT 194 thật nằm ở trang 19. Trong file CSV đã ghi là TT 94.
- Một số lỗi in trong tên: "Bộ dèn tín hiệu" (TT 443, 444), "Bộ thế chất số 1" (TT 320), "Cột ném bống rổ" (TT 358), "Xà du vòng" (TT 342), "giày déo" (TT 177), "Gương, giống múa" (TT 193). Cần chốt là sửa chính tả hay giữ nguyên văn catalog.
- Catalog dùng chung một ảnh cho TT 78 và TT 88.

## 4. Kế hoạch điều chỉnh

**Nguyên tắc:** mã và tên lấy theo catalog. Ảnh giữ ảnh web vì nét hơn, nhưng chỉ khi ảnh đúng sản phẩm. Kích thước lấy theo catalog.

### Bước 0. Chốt phương án (cần anh/chị quyết định)
- **A. Web chỉ bán đúng hàng trong catalog Trung Tín:** 539 mã. Sản phẩm web nằm ngoài catalog sẽ bị ẩn.
- **B. Catalog làm lõi, giữ thêm hàng ngoài catalog:** 539 mã catalog, cộng các sản phẩm web ngoài catalog được đặt dải mã riêng không đụng `TT xx` (ví dụ `PAM-001`), để không bị nhầm với mã catalog. *(Đề xuất)*
- Định dạng mã hiển thị: `TT 01` đúng như catalog, hay `TT-01` / `TT-001`. Nên dùng đúng chuỗi in trên catalog để khách tra cứu được.

### Bước 1. Duyệt bảng đối chiếu (0,5–1 ngày, người làm)
Mở `1-doi-chieu-san-pham-web.csv` và lọc theo cột "Mức khớp":
- 87 dòng "Khớp khả năng cao": xác nhận hoặc bác bỏ.
- 22 cặp "Trùng mã catalog với": chọn sản phẩm giữ mã. Bản còn lại gộp hoặc ẩn.
- 61 dòng "Web không có ảnh": quyết định bổ sung ảnh hoặc ẩn.

### Bước 2. Sửa dữ liệu sản phẩm đã khớp (tự động bằng script sau khi duyệt)
Với khoảng 88 sản phẩm khớp:
- Đổi `code` sang mã catalog. Đổi `name` sang tên catalog. Cập nhật `slug` và `id`. Đặt `Kích thước` theo catalog.
- Giữ ảnh web nếu đúng sản phẩm.
- Sửa lại `description`, `summary` và `specifications` cho khớp tên và kích thước mới.
- Thêm redirect từ slug cũ sang slug mới để không gãy link đã chia sẻ hoặc đã được index.

### Bước 3. Sửa ảnh sai (người làm + script)
- Gán lại ảnh cho dải lệch TT-160…177 và TT-326…371. Nhiều ảnh đúng nằm cách vài dòng, ví dụ ảnh "Tàu hỏa bánh xe" đang nằm ở TT-371. Báo cáo chi tiết từng dòng có trong cột ghi chú.
- Gỡ ảnh không phải sản phẩm (TT-055, 056, 070, 084, 122, 358). Xoay lại TT-106.
- Xử lý 34 ảnh dùng chung theo kết quả Bước 1.

### Bước 4. Bổ sung 451 mã catalog còn thiếu
- Nhập mã, tên, kích thước và nhóm từ `2-catalog-trung-tin.csv`, dữ liệu đã chép đủ.
- Ảnh: trước mắt cắt sạch từ PDF catalog, mỗi ô một ảnh (ảnh mờ hơn, có gắn cờ "cần ảnh đẹp"), sau đó thay dần bằng ảnh thật. Bộ ảnh `tt-*.jpg` cũ trong `public/products/catalog` (491 file, từ phiên bản đầu) **không dùng được**: ảnh cắt lẹm chữ và viền, tên file không khớp mã (ví dụ `tt-129.jpg` thực ra chứa TT 126 và một ô khác).
- Ưu tiên theo thứ tự: nhóm dạy học – học liệu (71), chăm sóc nuôi dưỡng – bếp (47), văn phòng (32), giao thông – vườn cổ tích (26), sau đó phần còn thiếu của nội thất phòng học và đồ chơi ngoài trời.

### Bước 5. Danh mục
- Sắp lại danh mục web theo 6 nhóm catalog, có thể thêm cấp con giống mục lục catalog (Giá kệ gỗ thông, Bàn ghế, Gỗ MDF, …, Bộ thể chất – Gym, Thiết bị bếp).
- Chuyển 49 SP ngoài trời đang nằm nhầm trong "Nội thất phòng học", và 5 tủ bếp đồ chơi.

### Bước 6. Làm sạch và kiểm tra lại
- Chuẩn hóa chính tả ("Gía" → "Giá", …) với các sản phẩm ngoài catalog.
- Chạy script kiểm tra: không trùng mã, không trùng ảnh, mọi mã `TT xx` đều có trong catalog, mọi sản phẩm đều có ảnh.
- Chạy lại đối chiếu sau khi sửa, mục tiêu 539/539 mã catalog có trên web.

## 5. Đã thực hiện (phương án B, 01/12/2026)

Script: `scripts/migrate-catalog.py`. Script đọc `products.json` gốc từ commit `cdad88d` nên chạy lại được nhiều lần. Mọi quyết định ghép mẫu, bỏ và đặt tên đều ghi trong script. Chi tiết từng sản phẩm cũ có trong `3-ket-qua-chuyen-doi.csv`.

**Cập nhật 01/12/2026:** nhóm đồ chơi ngoài trời đã được nhập lại từ hai bảng giá nhà cung cấp "Bảng giá các bộ ĐCNT / VDTC 01-04-2026". Hai file này có đủ ảnh và ảnh khớp đúng tên. Dữ liệu đã trích nằm ở `data/ncc.json`, ảnh ở `public/products/ncc/`. Các cặp đã ghép catalog theo ảnh trước đó được chuyển sang ảnh mới (57 cặp). Ngoài ra ghép thêm DC088 → TT 207.

**Kết quả: 805 sản phẩm**
- **539 mã catalog `TT 01`…`TT 539`**, mã, tên và kích thước đúng theo catalog.
  - 31 mã dùng ảnh web nội thất.
  - 58 mã dùng ảnh nhà cung cấp.
  - 450 mã dùng ảnh cắt từ PDF catalog (`public/products/trung-tin/tt-xxx.jpg`).
- **266 hàng riêng mã `PAM-001`…`PAM-266`**:
  - 111 sản phẩm nội thất, lấy từ web cũ;
  - 155 sản phẩm đồ chơi ngoài trời, lấy từ hai bảng giá, có mô tả kỹ thuật bản mầm non và bản tiểu học.
  - Tên hàng riêng trùng tên catalog mà khác mẫu được thêm "(mẫu 2)".
- **8 sản phẩm nội thất web cũ bị bỏ**, do trùng hoặc không ảnh mà catalog đã có mẫu. Các sản phẩm "Hệ thống vui chơi số xx" trước đây bị bỏ vì không có ảnh, nay đã được khôi phục kèm ảnh.
- **Không đưa giá nhập** trong bảng giá nhà cung cấp lên web.
- **Chuyển hướng:** cả 365 đường dẫn cũ đều chuyển hướng vĩnh viễn (308) sang trang mới, hoặc sang danh mục nếu sản phẩm bị bỏ. Danh sách nằm ở `src/data/product-redirects.json`.
- **Danh mục:** thêm 12 danh mục con theo mục lục catalog, ảnh đại diện danh mục lấy theo catalog. Các nhóm Văn phòng, Giao thông – vườn cổ tích, Dạy học – học liệu, Bếp nay đã có sản phẩm.
- **Sửa lỗi in trong tên catalog khi đưa lên web:** TT 94 (in nhầm thành 194), "đèn" (TT 443, 444), "thể chất" (TT 320), "bóng rổ" (TT 358), "Xà đu" (TT 342), "giày dép" (TT 177), "gióng múa" (TT 193).
- **Gỡ ảnh không đúng sản phẩm** ở 7 sản phẩm (TT-055, 056, 070, 084, 120, 122, 149 cũ). Hiện còn **10 hàng riêng nội thất chưa có ảnh**.
- **Admin:** trang thêm sản phẩm mới gợi ý mã `PAM-xxx` kế tiếp. Mã `TT xx` chỉ dùng cho hàng trong catalog.
- **Nội dung:** số liệu "260+ sản phẩm" trong nội dung trang được đổi thành "530+".

**Việc còn lại cho người duyệt:**
- 87 cặp ghép mức "khả năng cao": kiểm tra trên trang sản phẩm, ảnh web phải đúng mẫu catalog.
- 298 mã đang dùng ảnh catalog đã làm nét bằng AI; nên thay bằng ảnh gốc khi có (xem mục 5.1).

### 5.1 Ảnh thay thế cho mã catalog đang dùng ảnh cắt (01/12/2026)
- PDF catalog chỉ chứa mỗi trang một ảnh 1280×905 px (khoảng 150 px mỗi sản phẩm), nên ảnh cắt từ catalog luôn mờ.
- Đã soát toàn bộ 390 ảnh trong 3 file Excel ("SẢN PHẨM LÀM CATALOG.xlsx", bảng giá ĐCNT, bảng giá VDTC) với 450 mã đang dùng ảnh cắt. Tiêu chí: ảnh đúng sản phẩm theo tên và mã (đúng loại, số tầng/ô, hình dáng, số chỗ), không cần cùng tấm ảnh với catalog.
- **11 mã được thay ảnh Excel:** TT 08, 88, 189, 255, 261, 273, 282, 285, 289, 325, 337. Danh sách và lý do nằm trong `data/anh-thay-the.tsv`. Ảnh catalog được giữ làm ảnh phụ.
- **Loại 7 cặp:**
  - TT 126 và TT 142: ảnh là gỗ mộc, còn catalog là MDF sơn màu.
  - TT 05, 50, 51, 264, 272: ảnh đã thuộc mã catalog khác khớp hơn (TT 41, 10, 11, 265, 278).
- Ảnh Excel còn lại là mẫu khác hoặc đã được dùng. Nhóm bếp, văn phòng, giao thông – vườn cổ tích, dạy học – học liệu (176 mã) không có ảnh nào trong Excel. Muốn có ảnh nét cho các mã còn lại cần ảnh gốc từ Trung Tín.
- **34 mã lấy ảnh từ dochoitruongtin.com** (183 sản phẩm, 200 ảnh, cùng tiêu chí và đã duyệt bằng mắt từng cặp): TT 05, 76, 80, 86, 170, 311, 328, 365, 366, 369, 370, 371, 376, 384, 386, 387, 388, 397, 402, 404, 406, 407, 444, 471, 472, 478, 484, 501, 502, 506, 509, 510, 518, 530. Ảnh lưu ở `public/products/truongtin/`. Nguồn và đường dẫn trang gốc ghi trong `data/anh-thay-the.tsv`.
- **73 mã lấy ảnh từ các trang đại lý** (Tâm Phúc, Hà Huy, Phú Long, Sao Việt, Vạn Phúc; 4.780 sản phẩm). Nhiều ảnh trùng y hệt ảnh in trong catalog, chỉ là bản gốc lớn hơn. Chỉ dùng ảnh **không có logo hoặc chữ của trang khác**; mỗi ảnh đã được xem ở cỡ lớn. Ảnh lưu ở `public/products/daily/`; nguồn ghi trong `data/anh-thay-the.tsv`.
- **Không xóa logo trên ảnh của trang khác.** Có 52 mã tìm được ảnh đúng sản phẩm nhưng chỉ có bản gắn logo hoặc chữ của đại lý. Các mã này vẫn dùng ảnh catalog; danh sách kèm link nằm trong `data/anh-chi-co-ban-logo.tsv`, dùng được nếu xin phép đại lý hoặc có ảnh gốc từ Trung Tín.
- **34 mã lấy ảnh từ 9 trang đại lý khác** (Phúc Hưng, Xuất Khẩu, Ngọc Diệp, Đoàn Khang, Hoàng Hà, Hà Nội Edu, Siêu thị đồ chơi mầm non, Đồ chơi mầm non; 7.809 sản phẩm), cùng tiêu chí: đúng sản phẩm và không có logo hoặc chữ. Trang Nhật Minh (dochoinhatminh.com) chặn kết nối nên chưa lấy được; có khoảng 28 ứng viên ở trang này để thử lại sau.
- **Tổng cộng 152 mã đã có ảnh nét thay thế.**
- **298 mã còn lại: làm nét ảnh catalog bằng AI** (Real-ESRGAN x4plus, 02/12/2026). Ảnh được cắt lại từ ảnh gốc trong PDF (khoảng 150 px), phóng 4 lần rồi lưu ở `public/products/trung-tin-net/` (tối đa 1000 px). Ảnh AI làm ảnh chính, ảnh cắt gốc giữ làm ảnh phụ. Chi tiết nhỏ do AI vẽ thêm, nên khi có ảnh gốc từ Trung Tín thì thay vào `data/anh-thay-the.tsv` và chạy lại script.
- Bổ sung ảnh cho 10 hàng riêng nội thất chưa có ảnh.
- Mô tả chi tiết và chất liệu cho từng mã catalog. Hiện mô tả chỉ gồm mã, kích thước và nhóm.

## 6. Phương pháp và giới hạn
- PDF catalog không có lớp chữ. Toàn bộ 539 mã đã được đọc bằng mắt từ ảnh phóng to; các chỗ khó đọc đã kiểm tra lại bằng ảnh zoom. Mã liên tục từ TT 01 đến TT 539, không thiếu và không trùng (sau khi sửa lỗi in TT 94).
- Ảnh web là ảnh mới hoặc ảnh 3D, khác hoàn toàn ảnh catalog, nên không so khớp tự động được. Việc ghép mẫu dựa trên so sánh kết cấu bằng mắt (số tầng, số ô, mái, máng trượt, khung). Mức "khả năng cao" vẫn cần người duyệt lại.
- Mục 1–4 mô tả dữ liệu trước khi chuyển đổi. Phần đã sửa nằm ở mục 5.
