#!/usr/bin/env python3
"""
Chuyển dữ liệu sản phẩm sang chuẩn Catalog Trung Tín (phương án B).

- 539 mã catalog (TT 01 … TT 539): mã + tên + kích thước theo catalog.
  Ảnh: ảnh web / ảnh nhà cung cấp (nét hơn) nếu đã ghép được mẫu,
  nếu không thì ảnh cắt từ PDF catalog (public/products/trung-tin/tt-xxx.jpg).
- Hàng ngoài catalog: giữ lại với mã riêng PAM-xxx.

Nguồn:
- Nội thất (web cũ TT-001…156): products.json gốc ở commit ORIGINAL_REF
  (lấy từ file "SẢN PHẨM LÀM CATALOG.xlsx"), ghép catalog trong data/match_A*.tsv.
- Đồ chơi ngoài trời: 2 bảng giá nhà cung cấp "Bảng giá các bộ ĐCNT / VDTC 01-04-2026"
  đã trích vào data/ncc.json (tên, mô tả, ảnh public/products/ncc/*). Ghép catalog:
  trường "catalog" (chuyển từ lần ghép trước theo ảnh) + data/match_ncc_new.tsv.

Đầu ra: src/data/products.json, src/data/categories.json,
src/data/product-redirects.json, docs/doi-chieu-catalog/3-ket-qua-chuyen-doi.csv

Chạy:  python3 scripts/migrate-catalog.py
"""
import csv
import json
import os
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
    return re.sub(r"[^a-zA-Z0-9]+", "-", s).strip("-").lower()


def cat_num(code):
    return int(re.search(r"\d+", code).group())


def tt(n):
    return f"TT {n:02d}"


def sentence_case(s):
    s = re.sub(r"\s+", " ", s.strip())
    letters = [c for c in s if c.isalpha()]
    if letters and sum(c.isupper() for c in letters) / len(letters) > 0.8:
        s = s.lower()
    return s[:1].upper() + s[1:]


def clean_name(s):
    s = s.replace("Sè", "SỐ")
    s = sentence_case(s)
    s = re.sub(r"\bGía\b", "Giá", s)
    s = s.replace("Tủ ý tế", "Tủ y tế").replace("( ", "(").replace(" )", ")")
    s = s.replace("ỗng", "ống").replace("Ỗng", "Ống").replace("(ko sàn)", "(không sàn)")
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
CATNAMES = {x["name"].strip().lower() for x in catalog}

MATCH = {}
for f in ["A1", "A2"]:
    for r in csv.reader(open(f"{DATA}/match_{f}.tsv"), delimiter="\t"):
        if r and r[0].startswith("#"):
            break
        if r and r[0].startswith("TT-"):
            r = (r + [""] * 6)[:6]
            MATCH[r[0]] = {"cat": cat_num(r[2]) if r[2] and r[4] in ("exact", "likely") else None,
                           "conf": r[4], "note": r[5]}

NCC = json.load(open(f"{DATA}/ncc.json"))
NEW_NCC_MATCH = {}
if os.path.exists(f"{DATA}/match_ncc_new.tsv"):
    for r in csv.DictReader(open(f"{DATA}/match_ncc_new.tsv"), delimiter="\t"):
        if r["confidence"] in ("exact", "likely") and r["catalog_code"].strip():
            NEW_NCC_MATCH[r["code"].strip()] = (cat_num(r["catalog_code"]), r["confidence"])

# ---------------------------------------------------------------- decisions: nội thất (web cũ TT-001…156)
MATCH_OVERRIDE = {"TT-063": None, "TT-100": None}  # chọn bản giống ảnh catalog nhất, bản kia thành hàng riêng

DROP = {
    # trùng ảnh / trùng mẫu
    "TT-106": ("cat", 11), "TT-146": ("cat", 78),
    # không ảnh, đã có mẫu tương ứng trong catalog / trùng tên
    "TT-075": ("cat", 191), "TT-104": ("cat", 11), "TT-117": ("cat", 38),
    "TT-155": ("cat", 77), "TT-156": ("web", "TT-154"), "TT-093": ("danh-muc", "cat-noi-that-phong-hoc"),
}
PAM_NAMES = {
    "TT-063": "Phản bệt", "TT-100": "Giá vẽ 2 mặt bảng xanh",
    "TT-041": "Bàn hình bông hoa (mẫu 2)", "TT-044": "Bộ bàn lục lăng (mẫu 2)",
    "TT-132": "Quầy bán hàng (mẫu 2)",
}
# Ảnh web không phải sản phẩm / không khớp sản phẩm -> gỡ ảnh, giữ sản phẩm
REMOVE_IMAGE = {"TT-055", "TT-056", "TT-070", "TT-084", "TT-120", "TT-122", "TT-149"}

