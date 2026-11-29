export interface RectSize {
  readonly width: number;
  readonly height: number;
}

export const MIN_RECT_PX = 40;
export const MAX_RECT_WIDTH = 420;
export const MAX_RECT_HEIGHT = 320;

export const INITIAL_RECT_SIZE: RectSize = {
  width: 100,
  height: 100,
};

export const CHILD_RESET_RECT_SIZE: RectSize = {
  width: 200,
  height: 100,
};

export function clampRectSize(width: number, height: number): RectSize {
  const safeW = Number.isFinite(width)
    ? Math.min(MAX_RECT_WIDTH, Math.max(MIN_RECT_PX, Math.round(width)))
    : INITIAL_RECT_SIZE.width;
  const safeH = Number.isFinite(height)
    ? Math.min(MAX_RECT_HEIGHT, Math.max(MIN_RECT_PX, Math.round(height)))
    : INITIAL_RECT_SIZE.height;
  return { width: safeW, height: safeH };
}

export function computeRectArea(size: RectSize): number {
  return size.width * size.height;
}
