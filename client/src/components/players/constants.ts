import type { ShotType } from "@/types";

export const SHOT_TYPES: ShotType[] = ["forehand", "backhand", "serve", "volley"];
export const SHORT: Record<ShotType, string> = { forehand: "FH", backhand: "BH", serve: "SV", volley: "VO" };

export const TOURS = ["ATP", "WTA"] as const;
export const HANDS = ["right", "left"] as const;
export const BACKHANDS = ["one-handed", "two-handed"] as const;
export const SERVES = ["platform", "pinpoint"] as const;

export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
