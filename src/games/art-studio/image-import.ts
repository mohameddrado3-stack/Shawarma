export interface ImagePlacement {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function fitImageIntoCanvas(
  imageWidth: number,
  imageHeight: number,
  canvasWidth: number,
  canvasHeight: number
): ImagePlacement | null {
  if (
    ![imageWidth, imageHeight, canvasWidth, canvasHeight].every(value =>
      Number.isFinite(value) && value > 0
    )
  ) return null;

  const scale = Math.min(canvasWidth / imageWidth, canvasHeight / imageHeight, 1);
  const width = Math.max(1, imageWidth * scale);
  const height = Math.max(1, imageHeight * scale);
  return {
    x: (canvasWidth - width) / 2,
    y: (canvasHeight - height) / 2,
    width,
    height
  };
}
