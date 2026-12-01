#!/usr/bin/env python3
"""
Chuyển dữ liệu sản phẩm sang chuẩn Catalog Trung Tín (phương án B).

- 539 mã catalog (TT 01 … TT 539): mã + tên + kích thước theo catalog.
  Ảnh: dùng ảnh web (nét hơn) nếu đã ghép được mẫu, nếu không thì dùng ảnh
  cắt từ PDF catalog (public/products/trung-tin/tt-xxx.jpg).
- Hàng ngoài catalog: giữ lại với mã riêng PAM-xxx.
- Sản phẩm web trùng lặp / không còn ý nghĩa: bỏ và redirect slug cũ.

Đầu vào: src/data/products.json (bản gốc lấy từ git, xem ORIGINAL_REF),
docs/doi-chieu-catalog/data/{catalog.json, match_*.tsv}.
Đầu ra: src/data/products.json, src/data/categories.json,
src/data/product-redirects.json, docs/doi-chieu-catalog/3-ket-qua-chuyen-doi.csv

Chạy:  python3 scripts/migrate-catalog.py
"""
import csv
import json
import re
import subprocess
import unicodedata
from collections import defaultdict, OrderedDict

ROOT = __file__.rsplit("/scripts/", 1)[0]
DATA = f"{ROOT}/docs/doi-chieu-catalog/data"
ORIGINAL_REF = "cdad88d"  # commit chứa products.json trước khi chuyển đổi

# ---------------------------------------------------------------- helpers

def slugify(s):
    s = s.replace("đ", "d").replace("Đ", "D")
    s = unicodedata.normalize("NFKD", s)
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = re.sub(r"[^a-zA-Z0-9]+", "-", s).strip("-").lower()
    return s


def cat_num(code):
    return int(re.search(r"\d+", code).group())


def tt(n):
    return f"TT {n:02d}"


def sentence_case(s):
    s = s.strip()
    if s.isupper():
        s = s.lower()
    return s[:1].upper() + s[1:]


def clean_name(s):
    s = sentence_case(s)
    s = re.sub(r"\bGía\b", "Giá", s)
    s = s.replace("Tủ ý tế", "Tủ y tế").replace("( ", "(").replace(" )", ")")
    return re.sub(r"\s+", " ", s)


# ---------------------------------------------------------------- inputs

orig = json.loads(subprocess.check_output(
    ["git", "show", f"{ORIGINAL_REF}:./src/data/products.json"], cwd=ROOT))
WEB = {p["code"]: p for p in orig}
catalog = json.load(open(f"{DATA}/catalog.json"))
for x in catalog:
    n = cat_num(x["code"])
    if n == 194 and x["page"] == "10":  # lỗi in trong catalog: TT 94 in thành TT 194
        n = 94
    x["n"] = n
CAT = {x["n"]: x for x in catalog}
assert len(CAT) == 539

# Lỗi in rõ ràng trong catalog -> sửa khi đưa lên web
CATALOG_NAME_FIXES = {
    443: ("dèn", "đèn"), 444: ("dèn", "đèn"),
    320: ("thế chất", "thể chất"),
    358: ("bống rổ", "bóng rổ"),
    342: ("Xà du", "Xà đu"),
    177: ("giày déo", "giày dép"),
    193: ("giống múa", "gióng múa"),
}
for n, (a, b) in CATALOG_NAME_FIXES.items():
    CAT[n]["name"] = CAT[n]["name"].replace(a, b)

MATCH = {}
for f in ["A1", "A2", "B", "C"]:
    for r in csv.reader(open(f"{DATA}/match_{f}.tsv"), delimiter="\t"):
        if r and r[0].startswith("#"):
            break
        if r and r[0].startswith("TT-"):
            r = (r + [""] * 6)[:6]
            MATCH[r[0]] = {"cat": cat_num(r[2]) if r[2] and r[4] in ("exact", "likely") else None,
                           "conf": r[4], "note": r[5]}

