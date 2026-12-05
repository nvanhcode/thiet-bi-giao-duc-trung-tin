/**
 * Tên sản phẩm dùng để hiển thị: mã sản phẩm đặt ở đầu, ví dụ "TT 01 - Giá đồ chơi 2 khoang 5 tầng".
 * Dữ liệu gốc (product.name) giữ nguyên; chỉ ghép mã khi hiển thị.
 */
export function productDisplayName(item: { name: string; code?: string | null }): string {
  const name = (item.name || "").trim();
  const code = (item.code || "").trim();
  if (!code) return name;
  // Tránh lặp mã nếu tên đã bắt đầu bằng mã
  if (name.toLowerCase().startsWith(code.toLowerCase())) return name;
  return `${code} - ${name}`;
}
