import { phoneSpec, type Dot } from "./phone-frames";

type Opts = { scene?: boolean; id?: string };

/**
 * Rich, model-aware iPhone render in a 600x800 viewBox:
 *  - metallic frame rails (titanium/aluminium per model)
 *  - glass back with the design under a curvature sheen
 *  - photoreal camera lenses (layered glass radial + reflection + specular + metal ring)
 *  - contact shadow, and an optional vector desk scene
 *
 * `designSrc` = external path (inline DOM preview) or base64 data URI (self-contained).
 */
export function buildPhoneSvg(
  designSrc: string,
  baseColor = "#111827",
  model = "iPhone 15 Pro Max",
  opts: Opts = {}
): string {
  const { scene = false, id = "m" } = opts;
  const s = phoneSpec(model);
  const b = s.body;

  const lens = (d: Dot) => `
    <circle cx="${d.cx}" cy="${d.cy}" r="${d.r + 5}" fill="url(#${id}-ring)"/>
    <circle cx="${d.cx}" cy="${d.cy}" r="${d.r + 1.5}" fill="#06080f"/>
    <circle cx="${d.cx}" cy="${d.cy}" r="${d.r}" fill="url(#${id}-glass)"/>
    <circle cx="${d.cx}" cy="${d.cy}" r="${d.r}" fill="url(#${id}-sheen)"/>
    <circle cx="${d.cx}" cy="${d.cy}" r="${d.r * 0.42}" fill="#04060c"/>
    <ellipse cx="${d.cx - d.r * 0.34}" cy="${d.cy - d.r * 0.4}" rx="${d.r * 0.34}" ry="${d.r * 0.2}" fill="#ffffff" fill-opacity="0.55" transform="rotate(-32 ${d.cx} ${d.cy})"/>
    <circle cx="${d.cx + d.r * 0.32}" cy="${d.cy + d.r * 0.28}" r="${d.r * 0.1}" fill="#7fb3ff" fill-opacity="0.6"/>`;

  const flash = s.flash
    ? `<circle cx="${s.flash.cx}" cy="${s.flash.cy}" r="${s.flash.r}" fill="url(#${id}-flash)"/>`
    : "";
  const lidar = s.lidar
    ? `<circle cx="${s.lidar.cx}" cy="${s.lidar.cy}" r="${s.lidar.r}" fill="#0a0c14"/><circle cx="${s.lidar.cx}" cy="${s.lidar.cy}" r="${s.lidar.r * 0.5}" fill="#1b2740"/>`
    : "";

  const island = s.island
    ? `<rect x="${s.island.x - 2}" y="${s.island.y - 2}" width="${s.island.w + 4}" height="${s.island.h + 4}" rx="${s.island.r + 2}" fill="#000000" fill-opacity="0.28" filter="url(#${id}-soft)"/>
       <rect x="${s.island.x}" y="${s.island.y}" width="${s.island.w}" height="${s.island.h}" rx="${s.island.r}" fill="url(#${id}-island)"/>
       <rect x="${s.island.x}" y="${s.island.y}" width="${s.island.w}" height="${s.island.h}" rx="${s.island.r}" fill="none" stroke="#ffffff" stroke-opacity="0.10" stroke-width="1.5"/>`
    : "";

  const sceneBg = scene
    ? `<rect width="600" height="800" fill="url(#${id}-floor)"/>
       <ellipse cx="300" cy="150" rx="360" ry="240" fill="#ffffff" fill-opacity="0.05"/>
       <circle cx="92" cy="180" r="70" fill="${baseColor}" fill-opacity="0.35" filter="url(#${id}-soft)"/>
       <circle cx="520" cy="120" r="56" fill="#7c3aed" fill-opacity="0.30" filter="url(#${id}-soft)"/>
       <circle cx="500" cy="640" r="90" fill="#ff7eb6" fill-opacity="0.18" filter="url(#${id}-soft)"/>
       <rect width="600" height="800" fill="url(#${id}-vignette)"/>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800" role="img" aria-label="${model} kılıf önizleme">
  <defs>
    <clipPath id="${id}-clip"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${b.r}"/></clipPath>
    <linearGradient id="${id}-rail" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${s.rail.light}"/>
      <stop offset="0.5" stop-color="${s.rail.dark}"/>
      <stop offset="1" stop-color="${s.rail.light}"/>
    </linearGradient>
    <linearGradient id="${id}-bodyglass" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.22"/>
      <stop offset="0.45" stop-color="#ffffff" stop-opacity="0.03"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0.18"/>
    </linearGradient>
    <radialGradient id="${id}-glass" cx="0.4" cy="0.35" r="0.75">
      <stop offset="0" stop-color="#26375a"/>
      <stop offset="0.45" stop-color="#111c33"/>
      <stop offset="1" stop-color="#05070e"/>
    </radialGradient>
    <radialGradient id="${id}-sheen" cx="0.3" cy="0.24" r="0.5">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.45"/>
      <stop offset="0.55" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}-island" cx="0.5" cy="0.4" r="0.8">
      <stop offset="0" stop-color="${baseColor}"/>
      <stop offset="1" stop-color="#0a0c14"/>
    </radialGradient>
    <radialGradient id="${id}-ring" cx="0.4" cy="0.35" r="0.7">
      <stop offset="0" stop-color="#5b6273"/>
      <stop offset="0.6" stop-color="#2a2f3a"/>
      <stop offset="1" stop-color="#11141c"/>
    </radialGradient>
    <radialGradient id="${id}-flash" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#fff7e0"/>
      <stop offset="0.5" stop-color="#f4c873"/>
      <stop offset="1" stop-color="#7a5a1e"/>
    </radialGradient>
    <linearGradient id="${id}-floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#211a33"/>
      <stop offset="0.5" stop-color="#15101f"/>
      <stop offset="1" stop-color="#0b0810"/>
    </linearGradient>
    <radialGradient id="${id}-vignette" cx="0.5" cy="0.42" r="0.75">
      <stop offset="0.55" stop-color="#000000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0.55"/>
    </radialGradient>
    <filter id="${id}-soft" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="22"/>
    </filter>
    <filter id="${id}-shadow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="26"/>
    </filter>
  </defs>

  ${sceneBg}

  <!-- contact shadow -->
  <ellipse cx="312" cy="${b.y + b.h - 6}" rx="${b.w * 0.52}" ry="42" fill="#000000" fill-opacity="0.5" filter="url(#${id}-shadow)"/>

  <!-- metal frame rail -->
  <rect x="${b.x - 5}" y="${b.y - 5}" width="${b.w + 10}" height="${b.h + 10}" rx="${b.r + 5}" fill="url(#${id}-rail)"/>

  <!-- glass back with design -->
  <g clip-path="url(#${id}-clip)">
    <rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="${baseColor}"/>
    <image href="${designSrc}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" preserveAspectRatio="xMidYMid slice"/>
    <rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="url(#${id}-bodyglass)"/>
  </g>
  <rect x="${b.x + 1.5}" y="${b.y + 1.5}" width="${b.w - 3}" height="${b.h - 3}" rx="${b.r - 1.5}" fill="none" stroke="#ffffff" stroke-opacity="0.14" stroke-width="1.5"/>

  ${island}
  ${s.lenses.map(lens).join("")}
  ${lidar}
  ${flash}
</svg>`;
}

/** Self-contained mockup (vector scene + embedded design) for stored product images. */
export function buildMockupSvg(designSrc: string, baseColor = "#111827", model = "iPhone 15 Pro Max"): string {
  return buildPhoneSvg(designSrc, baseColor, model, { scene: true, id: "k" });
}