# ---------------------------------------------------------------- decisions
# Ghép web -> catalog (theo ảnh). Ghi đè / bổ sung so với kết quả đối chiếu:
MATCH_OVERRIDE = {
    # Thú nhún đế ống thép: cùng khuôn thân với catalog nhưng khác đế -> hàng riêng
    "TT-354": None, "TT-355": None, "TT-356": None, "TT-357": None,
    # Khung leo khác ảnh với TT-347 (đã giữ TT 339) -> hàng riêng
    "TT-363": None,
    # Hai sản phẩm phản / giá vẽ: chọn bản giống ảnh catalog nhất, bản kia thành hàng riêng
    "TT-063": None, "TT-100": None,
}

# Sản phẩm web bỏ đi -> redirect tới (mã web còn giữ | mã catalog | danh mục)
DROP = {
    # trùng ảnh / trùng mẫu
    "TT-106": ("cat", 11), "TT-146": ("cat", 78), "TT-361": ("cat", 258),
    "TT-214": ("web", "TT-161"), "TT-210": ("web", "TT-162"), "TT-248": ("web", "TT-171"),
    "TT-252": ("web", "TT-175"), "TT-211": ("web", "TT-180"), "TT-199": ("web", "TT-183"),
    "TT-265": ("cat", 291), "TT-269": ("cat", 317), "TT-271": ("cat", 270),
    "TT-290": ("cat", 334), "TT-296": ("cat", 252),
    "TT-301": ("cat", 308), "TT-302": ("cat", 308), "TT-303": ("cat", 308),
    "TT-306": ("web", "TT-261"), "TT-309": ("cat", 268), "TT-312": ("web", "TT-325"),
    "TT-313": ("web", "TT-324"),
    # không ảnh, đã có mẫu tương ứng trong catalog / trùng tên
    "TT-075": ("cat", 191), "TT-104": ("cat", 11), "TT-117": ("cat", 38),
    "TT-155": ("cat", 77), "TT-156": ("web", "TT-154"), "TT-093": ("danh-muc", "cat-noi-that-phong-hoc"),
    "TT-268": ("danh-muc", "cat-do-choi-ngoai-troi"), "TT-295": ("cat", 273), "TT-340": ("cat", 358),
    # ảnh không phải sản phẩm, tên không xác định được
    "TT-358": ("danh-muc", "cat-do-choi-ngoai-troi"),
}
# "HỆ THỐNG VUI CHƠI SỐ xx" không ảnh, không khớp catalog -> bỏ
for code, p in WEB.items():
    if p["name"].upper().startswith("HỆ THỐNG VUI CHƠI") and not p["thumbnail"] and code not in DROP:
        DROP[code] = ("danh-muc", "cat-do-choi-ngoai-troi")

