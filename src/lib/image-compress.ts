/**
 * Compress an image file in the browser using HTML5 Canvas.
 * Max width 900px, JPEG quality 0.72, adapting down to keep payload <= 150 KB.
 */
const TARGET_MAX_BYTES = 150 * 1024;

function estimateBase64Bytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(",");
  const base64Length = commaIdx >= 0 ? dataUrl.length - commaIdx - 1 : dataUrl.length;
  return Math.ceil((base64Length * 3) / 4);
}

export async function compressImageToBase64(
  file: File,
  maxWidth = 900,
  quality = 0.72
): Promise<{ dataUrl: string; sizeKb: number }> {
  if (!file.type.startsWith("image/")) {
    throw new Error("File harus berupa gambar (JPG, PNG, atau WebP).");
  }

  const imageBitmap = await loadImageFromFile(file);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Browser tidak mendukung pemrosesan gambar Canvas.");
  }

  const renderAt = (widthLimit: number, q: number) => {
    let targetWidth = imageBitmap.width;
    let targetHeight = imageBitmap.height;

    if (targetWidth > widthLimit) {
      const ratio = widthLimit / targetWidth;
      targetWidth = widthLimit;
      targetHeight = Math.round(targetHeight * ratio);
    }

    canvas.width = targetWidth;
    canvas.height = targetHeight;
    // Fill white background for transparent PNGs before exporting to JPEG
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(imageBitmap, 0, 0, targetWidth, targetHeight);

    const url = canvas.toDataURL("image/jpeg", q);
    return { url, bytes: estimateBase64Bytes(url) };
  };

  let best = renderAt(maxWidth, quality);
  const qualitySteps = [0.62, 0.54, 0.46];
  for (const q of qualitySteps) {
    if (best.bytes <= TARGET_MAX_BYTES) break;
    best = renderAt(maxWidth, q);
  }

  if (best.bytes > TARGET_MAX_BYTES && maxWidth > 720) {
    best = renderAt(720, 0.54);
  }

  const sizeKb = Math.max(1, Math.round(best.bytes / 1024));
  return { dataUrl: best.url, sizeKb };
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Gagal membaca file gambar."));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Gagal memuat file gambar."));
    reader.readAsDataURL(file);
  });
}
