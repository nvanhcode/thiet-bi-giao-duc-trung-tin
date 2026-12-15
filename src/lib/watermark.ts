// Draws the brand logo onto product images at display time (canvas), without touching the files.
// The result is a blob URL, so "save image" also gets the watermarked version.

export const WATERMARK_LOGO = "/logo.png";

const MAX_SIDE = 1200; // cap canvas size to keep memory reasonable
const LOGO_WIDTH_RATIO = 0.24; // logo width relative to image width
const MARGIN_RATIO = 0.03;
const LOGO_OPACITY = 0.9;

const cache = new Map<string, Promise<string | null>>();
let logoPromise: Promise<HTMLImageElement> | null = null;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Cannot load ${src}`));
    img.src = src;
  });
}

function getLogo() {
  if (!logoPromise) {
    logoPromise = loadImage(WATERMARK_LOGO).catch((err) => {
      logoPromise = null;
      throw err;
    });
  }
  return logoPromise;
}

export function shouldWatermark(src?: string | null): src is string {
  if (!src) return false;
  if (src.startsWith("data:") || src.startsWith("blob:")) return false;
  return !/\.svg(\?|#|$)/i.test(src);
}

async function render(src: string): Promise<string | null> {
  const [img, logo] = await Promise.all([loadImage(src), getLogo()]);
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);
  if (!w || !h) return null;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, w, h);

  const lw = Math.round(Math.min(w, h * 1.3) * LOGO_WIDTH_RATIO);
  const lh = Math.round((logo.naturalHeight / logo.naturalWidth) * lw);
  const margin = Math.round(Math.min(w, h) * MARGIN_RATIO);
  ctx.globalAlpha = LOGO_OPACITY;
  ctx.drawImage(logo, w - lw - margin, h - lh - margin, lw, lh);

  // toBlob throws/returns null if the canvas is tainted (cross-origin image without CORS)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.9));
  return blob ? URL.createObjectURL(blob) : null;
}

/** Resolves to a blob URL of the watermarked image, or null if it cannot be produced. */
export function getWatermarkedUrl(src: string): Promise<string | null> {
  let p = cache.get(src);
  if (!p) {
    p = render(src).catch(() => null);
    cache.set(src, p);
  }
  return p;
}