# Hàng riêng: tên mới (ảnh và tên trên web bị lệch -> đặt tên theo đúng ảnh)
PAM_NAMES = {
    # nội thất
    "TT-063": "Phản bệt", "TT-100": "Giá vẽ 2 mặt bảng xanh",
    # tên trùng nhau trên web -> đánh số mẫu
    "TT-041": "Bàn hình bông hoa (mẫu 2)", "TT-044": "Bộ bàn lục lăng (mẫu 2)",
    "TT-132": "Quầy bán hàng (mẫu 2)",
    # nhà chơi liên hoàn
    "TT-160": "Nhà chơi 2 tháp mái chóp, cầu trượt xoắn và cầu sóng",
    "TT-161": "Nhà chơi 2 tháp mái nấm, ống chui và xích đu 2 ghế",
    "TT-162": "Nhà chơi 1 tháp mái nấm, cầu trượt kép",
    "TT-171": "Nhà chơi tháp hoa bướm, cầu trượt và 2 xích đu",
    "TT-175": "Nhà chơi 1 tháp, cầu trượt và thang xoắn",
    "TT-180": "Nhà chơi mái vương miện, ống cầu vồng và cầu trượt xoắn",
    "TT-183": "Nhà chơi 2 tháp mái lá và mái bọ rùa, 3 cầu trượt",
    "TT-213": "Nhà chơi liên hoàn vách cua, ốc sên và nhiều cầu trượt",
    "TT-225": "Nhà chơi liên hoàn 3 tháp mái màu, xích đu và cầu ống",
    "TT-228": "Nhà chơi tháp mái nấm, ống chui, cầu xoắn và vách leo",
    "TT-230": "Nhà chơi 2 tháp mái nấm và mái nhà, cầu xoắn, cầu ống",
    "TT-234": "Nhà chơi liên hoàn 3 tháp mái lá và mái hoa",
    "TT-236": "Bộ vận động trụ hoa, cầu trượt, bảng số và xà đơn",
    "TT-237": "Nhà chơi mái bạch tuộc, 3 cầu trượt",
    "TT-239": "Nhà chơi mái ô bạch tuộc, ống chui, cầu kép và cầu xoắn",
    # vận động, thú nhún, bập bênh
    "TT-260": "Bộ vận động ngoài trời số 1", "TT-261": "Bộ vận động ngoài trời số 2",
    "TT-262": "Bộ vận động ngoài trời số 3", "TT-263": "Bộ vận động ngoài trời số 4",
    "TT-264": "Bộ vận động ngoài trời số 5", "TT-266": "Bộ vận động ngoài trời số 7",
    "TT-267": "Bộ vận động ngoài trời số 8", "TT-270": "Bộ vận động ngoài trời số 9",
    "TT-273": "Bộ vận động ngoài trời số 12", "TT-274": "Bộ vận động ngoài trời số 13",
    "TT-275": "Bộ vận động ngoài trời số 14",
    "TT-277": "Đu quay 4 ghế có vô lăng",
    "TT-285": "Bập bênh trục giữa 2 cá ngựa",
    "TT-316": "Mâm quay 6 con giống (không sàn)",
    "TT-318": "Cầu trượt đôi có thang leo",
    "TT-321": "Bập bênh 2 ghế đơn", "TT-322": "Bập bênh 4 ghế đơn",
    "TT-324": "Bộ vận động liên hoàn", "TT-325": "Cầu thăng bằng treo",
    "TT-326": "Nhà chòi mái ngói màu", "TT-327": "Mâm quay đĩa 3 con giống",
    "TT-328": "Bập bênh khung cong 2 ghế đơn",
    "TT-331": "Vòm leo nhựa", "TT-332": "Trụ ống trượt",
    "TT-333": "Vòng thăng bằng cong có cột", "TT-334": "Khung leo lưới hình vòm",
    "TT-335": "Khung leo lục giác", "TT-336": "Bộ 2 khung xích đu và cầu trượt",
    "TT-337": "Khung leo hình học", "TT-338": "Bập bênh chữ thập 4 ghế",
    "TT-339": "Nhà chơi liên hoàn cầu trượt và vòm thang",
    "TT-341": "Khung bạt nhún kết hợp vách leo", "TT-342": "Ống chui ngắn",
    "TT-343": "Nhà chơi liên hoàn cây dừa và cầu trượt",
    "TT-344": "Thú nhún ngựa khớp nối",
    "TT-345": "Liên hoàn ống chui - leo núi - dao động",
    "TT-346": "Bập bênh cá heo 1 chỗ",
    "TT-348": "Thú nhún cá heo đế ống", "TT-349": "Thú nhún chó con đế ống",
    "TT-350": "Thú nhún con bò đế ống", "TT-351": "Thú nhún con sóc đế ống",
    "TT-352": "Thú nhún máy bay 1 chỗ đế ống", "TT-353": "Thú nhún cá ngựa đế ống",
    "TT-354": "Thú nhún con mèo đế ống", "TT-355": "Thú nhún con chó đế ống",
    "TT-356": "Thú nhún con chim đế ống", "TT-357": "Thú nhún con cá đế ống",
    "TT-359": "Thú nhún con sâu", "TT-360": "Bộ khung vận động có ống chui",
    "TT-362": "Vòm leo núi có cột", "TT-363": "Khung leo thang kết hợp vách leo núi",
    "TT-364": "Bập bênh trục giữa 2 con ngựa", "TT-365": "Vòm leo núi kết hợp lưới leo",
    "TT-366": "Bập bênh trục giữa 2 con tê giác", "TT-367": "Vách leo núi ghép mảnh",
    "TT-368": "Thú nhún hươu cao cổ", "TT-369": "Thú nhún con tê giác",
    "TT-370": "Thú nhún con trâu", "TT-371": "Tàu hỏa bánh xe",
}
# Hàng riêng mà tên bị đổi hẳn -> mô tả cũ (lấy từ Excel) không còn đúng, viết lại
RENAMED_DESCRIPTION = set(PAM_NAMES) - {"TT-063", "TT-321", "TT-322", "TT-324", "TT-325", "TT-345", "TT-316",
                                        "TT-041", "TT-044", "TT-132", "TT-100"}

