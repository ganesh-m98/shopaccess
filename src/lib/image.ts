const MAX_DIMENSION = 600;
const QUALITY = 0.82;

interface Source {
  image: CanvasImageSource & { width: number; height: number };
  cleanup: () => void;
}

/** Phone photos carry EXIF rotation; decode with orientation applied where supported. */
const loadSource = async (file: File): Promise<Source> => {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    return { image: bitmap, cleanup: () => bitmap.close() };
  } catch {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.src = url;
    await img.decode();
    return { image: img, cleanup: () => URL.revokeObjectURL(url) };
  }
};

/**
 * Centre-crops to a square, scales to 600px and flattens onto white.
 * A 12 MB camera shot comes out around 60 KB, so uploads stay well inside limits.
 */
export const compressImage = async (file: File): Promise<Blob> => {
  const { image, cleanup } = await loadSource(file);

  try {
    const side = Math.min(image.width, image.height);
    const canvas = document.createElement('canvas');
    canvas.width = MAX_DIMENSION;
    canvas.height = MAX_DIMENSION;

    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas is not available');

    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, MAX_DIMENSION, MAX_DIMENSION);
    context.drawImage(
      image,
      (image.width - side) / 2,
      (image.height - side) / 2,
      side,
      side,
      0,
      0,
      MAX_DIMENSION,
      MAX_DIMENSION,
    );

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', QUALITY),
    );
    if (!blob) throw new Error('Could not process this image');

    return blob;
  } finally {
    cleanup();
  }
};