# Web cũ TT-157…371 (đồ chơi ngoài trời) được thay bằng dữ liệu nhà cung cấp.
# Hai dòng trùng "Bộ thể chất số 9/10" (không ảnh) -> trỏ về dòng có ảnh.
OLD_DUP_TO_NCC = {"TT-268": "TC009", "TT-269": "TC010"}

# ---------------------------------------------------------------- categories

SECTION_CAT = {
    "THIẾT BỊ NỘI THẤT PHÒNG HỌC": "cat-noi-that-phong-hoc",
    "THIẾT BỊ ĐỒ CHƠI NGOÀI TRỜI": "cat-do-choi-ngoai-troi",
    "THIẾT BỊ CHĂM SÓC NUÔI DƯỠNG": "cat-thiet-bi-bep",
    "THIẾT BỊ NỘI THẤT VĂN PHÒNG": "cat-noi-that-van-phong",
    "THIẾT BỊ GIAO THÔNG - VƯỜN CỔ TÍCH - MÔI TRƯỜNG": "cat-giao-thong-vuon-co-tich",
    "THIẾT BỊ DẠY HỌC - ĐỒ CHƠI - HỌC LIỆU": "cat-day-hoc-hoc-lieu",
}
SUBCATS = [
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


def ncc_categories(row):
    if row["group"] == "DCNT":
        return ["cat-do-choi-ngoai-troi", "cat-lien-hoan-cau-truot"]
    n = row["name"].upper()
    if any(k in n for k in ("XÍCH ĐU", "ĐU QUAY", "MÂM QUAY")):
        sub = "cat-xich-du-du-quay-mam-quay"
    elif any(k in n for k in ("THÚ NHÚN", "NHÚN", "BẬP BÊNH")):
        sub = "cat-bap-benh-thu-nhun"
    elif any(k in n for k in ("BỂ", "NHÀ BÓNG", "ỐNG CHUI", "ỖNG CHUI")):
        sub = "cat-be-bong-ham-chui"
    else:
        sub = "cat-bo-the-chat"
    return ["cat-do-choi-ngoai-troi", sub]


# ---------------------------------------------------------------- builders

WARRANTY = {"key": "Bảo hành", "value": "12 - 24 tháng chính hãng"}
ORIGIN = {"key": "Xuất xứ", "value": "Phân phối chính hãng bởi Phúc An Minh"}


def catalog_product(x, images=None, base=None):
    code = tt(x["n"])
    name = x["name"]
    slug = f"{slugify(name)}-{slugify(code)}"
    group = x["subsection"] or sentence_case(x["section"])
    dims = x["dims"].strip()
    if not images:
        crop = f"/products/trung-tin/tt-{x['n']:03d}.jpg"
        # Ảnh cắt từ catalog đã làm nét bằng AI (Real-ESRGAN x4) -> ảnh chính, ảnh cắt gốc làm ảnh phụ
        sharp = f"/products/trung-tin-net/tt-{x['n']:03d}.jpg"
        images = [sharp, crop] if os.path.exists(f"{ROOT}/public{sharp}") else [crop]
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
    base = base or {}
    return OrderedDict(
        id=f"prod-{slug}", name=name, slug=slug, code=code,
        categoryIds=catalog_categories(x),
        price=base.get("price", "Liên hệ"), oldPrice=base.get("oldPrice", 0), discount=base.get("discount"),
        thumbnail=images[0], images=images,
        summary=f"{name} (Mã {code}).{dims_txt} Phân phối chính hãng bởi Phúc An Minh.",
        description=desc, specifications=specs,
        inStock=True, isHot=bool(base.get("isHot")),
        origin="Phân phối chính hãng Phúc An Minh",
    )


def pam_from_web(web, code):
    old_code = web["code"]
    name = PAM_NAMES.get(old_code) or clean_name(web["name"])
    slug = f"{slugify(name)}-{slugify(code)}"
    images = [] if old_code in REMOVE_IMAGE else (list(web["images"]) or ([web["thumbnail"]] if web["thumbnail"] else []))

    def fix(s):
        s = s.replace(f"Mã {old_code}", f"Mã {code}").replace(old_code, code)
        old_num = old_code[3:].lstrip("0")
        s = s.replace(f"Mã TT-{old_num})", f"Mã {code})")
        return s.replace(web["name"], name)

    specs = []
    for s in web.get("specifications", []):
        if s["key"] == "Mã sản phẩm":
            s = {"key": "Mã sản phẩm", "value": code}
        elif s["key"] == "Chất liệu" and s["value"].startswith("Gỗ tự nhiên / Thép"):
            continue  # văn mẫu dùng chung, không đúng cho từng sản phẩm
        specs.append(s)
    return OrderedDict(
        id=f"prod-{slug}", name=name, slug=slug, code=code, categoryIds=["cat-noi-that-phong-hoc"],
        price=web.get("price", "Liên hệ"), oldPrice=web.get("oldPrice", 0), discount=web.get("discount"),
        thumbnail=images[0] if images else "", images=images,
        summary=fix(web.get("summary", "")), description=fix(web.get("description", "")), specifications=specs,
        inStock=True, isHot=bool(web.get("isHot")), origin=web.get("origin", "Phân phối chính hãng Phúc An Minh"),
    )


def ncc_dims(desc):
    m = re.match(r"\s*(?:KT:\s*)?((?:Dài|Đường kính|Rộng|Cao).{0,80}?Cao\s*[\d.,]+\s*m)\b", desc)
    return m.group(1).strip() if m else ""


def pam_from_ncc(row, code, base):
    name = clean_name(row["name"])
    if name.lower() in CATNAMES:  # tránh trùng tên với một mã catalog khác mẫu
        name += " (mẫu 2)"
    slug = f"{slugify(name)}-{slugify(code)}"
    dims = ncc_dims(row["desc_mn"])
    specs = [{"key": "Mã sản phẩm", "value": code}]
    if dims:
        specs.append({"key": "Kích thước", "value": dims})
    specs += [ORIGIN, WARRANTY]
    desc = f"<p><strong>{name}</strong> (Mã sản phẩm: <strong>{code}</strong>) do Phúc An Minh phân phối.</p>"
    if row["desc_mn"]:
        desc += f"<h3>Thông số kỹ thuật (bản mầm non):</h3><p>{row['desc_mn']}</p>"
    if row["desc_th"] and row["desc_th"] != row["desc_mn"]:
        desc += f"<h3>Bản dành cho tiểu học, khu vui chơi:</h3><p>{row['desc_th']}</p>"
    desc += "<p>Liên hệ Phúc An Minh để được tư vấn và báo giá chi tiết.</p>"
    return OrderedDict(
        id=f"prod-{slug}", name=name, slug=slug, code=code, categoryIds=ncc_categories(row),
        price=base.get("price", "Liên hệ"), oldPrice=base.get("oldPrice", 0), discount=base.get("discount"),
        thumbnail=row["images"][0], images=list(row["images"]),
        summary=f"{name} (Mã {code})." + (f" Kích thước: {dims}." if dims else "") + " Phân phối chính hãng bởi Phúc An Minh.",
        description=desc, specifications=specs,
        inStock=True, isHot=bool(base.get("isHot")), origin="Phân phối chính hãng Phúc An Minh",
    )


# ---------------------------------------------------------------- 1) chọn sản phẩm giữ mã catalog
CONF_RANK = {"exact": 0, "likely": 1}
holder = {}  # n -> ("web", code) | ("ncc", supplier code)
for code in sorted(WEB, key=lambda c: int(c[3:])):
    if int(code[3:]) > 156 or code in DROP:
        continue
    n = MATCH_OVERRIDE[code] if code in MATCH_OVERRIDE else MATCH[code]["cat"]
    if n is None:
        continue
    if n in holder:
        prev = holder[n][1]
        if CONF_RANK[MATCH[code]["conf"]] < CONF_RANK[MATCH[prev]["conf"]]:
            holder[n] = ("web", code); DROP[prev] = ("cat", n)
        else:
            DROP[code] = ("cat", n)
    else:
        holder[n] = ("web", code)

NCC_BY = {r["code"]: r for r in NCC}
for r in NCC:
    n = cat_num(r["catalog"]) if r.get("catalog") else (NEW_NCC_MATCH.get(r["code"], (None,))[0])
    if n is None:
        continue
    if n in holder:  # đã có sản phẩm khác giữ mã -> bản này thành hàng riêng
        continue
    holder[n] = ("ncc", r["code"])


def base_for_ncc(r):
    for oc in r.get("old_codes", []):
        if oc in WEB:
            return WEB[oc]
    return {}


# Ảnh từ file Excel đã duyệt bằng mắt cho các mã catalog chưa có ảnh nét (docs/doi-chieu-catalog/data/anh-thay-the.tsv)
EXCEL_IMAGE = {}
with open(f"{DATA}/anh-thay-the.tsv", encoding="utf-8") as f:
    for line in f.read().splitlines()[1:]:
        code, img = line.split("\t")[:2]
        EXCEL_IMAGE[code] = img

# ---------------------------------------------------------------- 2) build
products, cat_slug, web_slug, ncc_slug = [], {}, {}, {}
for n in sorted(CAT):
    src = holder.get(n)
    if src and src[0] == "web":
        w = WEB[src[1]]
        p = catalog_product(CAT[n], list(w["images"]) or [w["thumbnail"]], w)
        web_slug[src[1]] = p["slug"]
    elif src:
        r = NCC_BY[src[1]]
        p = catalog_product(CAT[n], list(r["images"]), base_for_ncc(r))
        ncc_slug[src[1]] = p["slug"]
    elif CAT[n]["code"] in EXCEL_IMAGE:
        # Ảnh Excel nét hơn, đúng sản phẩm theo tên/mã; giữ ảnh catalog làm ảnh phụ
        p = catalog_product(CAT[n], [EXCEL_IMAGE[CAT[n]["code"]], f"/products/trung-tin/tt-{n:03d}.jpg"])
    else:
        p = catalog_product(CAT[n])
    products.append(p)
    cat_slug[n] = p["slug"]

pam_i = 0
held_web = {v[1] for v in holder.values() if v[0] == "web"}
held_ncc = {v[1] for v in holder.values() if v[0] == "ncc"}
for code in sorted(WEB, key=lambda c: int(c[3:])):
    if int(code[3:]) > 156 or code in DROP or code in held_web:
        continue
    pam_i += 1
    p = pam_from_web(WEB[code], f"PAM-{pam_i:03d}")
    products.append(p)
    web_slug[code] = p["slug"]
for r in NCC:
    if r["code"] in held_ncc:
        continue
    pam_i += 1
    p = pam_from_ncc(r, f"PAM-{pam_i:03d}", base_for_ncc(r))
    products.append(p)
    ncc_slug[r["code"]] = p["slug"]

# ---------------------------------------------------------------- 3) redirects + log
old_to_ncc = {oc: r["code"] for r in NCC for oc in r.get("old_codes", [])}
old_to_ncc.update(OLD_DUP_TO_NCC)
by_slug = {p["slug"]: p for p in products}
cats_now = {c["id"]: c for c in json.load(open(f"{ROOT}/src/data/categories.json"))}
redirects, log = {}, []
for code in sorted(WEB, key=lambda c: int(c[3:])):
    old = WEB[code]["slug"]
    if code in DROP:
        kind, ref = DROP[code]
        target = (f"/san-pham/{cat_slug[ref]}" if kind == "cat" else
                  f"/san-pham/{web_slug[ref]}" if kind == "web" else
                  f"/danh-muc/{cats_now[ref]['slug']}")
        act = "Bỏ (trùng / không ảnh)"
        redirects[old] = target
        log.append([code, WEB[code]["name"], act, "", "", target])
        continue
    if int(code[3:]) > 156:
        nc = old_to_ncc[code]
        new = by_slug[ncc_slug[nc]]
        act = f"Thay bằng dữ liệu nhà cung cấp ({nc})"
    else:
        new = by_slug[web_slug[code]]
        act = "Giữ"
    act += ", mã catalog" if new["code"].startswith("TT ") else ", hàng riêng"
    if code in REMOVE_IMAGE:
        act += ", gỡ ảnh sai"
    if new["slug"] != old:
        redirects[old] = f"/san-pham/{new['slug']}"
    log.append([code, WEB[code]["name"], act, new["code"], new["name"], f"/san-pham/{new['slug']}"])
for r in NCC:
    if not r.get("old_codes"):
        new = by_slug[ncc_slug[r["code"]]]
        log.append(["(mới)", f"{r['code']} {r['name']}", "Thêm mới từ bảng giá nhà cung cấp", new["code"], new["name"], f"/san-pham/{new['slug']}"])

# ---------------------------------------------------------------- checks
codes = [p["code"] for p in products]
slugs = [p["slug"] for p in products]
assert len(codes) == len(set(codes)), "trùng mã"
assert len(slugs) == len(set(slugs)), "trùng slug"
assert sum(c.startswith("TT ") for c in codes) == 539
for p in products:
    for i in p["images"]:
        assert os.path.exists(f"{ROOT}/public{i}"), i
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
    w.writerow(["Mã web cũ", "Tên web cũ / nguồn", "Xử lý", "Mã mới", "Tên mới", "Đường dẫn mới / redirect"])
    w.writerows(log)

src_count = defaultdict(int)
for v in holder.values():
    src_count[v[0]] += 1
print(f"Tổng sản phẩm: {len(products)}  (catalog 539: ảnh web nội thất {src_count['web']}, "
      f"ảnh nhà cung cấp {src_count['ncc']}, ảnh thay thế đã duyệt {len(EXCEL_IMAGE)}, "
      f"ảnh catalog (làm nét AI nếu có) {539 - len(holder) - len(EXCEL_IMAGE)}; hàng riêng PAM: {pam_i})")
print(f"Bỏ: {len(DROP)}  Redirect: {len(redirects)}")
print("Không ảnh:", [p["name"] for p in products if not p["thumbnail"]])
print("Ảnh dùng chung:", {k: v for k, v in img_use.items() if len(v) > 1})