# Ảnh web không phải sản phẩm / không khớp sản phẩm -> gỡ ảnh, giữ sản phẩm
REMOVE_IMAGE = {"TT-055", "TT-056", "TT-070", "TT-084", "TT-120", "TT-122", "TT-149"}

# ---------------------------------------------------------------- categories

SECTION_CAT = {
    "THIẾT BỊ NỘI THẤT PHÒNG HỌC": "cat-noi-that-phong-hoc",
    "THIẾT BỊ ĐỒ CHƠI NGOÀI TRỜI": "cat-do-choi-ngoai-troi",
    "THIẾT BỊ CHĂM SÓC NUÔI DƯỠNG": "cat-thiet-bi-bep",
    "THIẾT BỊ NỘI THẤT VĂN PHÒNG": "cat-noi-that-van-phong",
    "THIẾT BỊ GIAO THÔNG - VƯỜN CỔ TÍCH - MÔI TRƯỜNG": "cat-giao-thong-vuon-co-tich",
    "THIẾT BỊ DẠY HỌC - ĐỒ CHƠI - HỌC LIỆU": "cat-day-hoc-hoc-lieu",
}
# Danh mục con theo mục lục catalog
SUBCATS = [
    # (id, tên, parent, [subsection trong catalog])
    ("cat-gia-ke-go-thong", "Giá kệ gỗ thông", "cat-noi-that-phong-hoc", ["Giá kệ gỗ thông"], 1),
    ("cat-ban-ghe", "Bàn ghế", "cat-noi-that-phong-hoc", ["Bàn ghế"], 2),
    ("cat-go-mdf", "Gỗ MDF", "cat-noi-that-phong-hoc", ["Gỗ MDF"], 3),
    ("cat-gia-do-choi-nhua", "Giá đồ chơi nhựa", "cat-noi-that-phong-hoc", ["Giá đồ chơi nhựa"], 4),
    ("cat-tu-tu-trang-chan-chieu", "Tủ tư trang, chăn chiếu", "cat-noi-that-phong-hoc", ["Tủ tư trang, chăn chiếu"], 5),
    ("cat-lien-hoan-cau-truot", "Khu vui chơi liên hoàn cầu trượt", "cat-do-choi-ngoai-troi", ["Khu vui chơi liên hoàn cầu trượt"], 1),
    ("cat-xich-du-du-quay-mam-quay", "Xích đu, đu quay, mâm quay", "cat-do-choi-ngoai-troi", ["Đu quay", "Xích đu, đu quay, mâm quay"], 2),
    ("cat-xich-du-bap-benh", "Xích đu, bập bênh", "cat-do-choi-ngoai-troi", ["Xích đu, bập bênh"], 3),
    ("cat-bap-benh-thu-nhun", "Bập bênh, thú nhún", "cat-do-choi-ngoai-troi", ["Bập bênh, thú nhún"], 4),
    ("cat-be-bong-ham-chui", "Bập bênh, bể bóng, hầm chui nhựa", "cat-do-choi-ngoai-troi", ["Bập bênh, bể bóng, hầm chui nhựa"], 5),
    ("cat-bo-the-chat", "Bộ thể chất", "cat-do-choi-ngoai-troi", ["Bộ thể chất"], 6),
    ("cat-bo-the-chat-gym", "Bộ thể chất - Gym", "cat-do-choi-ngoai-troi", ["Bộ thể chất - Gym"], 7),
]
SUB_OF = {s: cid for cid, _, _, subs, _ in SUBCATS for s in subs}


