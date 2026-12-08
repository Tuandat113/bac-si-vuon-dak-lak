export interface CompressedImage {
  base64: string;
  mimeType: string;
  dataUrl: string;
  thumbnailDataUrl: string;
}

function resizeCanvas(img: HTMLImageElement, maxDim: number, quality: number): string {
  const canvas = document.createElement("canvas");
  let { width, height } = img;
  if (width > maxDim || height > maxDim) {
    if (width > height) {
      height = Math.round((height * maxDim) / width);
      width = maxDim;
    } else {
      width = Math.round((width * maxDim) / height);
      height = maxDim;
    }
  }
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.drawImage(img, 0, 0, width, height);
  }
  return canvas.toDataURL("image/jpeg", quality);
}

export function compressImageFile(file: File): Promise<CompressedImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Không thể đọc tệp ảnh."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Tệp không phải định dạng ảnh hợp lệ."));
      img.onload = () => {
        const dataUrl = resizeCanvas(img, 1024, 0.8);
        const thumbnailDataUrl = resizeCanvas(img, 240, 0.6);
        const base64 = dataUrl.split(",")[1] || "";
        resolve({
          base64,
          mimeType: "image/jpeg",
          dataUrl,
          thumbnailDataUrl,
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
