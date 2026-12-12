import type { CSSProperties } from "react";

export function isDarkColor(hexColor: string): boolean {
  let hex = hexColor.replace("#", "");
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (hex.length !== 6) return false;

  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.5;
}

export function getPageBackgroundStyle(backgroundColor?: string): {
  isDark: boolean;
  style: CSSProperties;
} {
  const isDark = backgroundColor ? isDarkColor(backgroundColor) : false;

  const style: CSSProperties = backgroundColor
    ? ({
        "--pattern-bg-color": backgroundColor,
        "--pattern-dot-base": isDark ? "#ffffff" : "var(--foreground)",
        backgroundColor: "var(--pattern-bg-color)",
      } as CSSProperties)
    : {};

  return { isDark, style };
}