def catalog_categories(x):
    ids = [SECTION_CAT[x["section"]]]
    if x["subsection"] in SUB_OF:
        ids.append(SUB_OF[x["subsection"]])
    return ids


def pam_categories(code):
    n = int(code[3:])
    if n <= 156:
        return ["cat-noi-that-phong-hoc"]
    if n <= 259:
        return ["cat-do-choi-ngoai-troi", "cat-lien-hoan-cau-truot"]
    return ["cat-do-choi-ngoai-troi"]


# ---------------------------------------------------------------- build

WARRANTY = {"key": "Bảo hành", "value": "12 - 24 tháng chính hãng"}
ORIGIN = {"key": "Xuất xứ", "value": "Phân phối chính hãng bởi Phúc An Minh"}


def catalog_product(x, web=None):
    code = tt(x["n"])
    name = x["name"]
    slug = f"{slugify(name)}-{slugify(code)}"
    group = x["subsection"] or sentence_case(x["section"])
    dims = x["dims"].strip()
    if web:
        images = list(web["images"]) or [web["thumbnail"]]
    else:
        images = [f"/products/trung-tin/tt-{x['n']:03d}.jpg"]
    specs = [{"key": "Mã sản phẩm", "value": code}]
    if dims:
        specs.append({"key": "Kích thước", "value": dims})
    specs += [{"key": "Nhóm sản phẩm", "value": group}, ORIGIN, WARRANTY]
    dims_txt = f" Kích thước: {dims}." if dims else ""
    desc = (f"<p><strong>{name}</strong> (Mã sản phẩm: <strong>{code}</strong>) thuộc nhóm "
            f"<strong>{group}</strong> trong danh mục thiết bị mầm non do Phúc An Minh phân phối.</p>"
            f"<h3>Thông số kỹ thuật:</h3><ul><li>Mã sản phẩm: {code}</li>"
            + (f"<li>Kích thước: {dims}</li>" if dims else "")
            + f"<li>Nhóm sản phẩm: {group}</li></ul>"
            "<p>Liên hệ Phúc An Minh để được tư vấn chất liệu, màu sắc, kích thước theo yêu cầu và báo giá chi tiết.</p>")
    return OrderedDict(
        id=f"prod-{slug}", name=name, slug=slug, code=code,
        categoryIds=catalog_categories(x),
        price=web.get("price", "Liên hệ") if web else "Liên hệ",
        oldPrice=web.get("oldPrice", 0) if web else 0,
        discount=web.get("discount") if web else None,
        thumbnail=images[0], images=images,
        summary=f"{name} (Mã {code}).{dims_txt} Phân phối chính hãng bởi Phúc An Minh.",
        description=desc, specifications=specs,
        inStock=True, isHot=bool(web.get("isHot")) if web else False,
        origin="Phân phối chính hãng Phúc An Minh",
    )


