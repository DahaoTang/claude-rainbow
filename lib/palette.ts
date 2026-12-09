export const PALETTE = [
  { id: "red", label: "Red", hex: "#db4f59" },
  { id: "orange", label: "Orange", hex: "#db714f" },
  { id: "yellow", label: "Yellow", hex: "#c5a141" },
  { id: "green", label: "Green", hex: "#3faf5f" },
  { id: "blue", label: "Blue", hex: "#4f91db" },
  { id: "indigo", label: "Indigo", hex: "#4c44bc" },
  { id: "violet", label: "Violet", hex: "#b24ed7" },
] as const;

export type ColorId = (typeof PALETTE)[number]["id"];

export const WORK_COLOR: ColorId = "orange";

export const COLOR_IDS = PALETTE.map((c) => c.id) as ColorId[];

export function isColor(value: string): value is ColorId {
  return (COLOR_IDS as string[]).includes(value);
}

export function colorOf(id: ColorId) {
  return PALETTE.find((c) => c.id === id)!;
}

/** Account names the command accepts: letters, numbers, spaces, hyphens. */
export const NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 -]{0,19}$/;
