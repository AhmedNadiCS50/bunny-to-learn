"use client";

interface OptimizeOptions {
  maxWidth?: number;
  maxHeight?: number;
  maxChars?: number;
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Invalid image file"));
    image.src = src;
  });
}

/**
 * Reads an image file and returns a compressed JPEG data URL that is small
 * enough to be stored directly inside a Firestore document.
 */
export async function fileToOptimizedDataUrl(
  file: File,
  options: OptimizeOptions = {}
): Promise<string> {
  const { maxWidth = 960, maxHeight = 540, maxChars = 380_000 } = options;
  const original = await readAsDataUrl(file);

  if (typeof document === "undefined") return original;

  const image = await loadImage(original);
  const scale = Math.min(1, maxWidth / image.width, maxHeight / image.height);
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return original;

  // Thumbnails are rendered on light pixel cards, so flatten transparency.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(image, 0, 0, width, height);

  let quality = 0.85;
  let result = canvas.toDataURL("image/jpeg", quality);
  while (result.length > maxChars && quality > 0.4) {
    quality -= 0.1;
    result = canvas.toDataURL("image/jpeg", quality);
  }

  return result.length < original.length || result.length <= maxChars
    ? result
    : original;
}