def pam_product(web, code):
    old_code = web["code"]
    renamed = old_code in PAM_NAMES
    name = PAM_NAMES.get(old_code) or clean_name(web["name"])
    slug = f"{slugify(name)}-{slugify(code)}"
    images = [] if old_code in REMOVE_IMAGE else (list(web["images"]) or ([web["thumbnail"]] if web["thumbnail"] else []))
    p = OrderedDict(
        id=f"prod-{slug}", name=name, slug=slug, code=code,
        categoryIds=pam_categories(old_code),
        price=web.get("price", "Liên hệ"), oldPrice=web.get("oldPrice", 0), discount=web.get("discount"),
        thumbnail=images[0] if images else "", images=images,
    )
    if old_code in RENAMED_DESCRIPTION:
        p["summary"] = f"{name} (Mã {code}). Phân phối chính hãng bởi Phúc An Minh."
        p["description"] = (f"<p><strong>{name}</strong> (Mã sản phẩm: <strong>{code}</strong>) là thiết bị vui chơi, "
                            "vận động ngoài trời cho trường mầm non do Phúc An Minh phân phối.</p>"
                            "<p>Liên hệ Phúc An Minh để được tư vấn kích thước, màu sắc và báo giá chi tiết.</p>")
        p["specifications"] = [{"key": "Mã sản phẩm", "value": code}, ORIGIN, WARRANTY]
    else:
        def fix(s):
            s = s.replace(f"Mã {old_code}", f"Mã {code}").replace(old_code, code)
            old_num = old_code[3:].lstrip("0")
            s = s.replace(f"Mã TT-{old_num})", f"Mã {code})")
            return s.replace(web["name"], name)
        p["summary"] = fix(web.get("summary", ""))
        p["description"] = fix(web.get("description", ""))
        specs = []
        for s in web.get("specifications", []):
            if s["key"] == "Mã sản phẩm":
                s = {"key": "Mã sản phẩm", "value": code}
            elif s["key"] == "Chất liệu" and s["value"].startswith("Gỗ tự nhiên / Thép"):
                continue  # văn mẫu dùng chung, không đúng cho từng sản phẩm
            specs.append(s)
        p["specifications"] = specs
    p.update(inStock=True, isHot=bool(web.get("isHot")), origin=web.get("origin", "Phân phối chính hãng Phúc An Minh"))
    return p


# 1) web -> catalog
holder = {}  # catalog n -> web code (bản được giữ)
CONF_RANK = {"exact": 0, "likely": 1}
for code in sorted(WEB, key=lambda c: int(c[3:])):
    if code in DROP:
        continue
    m = MATCH[code]
    n = MATCH_OVERRIDE.get(code, m["cat"]) if code in MATCH_OVERRIDE else m["cat"]
    if n is None:
        continue
    if n in holder:
        prev = holder[n]
        if CONF_RANK[m["conf"]] < CONF_RANK[MATCH[prev]["conf"]]:
            holder[n] = code
            DROP[prev] = ("cat", n)
        else:
            DROP[code] = ("cat", n)
    else:
        holder[n] = code
# override list: these were matched but must be hàng riêng
for code, val in MATCH_OVERRIDE.items():
    if val is None:
        for n, h in list(holder.items()):
            if h == code:
                del holder[n]

products, log = [], []
cat_slug = {}
for n in sorted(CAT):
    web = WEB[holder[n]] if n in holder else None
    p = catalog_product(CAT[n], web)
    products.append(p)
    cat_slug[n] = p["slug"]

# 2) hàng riêng
web_slug = {}
pam_i = 0
for code in sorted(WEB, key=lambda c: int(c[3:])):
    if code in DROP or code in holder.values():
        continue
    pam_i += 1
    p = pam_product(WEB[code], f"PAM-{pam_i:03d}")
    products.append(p)
    web_slug[code] = p["slug"]
for n, code in holder.items():
    web_slug[code] = cat_slug[n]

