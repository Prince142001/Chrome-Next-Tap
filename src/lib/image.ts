async function draw(file: Blob, maxSize: number): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

/** Downscales a wallpaper to at most 2560px and re-encodes it as JPEG (keeps storage small). */
export async function prepareWallpaper(file: File): Promise<Blob> {
  const canvas = await draw(file, 2560);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not process image'))), 'image/jpeg', 0.88),
  );
}

/** Turns an uploaded icon into a small PNG data URL (stored inline with the shortcut). */
export async function prepareIcon(file: File): Promise<string> {
  return (await draw(file, 128)).toDataURL('image/png');
}

export const isImageFile = (f: File) => f.type.startsWith('image/');
