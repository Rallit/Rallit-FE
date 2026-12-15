export const MIN_NTRP = 1;
export const MAX_NTRP = 4;
export const NTRP_STEP = 0.5;

export const matchFormats = [
  { value: "SINGLES", label: "단식" },
  { value: "RALLY", label: "랠리" },
  { value: "DOUBLES", label: "복식" },
  { value: "MIXED_DOUBLES", label: "혼합복식" },
] as const;

export type MatchFormat = (typeof matchFormats)[number]["value"];
export const LAST_HOUR = 24;