# 3) redirects + log
redirects = {}
cats_now = {c["id"]: c for c in json.load(open(f"{ROOT}/src/data/categories.json"))}
for code in sorted(WEB, key=lambda c: int(c[3:])):
    old = WEB[code]["slug"]
    new_p = next((p for p in products if p["slug"] == web_slug.get(code)), None)
    if code in DROP:
        kind, ref = DROP[code]
        if kind == "cat":
            target = f"/san-pham/{cat_slug[ref]}"; act = f"Bỏ (trùng) -> {tt(ref)}"
        elif kind == "web":
            target = f"/san-pham/{web_slug[ref]}"; act = f"Bỏ (trùng) -> sản phẩm của {ref}"
        else:
            target = f"/danh-muc/{cats_now[ref]['slug']}"; act = "Bỏ (không ảnh, không xác định) -> danh mục"
        redirects[old] = target
        log.append([code, WEB[code]["name"], act, "", "", target])
    else:
        if new_p["slug"] != old:
            redirects[old] = f"/san-pham/{new_p['slug']}"
        kind = "Đổi sang mã catalog" if new_p["code"].startswith("TT ") else "Hàng riêng (mã PAM)"
        if code in REMOVE_IMAGE:
            kind += ", gỡ ảnh sai"
        log.append([code, WEB[code]["name"], kind, new_p["code"], new_p["name"], f"/san-pham/{new_p['slug']}"])

# ---------------------------------------------------------------- checks
codes = [p["code"] for p in products]
slugs = [p["slug"] for p in products]
assert len(codes) == len(set(codes)), "trùng mã"
assert len(slugs) == len(set(slugs)), "trùng slug"
assert sum(c.startswith("TT ") for c in codes) == 539
img_use = defaultdict(list)
for p in products:
    for i in p["images"]:
        img_use[i].append(p["code"])

# ---------------------------------------------------------------- categories file
cats = json.load(open(f"{ROOT}/src/data/categories.json"))
cats = [c for c in cats if c["id"] not in {s[0] for s in SUBCATS}]
CAT_IMAGE = {
    "cat-noi-that-phong-hoc": "/products/trung-tin/tt-001.jpg",
    "cat-do-choi-ngoai-troi": "/products/trung-tin/tt-195.jpg",
    "cat-thiet-bi-bep": "/products/trung-tin/tt-364.jpg",
    "cat-noi-that-van-phong": "/products/trung-tin/tt-415.jpg",
    "cat-giao-thong-vuon-co-tich": "/products/trung-tin/tt-443.jpg",
    "cat-day-hoc-hoc-lieu": "/products/trung-tin/tt-509.jpg",
}
for c in cats:
    if c["id"] in CAT_IMAGE:
        c["image"] = CAT_IMAGE[c["id"]]
first_img = {}
for p in products:
    for cid in p["categoryIds"]:
        first_img.setdefault(cid, p["thumbnail"])
for cid, name, parent, _subs, order in SUBCATS:
    cats.append(OrderedDict(id=cid, name=name, slug=slugify(name), description=f"{name} – theo catalog thiết bị mầm non.",
                            parentId=parent, image=first_img.get(cid, ""), displayOrder=order))

# ---------------------------------------------------------------- write
json.dump(products, open(f"{ROOT}/src/data/products.json", "w"), ensure_ascii=False, indent=2)
json.dump(cats, open(f"{ROOT}/src/data/categories.json", "w"), ensure_ascii=False, indent=2)
json.dump(redirects, open(f"{ROOT}/src/data/product-redirects.json", "w"), ensure_ascii=False, indent=2)
with open(f"{ROOT}/docs/doi-chieu-catalog/3-ket-qua-chuyen-doi.csv", "w", encoding="utf-8-sig", newline="") as f:
    w = csv.writer(f)
    w.writerow(["Mã web cũ", "Tên web cũ", "Xử lý", "Mã mới", "Tên mới", "Đường dẫn mới / redirect"])
    w.writerows(log)

n_cat_web = len(holder)
n_pam = pam_i
print(f"Tổng sản phẩm: {len(products)}  (catalog: 539, trong đó dùng ảnh web: {n_cat_web}; hàng riêng PAM: {n_pam})")
print(f"Bỏ: {len(DROP)}  Redirect: {len(redirects)}")
print("Không ảnh:", sum(1 for p in products if not p["thumbnail"]))
print("Ảnh dùng chung:", {k: v for k, v in img_use.items() if len(v) > 1})
