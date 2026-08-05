// Personal brand tokens per the forge-app-builder standard. UI in this app
// uses Tailwind utility classes directly for speed; this file documents the
// equivalent values so the palette stays consistent if/when componentized.

export const brand = {
  colors: {
    primary: "#2563EB",
    secondary: "#10B981",
    background: "#F9FAFB",
    surface: "#FFFFFF",
    border: "#E5E7EB",
    text: "#111827",
    textMuted: "#6B7280",
    success: "#059669",
    danger: "#DC2626",
  },
  envColors: {
    local: "#6B7280",
    dev: "#2563EB",
    prod: "#DC2626",
  },
  classificationColors: {
    Public: "#059669",
    Personal: "#2563EB",
    Sensitive: "#DC2626",
  },
} as const;

export type Brand = typeof brand;
