import { absoluteUrl } from "@/lib/seo";

interface ShareButtonsProps {
  /** Đường dẫn tương đối hoặc URL đầy đủ của trang cần chia sẻ. */
  path?: string;
  title: string;
  /** Kiểu hiển thị: nền sáng (trang nội dung) hay nền tối (footer). */
  variant?: "light" | "dark";
  className?: string;
}

/**
 * Nút chia sẻ mạng xã hội dạng link thuần: render sẵn trên server,
 * không cần SDK hay JavaScript phía client.
 */
export default function ShareButtons({ path = "/", title, variant = "light", className = "" }: ShareButtonsProps) {
  const url = absoluteUrl(path);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);

  const targets = [
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, color: "hover:bg-[#1877f2]", label: "f" },
    { name: "X (Twitter)", href: `https://twitter.com/intent/tweet?url=${u}&text=${t}`, color: "hover:bg-black", label: "X" },
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, color: "hover:bg-[#0a66c2]", label: "in" },
    { name: "Pinterest", href: `https://pinterest.com/pin/create/button/?url=${u}&description=${t}`, color: "hover:bg-[#e60023]", label: "P" },
    { name: "Email", href: `mailto:?subject=${t}&body=${u}`, color: "hover:bg-gray-600", label: "@" },
  ];

  const base =
    variant === "dark"
      ? "bg-gray-800 text-white"
      : "bg-gray-100 text-gray-700 hover:text-white";

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className={`text-xs font-semibold ${variant === "dark" ? "text-gray-400" : "text-gray-500"}`}>
        Chia sẻ:
      </span>
      {targets.map((s) => (
        <a
          key={s.name}
          href={s.href}
          target="_blank"
          rel="noopener noreferrer nofollow"
          aria-label={`Chia sẻ qua ${s.name}`}
          title={`Chia sẻ qua ${s.name}`}
          className={`w-8 h-8 rounded-full ${base} ${s.color} flex items-center justify-center text-xs font-extrabold transition-colors`}
        >
          {s.label}
        </a>
      ))}
    </div>
  );
}
