/**
 * Per-model iPhone silhouette + camera-module geometry, in a 600x800 viewBox.
 * Covers iPhone 11–17 (incl. Pro / Pro Max). Single source of truth shared by the
 * baked SVG and the live <PhoneMockup>, so a saved product and the on-page preview match.
 */
export type Dot = { cx: number; cy: number; r: number };
export type PhoneSpec = {
  family: "pro" | "dual" | "square" | "android";
  label: string;
  body: { x: number; y: number; w: number; h: number; r: number };
  rail: { light: string; dark: string }; // metallic frame tone (titanium / aluminium)
  island: { x: number; y: number; w: number; h: number; r: number } | null;
  lenses: Dot[];
  flash?: Dot;
  lidar?: Dot;
};

const TITANIUM = { light: "#c9cdd6", dark: "#3a3f4a" };
const ALUMINIUM = { light: "#e7e9ee", dark: "#9aa0ad" };

function modelNumber(m: string): number {
  const match = m.match(/\b(1[1-7])\b/);
  return match ? parseInt(match[1], 10) : 15;
}

export function phoneSpec(model: string): PhoneSpec {
  const m = (model || "").toLowerCase();
  const isIphone = m.includes("iphone");
  const isPro = m.includes("pro");
  const isMax = m.includes("max") || m.includes("plus");
  const n = modelNumber(m);

  if (isIphone && isPro) {
    // Triple-camera square module (Pro / Pro Max), titanium-ish rails on 15+.
    const big = isMax;
    return {
      family: "pro",
      label: "Pro üçlü kamera sistemi",
      body: big
        ? { x: 146, y: 60, w: 308, h: 680, r: 70 }
        : { x: 156, y: 70, w: 288, h: 660, r: 64 },
      rail: n >= 15 ? TITANIUM : ALUMINIUM,
      island: big
        ? { x: 168, y: 90, w: 176, h: 176, r: 42 }
        : { x: 172, y: 96, w: 162, h: 162, r: 38 },
      lenses: big
        ? [
            { cx: 220, cy: 148, r: 31 },
            { cx: 292, cy: 148, r: 31 },
            { cx: 220, cy: 220, r: 31 },
          ]
        : [
            { cx: 220, cy: 150, r: 28 },
            { cx: 286, cy: 150, r: 28 },
            { cx: 220, cy: 216, r: 28 },
          ],
      flash: big ? { cx: 292, cy: 220, r: 11 } : { cx: 286, cy: 216, r: 10 },
      lidar: big ? { cx: 292, cy: 184, r: 12 } : { cx: 286, cy: 183, r: 11 },
    };
  }

  if (isIphone && n === 11) {
    // iPhone 11: square module, two lenses stacked vertically.
    return {
      family: "square",
      label: "İkili kamera",
      body: { x: 158, y: 74, w: 284, h: 652, r: 58 },
      rail: ALUMINIUM,
      island: { x: 176, y: 100, w: 128, h: 150, r: 34 },
      lenses: [
        { cx: 222, cy: 144, r: 26 },
        { cx: 222, cy: 206, r: 26 },
      ],
      flash: { cx: 268, cy: 175, r: 9 },
    };
  }

  if (isIphone) {
    // Standard 12–17: dual diagonal in a rounded square module.
    return {
      family: "dual",
      label: "İkili kamera",
      body: isMax
        ? { x: 152, y: 66, w: 296, h: 668, r: 64 }
        : { x: 158, y: 74, w: 284, h: 652, r: 60 },
      rail: ALUMINIUM,
      island: { x: 176, y: 100, w: 134, h: 134, r: 34 },
      lenses: [
        { cx: 212, cy: 140, r: 27 },
        { cx: 268, cy: 196, r: 27 },
      ],
      flash: { cx: 268, cy: 140, r: 10 },
    };
  }

  // Android / other: separate vertical lenses, squarer body.
  return {
    family: "android",
    label: "Çoklu kamera",
    body: { x: 158, y: 70, w: 284, h: 660, r: 44 },
    rail: ALUMINIUM,
    island: null,
    lenses: [
      { cx: 206, cy: 138, r: 22 },
      { cx: 206, cy: 194, r: 22 },
      { cx: 206, cy: 250, r: 22 },
    ],
    flash: { cx: 206, cy: 298, r: 9 },
  };
}
