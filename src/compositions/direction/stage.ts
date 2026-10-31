/** The square every movement starts from and returns to. */
export const square = { x: 1280, y: 540, size: 240 } as const;

export const half = square.size / 2;

export const beats = {
  eject: 8,
  flip: 46,
  flood: 66,
  aperture: 106,
  dive: 120,
  open: 150,
  scatter: 164,
  rest: 204,
  end: 240,
} as const;
