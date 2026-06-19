export const hexToRgb = (hex: string): { r: number; g: number; b: number } => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
};

export const rgbToHex = (r: number, g: number, b: number): string => {
  const to = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`;
};

export const interpolateColor = (hexA: string, hexB: string, t: number): string => {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  return rgbToHex(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t);
};

export const getHeatColor = (
  value: number,
  min: number,
  max: number,
  colorStops: { stop: number; color: string }[] = [
    { stop: 0, color: "#F0FDFA" },
    { stop: 0.5, color: "#5EEAD4" },
    { stop: 1, color: "#0F766E" },
  ]
): string => {
  if (max === min) return colorStops[0].color;
  const t = Math.max(0, Math.min(1, (value - min) / (max - min)));
  for (let i = 0; i < colorStops.length - 1; i++) {
    const s1 = colorStops[i];
    const s2 = colorStops[i + 1];
    if (t >= s1.stop && t <= s2.stop) {
      const local = (t - s1.stop) / (s2.stop - s1.stop);
      return interpolateColor(s1.color, s2.color, local);
    }
  }
  return colorStops[colorStops.length - 1].color;
};

export const tagFrequencyColor = (count: number, maxCount: number): string => {
  const stops = [
    { stop: 0, color: "#FFF7ED" },
    { stop: 0.4, color: "#FDBA74" },
    { stop: 0.7, color: "#FB923C" },
    { stop: 1, color: "#DC2626" },
  ];
  return getHeatColor(count, 0, Math.max(1, maxCount), stops);
};

export const radarPalette = [
  "#0F766E",
  "#D97706",
  "#2563EB",
  "#DC2626",
  "#7C3AED",
  "#0891B2",
  "#BE185D",
  "#4D7C0F",
];
