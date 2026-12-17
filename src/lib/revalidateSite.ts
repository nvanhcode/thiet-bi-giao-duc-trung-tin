import { revalidatePath } from "next/cache";

/**
 * Các trang công khai được cache theo ISR. Gọi hàm này sau khi dữ liệu được sửa
 * từ trang quản trị để toàn bộ site được dựng lại ở request kế tiếp.
 */
export function revalidateSite() {
  try {
    revalidatePath("/", "layout");
  } catch (error) {
    // Ngoài ngữ cảnh request (vd: script) thì bỏ qua.
    console.warn("Không thể revalidate site:", error);
  }
}
