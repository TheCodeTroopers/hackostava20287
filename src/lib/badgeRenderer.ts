import QRCode from "qrcode";
import { GIFEncoder, applyPalette, quantize } from "gifenc";
import {
  type BadgeOrientation,
  type BadgeSkin,
  type BuilderProfile,
  getOfficialSiteUrl,
} from "./builderIdConfig";

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();
let cleanedEtchingCache: HTMLCanvasElement | null = null;

/**
 * Strips the pale off-white paper background from `id-back-etching.jpg` ONCE so only
 * pure crisp teal ink lines float seamlessly over any card skin with zero beige seam.
 */
function getTransparentEtching(img: HTMLImageElement): HTMLCanvasElement {
  if (cleanedEtchingCache) return cleanedEtchingCache;
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return c;
  ctx.drawImage(img, 0, 0);
  try {
    const id = ctx.getImageData(0, 0, c.width, c.height);
    const d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      if (luma >= 232) {
        d[i + 3] = 0;
      } else if (luma > 190) {
        // Smooth feathering around thin ink strokes so zero jagged halos remain
        const t = (232 - luma) / (232 - 190);
        d[i + 3] = Math.round(t * t * 255);
      }
    }
    ctx.putImageData(id, 0, 0);
  } catch {
    // fallback silently if tainted
  }
  cleanedEtchingCache = c;
  return c;
}

function loadImg(url: string | null | undefined): Promise<HTMLImageElement | null> {
  if (!url) return Promise.resolve(null);
  const existing = imageCache.get(url);
  if (existing && !url.startsWith("data:")) return existing;

  const p = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });

  if (!url.startsWith("data:")) imageCache.set(url, p);
  return p;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function fitTextFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startPx: number,
  minPx: number,
  family: string,
  weight = "700"
): number {
  let px = startPx;
  while (px > minPx) {
    ctx.font = `${weight} ${px}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) return px;
    px -= 2;
  }
  return minPx;
}

function getSkinTheme(skin: BadgeSkin) {
  if (skin.id === "midnight-tech") {
    // Royal Violet dark PVC theme
    return {
      cardBg: "#140A29",
      ink: "#F8F5FF",
      muted: "#B8A6DC",
      line: "rgba(199, 166, 245, 0.26)",
      band: "#2A124A",
      pillBg: "#F0C656",
      pillText: "#1C0B33",
      wave: "#A97CF0",
      waveAccent: "#F0C656",
      wordPrimary: "#F8F4EC",
      wordYear: "#F2B63D",
      qrLight: "#FFFFFF",
      qrDark: "#140A29",
      barcode: "#F8F5FF",
      isDark: true,
    };
  }
  if (skin.id === "heritage-gold") {
    // Royal Maroon PVC theme
    return {
      cardBg: "#FBF6EE",
      ink: "#260B0D",
      muted: "#6B423D",
      line: "rgba(94, 13, 18, 0.2)",
      band: "#5E0D12",
      pillBg: "#F0C656",
      pillText: "#2F0709",
      wave: "#7E1D24",
      waveAccent: "#C88A2E",
      wordPrimary: "#4A0A0E",
      wordYear: "#D8931E",
      qrLight: "#FBF6EE",
      qrDark: "#2C0908",
      barcode: "#260B0D",
      isDark: false,
    };
  }
  if (skin.id === "ocean-blue") {
    // Ocean Teal PVC theme
    return {
      cardBg: "#EEF6F8",
      ink: "#0B2433",
      muted: "#3F6275",
      line: "rgba(16, 70, 96, 0.22)",
      band: "#0A465A",
      pillBg: "#F0C656",
      pillText: "#0B2433",
      wave: "#12738F",
      waveAccent: "#29A8BF",
      wordPrimary: "#0A2538",
      wordYear: "#E5A022",
      qrLight: "#EEF6F8",
      qrDark: "#0B2433",
      barcode: "#0B2433",
      isDark: false,
    };
  }
  // Default: Classic Navy & matte ivory PVC match to reference design!
  return {
    cardBg: "#F5F3EE",
    ink: "#111827",
    muted: "#4B5563",
    line: "rgba(17, 24, 39, 0.18)",
    band: "#061B2E",
    pillBg: "#F0C656",
    pillText: "#111827",
    wave: "#0F607A",
    waveAccent: "#189AB4",
    wordPrimary: "#091E33",
    wordYear: "#E6A320",
    qrLight: "#F5F3EE",
    qrDark: "#0B1624",
    barcode: "#111111",
    isDark: false,
  };
}

/** Extracts clean short city label (e.g. "Udupi, Karnataka" -> "Udupi") */
function shortCity(location: string): string {
  const clean = location.trim() || "Udupi";
  return clean.split(",")[0]?.trim() || "Udupi";
}

/** Draws a deterministic crisp barcode uniquely derived from the Builder ID */
function drawBarcode(
  ctx: CanvasRenderingContext2D,
  code: string,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  let seed = 2166136261;
  for (let i = 0; i < code.length; i++) {
    seed ^= code.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  const bars: number[] = [];
  for (let i = 0; i < 64; i++) {
    seed = Math.imul(seed ^ (seed >>> 13), 1597334677);
    const v = ((seed >>> 0) % 100) / 100;
    bars.push(i % 7 === 0 ? 2 : v > 0.56 ? 3 : v > 0.25 ? 2 : 1);
  }

  ctx.save();
  ctx.fillStyle = color;
  let cx = x;
  const maxUnits = bars.reduce((a, b) => a + b + 1.15, 0);
  const unitW = w / maxUnits;
  bars.forEach((units, i) => {
    const bw = Math.max(2, units * unitW);
    if (cx + bw <= x + w) {
      if (i % 2 === 0 || i === 0 || i === bars.length - 1 || i % 9 === 0) {
        ctx.fillRect(cx, y, bw, h);
      }
    }
    cx += bw + unitW * 1.15;
  });
  ctx.restore();
}

/** Draws the sleek teal curling wave + pixel squares accent (bottom-right of Front) */
function drawWavePixelAccent(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  primary: string,
  accent: string
) {
  ctx.save();
  ctx.translate(x, y);

  // Flowing wave swoosh
  ctx.beginPath();
  ctx.moveTo(0, h * 0.62);
  ctx.bezierCurveTo(w * 0.25, h * 0.25, w * 0.45, h * 0.2, w * 0.64, h * 0.56);
  ctx.bezierCurveTo(w * 0.5, h * 0.36, w * 0.3, h * 0.42, 0, h * 0.62);
  ctx.fillStyle = primary;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(w * 0.08, h * 0.72);
  ctx.bezierCurveTo(w * 0.28, h * 0.44, w * 0.48, h * 0.48, w * 0.68, h * 0.62);
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(3, h * 0.055);
  ctx.lineCap = "round";
  ctx.stroke();

  // Digital pixel squares dispersing right
  const pixels = [
    [0.64, 0.56, 0.065],
    [0.72, 0.44, 0.05],
    [0.77, 0.56, 0.072],
    [0.84, 0.38, 0.058],
    [0.89, 0.28, 0.078],
    [0.95, 0.16, 0.064],
  ];
  pixels.forEach(([px, py, ps], idx) => {
    ctx.fillStyle = idx % 2 === 0 ? primary : accent;
    const sz = w * ps;
    ctx.fillRect(w * px, h * py, sz, sz * 0.85);
  });

  ctx.restore();
}

/** Draws the dark navy stripe with sweeping golden wave lines + teal pixel squares on the Back card */
function drawBackHeaderBand(
  ctx: CanvasRenderingContext2D,
  w: number,
  y: number,
  h: number,
  theme: ReturnType<typeof getSkinTheme>
) {
  ctx.save();
  ctx.fillStyle = theme.band;
  ctx.fillRect(0, y, w, h);

  // Elegant golden curved multi-strand ocean wave left -> center
  const strokes = [
    { dy: 0, width: 5.5, alpha: 0.95 },
    { dy: 11, width: 3.5, alpha: 0.82 },
    { dy: 21, width: 2.2, alpha: 0.62 },
    { dy: 30, width: 1.4, alpha: 0.4 },
  ];
  strokes.forEach((s) => {
    ctx.beginPath();
    ctx.moveTo(-10, y + h * 0.72 + s.dy * 0.4);
    ctx.bezierCurveTo(
      w * 0.12,
      y + h * 0.95 + s.dy * 0.25,
      w * 0.18,
      y + h * 0.08 + s.dy * 0.5,
      w * 0.33,
      y + h * 0.24 + s.dy * 0.45
    );
    ctx.bezierCurveTo(
      w * 0.46,
      y + h * 0.38 + s.dy * 0.4,
      w * 0.52,
      y + h * 0.84 + s.dy * 0.2,
      w * 0.76,
      y + h * 0.64 + s.dy * 0.35
    );
    ctx.strokeStyle = theme.wordYear;
    ctx.globalAlpha = s.alpha;
    ctx.lineWidth = s.width;
    ctx.stroke();
  });

  // Cyan/teal floating pixel cluster on right
  ctx.globalAlpha = 1;
  const pxSquares = [
    [0.74, 0.58, 18],
    [0.78, 0.34, 24],
    [0.82, 0.62, 16],
    [0.85, 0.26, 26],
    [0.89, 0.52, 20],
    [0.92, 0.2, 22],
    [0.95, 0.42, 16],
  ];
  pxSquares.forEach(([fx, fy, sz], idx) => {
    ctx.save();
    ctx.translate(w * fx, y + h * fy);
    ctx.transform(1, 0, -0.26, 1, 0, 0);
    ctx.fillStyle = idx % 2 === 0 ? "#1293B0" : "#3CD2C7";
    ctx.fillRect(0, 0, sz, sz * 0.78);
    ctx.restore();
  });

  ctx.restore();
}

function drawCodeIcon(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(4, size * 0.14);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const r = size * 0.44;
  ctx.beginPath();
  ctx.moveTo(-r * 0.45, -r * 0.55);
  ctx.lineTo(-r, 0);
  ctx.lineTo(-r * 0.45, r * 0.55);
  ctx.moveTo(r * 0.45, -r * 0.55);
  ctx.lineTo(r, 0);
  ctx.lineTo(r * 0.45, r * 0.55);
  ctx.moveTo(r * 0.18, -r * 0.78);
  ctx.lineTo(-r * 0.18, r * 0.78);
  ctx.stroke();
  ctx.restore();
}

function drawSquareAvatar(
  ctx: CanvasRenderingContext2D,
  photoImg: HTMLImageElement | null,
  name: string,
  x: number,
  y: number,
  w: number,
  h: number,
  zoom = 1,
  offsetY = 0
) {
  ctx.save();
  ctx.shadowColor = "rgba(17, 24, 39, 0.16)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  roundRectPath(ctx, x, y, w, h, 24);
  ctx.fillStyle = "#1E293B";
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRectPath(ctx, x, y, w, h, 24);
  ctx.clip();

  if (photoImg) {
    const baseScale = Math.max(w / photoImg.width, h / photoImg.height);
    const s = baseScale * Math.max(1, Math.min(2.2, zoom));
    const dw = photoImg.width * s;
    const dh = photoImg.height * s;
    const shiftY = (offsetY / 100) * (dh - h) * 0.5;
    ctx.drawImage(photoImg, x + (w - dw) / 2, y + (h - dh) / 2 + shiftY, dw, dh);
  } else {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, "#0A233A");
    g.addColorStop(1, "#185A75");
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);

    const initials = (name.trim() || "H B")
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("");
    ctx.fillStyle = "#F7E7C4";
    ctx.font = `800 ${Math.round(w * 0.34)}px "Nunito Sans", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initials || "HB", x + w / 2, y + h / 2 + 4);
  }
  ctx.restore();
}

/**
 * Renders the FRONT side matching the crisp modern Hackotsava 2027 conference pass:
 * - Portrait (1024 x 1440) & Landscape (1440 x 1024)
 */
export async function renderBadgeFront(
  profile: BuilderProfile,
  skin: BadgeSkin,
  orientation: BadgeOrientation
): Promise<HTMLCanvasElement> {
  const isPortrait = orientation === "portrait";
  const w = isPortrait ? 1024 : 1440;
  const h = isPortrait ? 1440 : 1024;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const theme = getSkinTheme(skin);
  const [heroBanner, smvitmLogo, photoImg] = await Promise.all([
    loadImg("/assets/id-banner-hero.jpg"),
    loadImg("/assets/smvitm-logo.png"),
    loadImg(profile.photoDataUrl),
  ]);
  void smvitmLogo;

  // Clean matte PVC card base
  ctx.fillStyle = theme.cardBg;
  ctx.fillRect(0, 0, w, h);

  const nameText = profile.name.trim() || "Your Name";
  const rawRole = (profile.role.trim() || "Builder").replace(/\s*\(.*?\)\s*/g, "").trim();
  const roleText = (rawRole || "Builder").toUpperCase();
  const collegeText = profile.college.trim() || "SMVITM, Udupi";
  const cityText = shortCity(profile.location);

  if (isPortrait) {
    // 1. Top Header Bar: </> | NATIONAL LEVEL HACKATHON   [BUILDER]
    const hy = 186;
    drawCodeIcon(ctx, 88, hy, 48, theme.ink);

    ctx.strokeStyle = theme.line;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(136, hy - 22);
    ctx.lineTo(136, hy + 22);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = theme.ink;
    ctx.font = `800 24px "Nunito Sans", system-ui, sans-serif`;
    ctx.fillText("NATIONAL LEVEL HACKATHON", 158, hy + 1);

    // Role Gold Pill on top-right
    ctx.font = `800 26px "Nunito Sans", system-ui, sans-serif`;
    const pillW = Math.min(260, Math.max(154, ctx.measureText(roleText).width + 54));
    const pillH = 54;
    const pillX = w - 52 - pillW;
    roundRectPath(ctx, pillX, hy - pillH / 2, pillW, pillH, 12);
    ctx.fillStyle = theme.pillBg;
    ctx.fill();
    ctx.fillStyle = theme.pillText;
    ctx.textAlign = "center";
    ctx.fillText(roleText, pillX + pillW / 2, hy + 1);

    // 2. Hero Yakshagana + HACKOTSAVA 2027 Banner Window
    const bx = 52;
    const by = 248;
    const bw = w - 104;
    const bh = 518;
    ctx.save();
    roundRectPath(ctx, bx, by, bw, bh, 28);
    ctx.fillStyle = "#061524";
    ctx.fill();
    ctx.clip();
    if (heroBanner) {
      const sc = Math.max(bw / heroBanner.width, bh / heroBanner.height);
      const dw = heroBanner.width * sc;
      const dh = heroBanner.height * sc;
      ctx.drawImage(heroBanner, bx + (bw - dw) / 2, by + (bh - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = "#FFE4A6";
      ctx.font = `800 58px "Almendra", Georgia, serif`;
      ctx.textAlign = "center";
      ctx.fillText("HACKOTSAVA 2027", bx + bw / 2, by + bh / 2);
    }
    ctx.restore();

    // 3. Profile Section: Square Rounded Photo + Bold Name + College + CITY | PASS ID
    drawSquareAvatar(ctx, photoImg, nameText, 52, 804, 266, 286, profile.photoZoom, profile.photoOffsetY);

    const tx = 356;
    const maxTw = w - 52 - tx;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";

    const namePx = fitTextFontSize(ctx, nameText, maxTw, 72, 38, '"Nunito Sans", system-ui, sans-serif', "800");
    ctx.fillStyle = theme.ink;
    ctx.font = `800 ${namePx}px "Nunito Sans", system-ui, sans-serif`;
    ctx.fillText(nameText, tx, 862);

    const colPx = fitTextFontSize(ctx, collegeText, maxTw, 38, 22, '"Nunito Sans", system-ui, sans-serif', "600");
    ctx.fillStyle = theme.muted;
    ctx.font = `600 ${colPx}px "Nunito Sans", system-ui, sans-serif`;
    ctx.fillText(collegeText, tx, 926);

    // Thin divider rule above CITY | PASS ID
    ctx.strokeStyle = theme.line;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(tx, 968);
    ctx.lineTo(w - 52, 968);
    ctx.stroke();

    // Two-column metadata
    const colSplitX = tx + 240;
    ctx.fillStyle = theme.muted;
    ctx.font = `700 22px "Nunito Sans", system-ui, sans-serif`;
    ctx.fillText("CITY", tx, 1006);
    ctx.fillStyle = theme.ink;
    const cityPx = fitTextFontSize(ctx, cityText, 215, 36, 22, '"Nunito Sans", system-ui, sans-serif', "700");
    ctx.font = `700 ${cityPx}px "Nunito Sans", system-ui, sans-serif`;
    ctx.fillText(cityText, tx, 1054);

    ctx.strokeStyle = theme.line;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(colSplitX, 992);
    ctx.lineTo(colSplitX, 1084);
    ctx.stroke();

    ctx.fillStyle = theme.muted;
    ctx.font = `700 22px "Nunito Sans", system-ui, sans-serif`;
    ctx.fillText("PASS ID", colSplitX + 26, 1006);
    ctx.fillStyle = theme.ink;
    ctx.font = `700 34px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.fillText(profile.builderId, colSplitX + 26, 1054);

    // 4. Bottom horizontal divider + Barcode + Teal Wave Pixel Accent
    ctx.strokeStyle = theme.line;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(52, 1146);
    ctx.lineTo(w - 52, 1146);
    ctx.stroke();

    drawBarcode(ctx, profile.builderId, 52, 1216, 476, 122, theme.barcode);
    drawWavePixelAccent(ctx, 594, 1188, 378, 168, theme.wave, theme.waveAccent);
  } else {
    // LANDSCAPE FRONT (1440 x 1024)
    const hy = 128;
    drawCodeIcon(ctx, 90, hy, 44, theme.ink);
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = theme.ink;
    ctx.font = `800 24px "Nunito Sans", system-ui, sans-serif`;
    ctx.fillText("NATIONAL LEVEL HACKATHON", 136, hy + 1);

    ctx.font = `800 24px "Nunito Sans", system-ui, sans-serif`;
    const pillW = Math.min(260, Math.max(150, ctx.measureText(roleText).width + 54));
    roundRectPath(ctx, w - 56 - pillW, hy - 25, pillW, 50, 12);
    ctx.fillStyle = theme.pillBg;
    ctx.fill();
    ctx.fillStyle = theme.pillText;
    ctx.textAlign = "center";
    ctx.fillText(roleText, w - 56 - pillW / 2, hy + 1);

    // Left hero banner
    const bx = 56;
    const by = 190;
    const bw = 720;
    const bh = 405;
    ctx.save();
    roundRectPath(ctx, bx, by, bw, bh, 26);
    ctx.fillStyle = "#061524";
    ctx.fill();
    ctx.clip();
    if (heroBanner) {
      const sc = Math.max(bw / heroBanner.width, bh / heroBanner.height);
      ctx.drawImage(heroBanner, bx + (bw - heroBanner.width * sc) / 2, by + (bh - heroBanner.height * sc) / 2, heroBanner.width * sc, heroBanner.height * sc);
    }
    ctx.restore();

    // Right profile card
    drawSquareAvatar(ctx, photoImg, nameText, 824, 190, 240, 250, profile.photoZoom, profile.photoOffsetY);
    ctx.textAlign = "left";
    const namePx = fitTextFontSize(ctx, nameText, 560, 62, 34, '"Nunito Sans", system-ui, sans-serif', "800");
    ctx.fillStyle = theme.ink;
    ctx.font = `800 ${namePx}px "Nunito Sans", system-ui, sans-serif`;
    ctx.fillText(nameText, 824, 504);

    ctx.fillStyle = theme.muted;
    ctx.font = `600 30px "Nunito Sans", system-ui, sans-serif`;
    ctx.fillText(collegeText, 824, 558);

    // Bottom strip
    ctx.strokeStyle = theme.line;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(56, 650);
    ctx.lineTo(w - 56, 650);
    ctx.stroke();

    ctx.fillStyle = theme.muted;
    ctx.font = `700 20px "Nunito Sans", system-ui, sans-serif`;
    ctx.fillText("CITY", 56, 704);
    ctx.fillStyle = theme.ink;
    ctx.font = `700 34px "Nunito Sans", system-ui, sans-serif`;
    ctx.fillText(cityText, 56, 750);

    ctx.fillStyle = theme.muted;
    ctx.font = `700 20px "Nunito Sans", system-ui, sans-serif`;
    ctx.fillText("PASS ID", 320, 704);
    ctx.fillStyle = theme.ink;
    ctx.font = `700 32px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.fillText(profile.builderId, 320, 750);

    drawBarcode(ctx, profile.builderId, 56, 826, 480, 118, theme.barcode);
    drawWavePixelAccent(ctx, 960, 792, 420, 176, theme.wave, theme.waveAccent);
  }

  return canvas;
}

/**
 * Renders the BACK side matching the crisp modern Hackotsava 2027 reference:
 * navy golden-wave header band + scannable QR code (`https://hackotsava.sode-edu.in`)
 * + unique Builder ID + bold italic wordmark + fine teal Coastal Karnataka etching!
 */
export async function renderBadgeBack(
  profile: BuilderProfile,
  skin: BadgeSkin,
  orientation: BadgeOrientation
): Promise<HTMLCanvasElement> {
  const isPortrait = orientation === "portrait";
  const w = isPortrait ? 1024 : 1440;
  const h = isPortrait ? 1440 : 1024;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const theme = getSkinTheme(skin);
  const officialUrl = getOfficialSiteUrl();
  const qrCanvas = document.createElement("canvas");
  await QRCode.toCanvas(qrCanvas, officialUrl, {
    width: 460,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: theme.qrDark,
      light: theme.qrLight,
    },
  });

  const backEtching = await loadImg("/assets/id-back-etching.jpg");

  // Clean matte PVC card base
  ctx.fillStyle = theme.cardBg;
  ctx.fillRect(0, 0, w, h);

  if (isPortrait) {
    // 1. Dark navy header stripe with golden wave + teal pixels
    drawBackHeaderBand(ctx, w, 152, 134, theme);

    // 2. Centered crisp scannable QR code
    const qrSize = 382;
    const qrX = (w - qrSize) / 2;
    const qrY = 352;
    if (theme.isDark) {
      roundRectPath(ctx, qrX - 18, qrY - 18, qrSize + 36, qrSize + 36, 20);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
    }
    ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);

    // 3. Unique Builder ID monospace code
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = theme.ink;
    ctx.font = `700 42px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.fillText(profile.builderId, w / 2, 816);

    // 4. Thin divider line
    ctx.strokeStyle = theme.line;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(104, 888);
    ctx.lineTo(w - 104, 888);
    ctx.stroke();

    // 5. Slanted heavy wordmark: HACKOTSAVA 2027
    ctx.save();
    ctx.font = `italic 900 72px "Nunito Sans", system-ui, sans-serif`;
    const part1 = "HACKOTSAVA ";
    const part2 = "2027";
    const w1 = ctx.measureText(part1).width;
    const w2 = ctx.measureText(part2).width;
    const startX = (w - (w1 + w2)) / 2;
    ctx.textAlign = "left";
    ctx.fillStyle = theme.wordPrimary;
    ctx.fillText(part1, startX, 962);
    ctx.fillStyle = theme.wordYear;
    ctx.fillText(part2, startX + w1, 962);
    ctx.restore();

    ctx.fillStyle = theme.muted;
    ctx.font = `700 24px "Nunito Sans", system-ui, sans-serif`;
    ctx.fillText("IMAGINE   •   CREATE   •   CELEBRATE", w / 2, 1024);

    // 6. Delicate teal pen-and-ink Coastal Karnataka etching (transparent paper cutout -> zero seam!)
    if (backEtching) {
      const cleanInk = getTransparentEtching(backEtching);
      ctx.save();
      if (theme.isDark) {
        ctx.filter = "invert(1) brightness(1.25)";
        ctx.globalAlpha = 0.28;
      }
      const ew = w + 12;
      const eh = Math.round(ew * (cleanInk.height / cleanInk.width));
      ctx.drawImage(cleanInk, -6, h - eh + 24, ew, eh);
      ctx.restore();
    } else {
      drawWavePixelAccent(ctx, 80, h - 180, w - 160, 150, theme.wave, theme.waveAccent);
    }
  } else {
    // LANDSCAPE BACK (1440 x 1024)
    drawBackHeaderBand(ctx, w, 128, 118, theme);

    const qrSize = 372;
    const qrX = 160;
    const qrY = 340;
    if (theme.isDark) {
      roundRectPath(ctx, qrX - 18, qrY - 18, qrSize + 36, qrSize + 36, 20);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
    }
    ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = theme.ink;
    ctx.font = `700 38px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.fillText(profile.builderId, qrX + qrSize / 2, qrY + qrSize + 56);

    const rx = 980;
    ctx.save();
    ctx.font = `italic 900 72px "Nunito Sans", system-ui, sans-serif`;
    const part1 = "HACKOTSAVA ";
    const part2 = "2027";
    const w1 = ctx.measureText(part1).width;
    const w2 = ctx.measureText(part2).width;
    const sx = rx - (w1 + w2) / 2;
    ctx.textAlign = "left";
    ctx.fillStyle = theme.wordPrimary;
    ctx.fillText(part1, sx, 446);
    ctx.fillStyle = theme.wordYear;
    ctx.fillText(part2, sx + w1, 446);
    ctx.restore();

    ctx.fillStyle = theme.muted;
    ctx.font = `700 22px "Nunito Sans", system-ui, sans-serif`;
    ctx.fillText("IMAGINE   •   CREATE   •   CELEBRATE", rx, 514);

    ctx.fillStyle = theme.wave;
    ctx.font = `800 26px "Nunito Sans", system-ui, sans-serif`;
    ctx.fillText("hackotsava.sode-edu.in", rx, 578);

    if (backEtching) {
      const cleanInk = getTransparentEtching(backEtching);
      ctx.save();
      if (theme.isDark) {
        ctx.filter = "invert(1) brightness(1.25)";
        ctx.globalAlpha = 0.28;
      }
      const ew = 760;
      const eh = Math.round(ew * (cleanInk.height / cleanInk.width));
      ctx.drawImage(cleanInk, w - ew - 20, h - eh + 18, ew, eh);
      ctx.restore();
    }
  }

  return canvas;
}

/**
 * Generates the signature woven CREAM lanyard strap with a crimson-gold ornamental
 * border ribbon on the left and bold dark-navy slanted "HACKOTSAVA" lettering!
 */
export function renderStrapDataUrl(skin: BadgeSkin): string {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 112;
  const ctx = c.getContext("2d");
  if (!ctx) return "";

  const isMidnight = skin.id === "midnight-tech";
  const strapBg = isMidnight ? "#0B192C" : "#F4ECDC";
  const borderCol = isMidnight ? "#0F4C5C" : "#8E1616";
  const motifCol = "#F0C656";
  const textCol = isMidnight ? "#F4ECDC" : "#0B1F33";

  ctx.fillStyle = strapBg;
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle woven fabric horizontal grain
  ctx.fillStyle = isMidnight ? "rgba(255,255,255,0.04)" : "rgba(70,40,20,0.045)";
  for (let x = 0; x < c.width; x += 6) {
    ctx.fillRect(x, 0, 2, c.height);
  }

  // Rotate 180deg so Lanyard's +90deg strap mapping places the crimson border on the
  // LEFT edge and "HACKOTSAVA" reading bottom-to-top to match the reference lanyard.
  ctx.save();
  ctx.translate(c.width, c.height);
  ctx.rotate(Math.PI);

  // Ornate crimson & gold border band running along the edge of the strap
  ctx.fillStyle = borderCol;
  ctx.fillRect(0, 8, c.width, 30);
  ctx.fillStyle = motifCol;
  ctx.fillRect(0, 6, c.width, 3);
  ctx.fillRect(0, 38, c.width, 3);

  // Repeating scalloped diamond temple motif inside the crimson stripe
  for (let x = 20; x < c.width; x += 38) {
    ctx.beginPath();
    ctx.moveTo(x, 14);
    ctx.lineTo(x + 9, 23);
    ctx.lineTo(x, 32);
    ctx.lineTo(x - 9, 23);
    ctx.closePath();
    ctx.strokeStyle = motifCol;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = motifCol;
    ctx.beginPath();
    ctx.arc(x, 23, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bold slanted navy HACKOTSAVA wordmark
  ctx.fillStyle = textCol;
  ctx.font = `italic 900 42px "Nunito Sans", system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("HACKOTSAVA", c.width / 2, 74);

  ctx.restore();

  return c.toDataURL("image/png");
}

/**
 * Draws the shared wide LinkedIn showcase stage (used by BOTH the 2× high-res PNG sheet
 * and every frame of the silky 20 fps dual-lanyard animated GIF!):
 * - Deep coastal theme background + subtle corner waves + centered Hackotsava 2027 emblem
 * - BOTH Front Side & Back Side hanging simultaneously on woven HACKOTSAVA belts
 * - Brushed gold clamps, open split rings, punched pill slots & crisp labels
 */
function buildShowcaseBgCanvas(
  w: number,
  h: number,
  skin: BadgeSkin,
  logoImg: HTMLImageElement | null,
  leftCX: number,
  rightCX: number,
  cardTop: number,
  cardH: number,
  isLandscape: boolean
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  const pal =
    skin.id === "heritage-gold"
      ? { top: "#5E1115", mid: "#36070A", edge: "#160204", glow: "rgba(245,183,24,0.11)", wave: "rgba(245,183,24,0.22)" }
      : skin.id === "ocean-blue"
        ? { top: "#0E4C63", mid: "#072838", edge: "#03121A", glow: "rgba(86,213,201,0.12)", wave: "rgba(86,213,201,0.25)" }
        : skin.id === "midnight-tech"
          ? { top: "#2B124C", mid: "#15082A", edge: "#090314", glow: "rgba(199,166,245,0.14)", wave: "rgba(199,166,245,0.24)" }
          : { top: "#0E3454", mid: "#06192C", edge: "#020B15", glow: "rgba(240,198,86,0.09)", wave: "rgba(38,186,204,0.22)" };

  const base = ctx.createRadialGradient(w / 2, h * 0.26, 40, w / 2, h * 0.52, w * 0.72);
  base.addColorStop(0, pal.top);
  base.addColorStop(0.55, pal.mid);
  base.addColorStop(1, pal.edge);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  // Soft wide ambient glows behind both hanging passes (no bullseye banding rings!)
  [leftCX, rightCX].forEach((cx) => {
    const halo = ctx.createRadialGradient(cx, cardTop + cardH * 0.45, 20, cx, cardTop + cardH * 0.45, cardH * 0.92);
    halo.addColorStop(0, pal.glow);
    halo.addColorStop(0.6, "rgba(0,0,0,0)");
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);
  });

  // Subtle one-time micro-dither eliminates radial gradient banding in 256-color GIF
  try {
    const dither = ctx.getImageData(0, 0, w, h);
    const px = dither.data;
    let seed = 1337;
    for (let i = 0; i < px.length; i += 4) {
      seed = Math.imul(seed ^ (seed >>> 13), 1597334677);
      const n = (((seed >>> 0) & 3) - 1.5) * 1.1;
      px[i] = Math.max(0, Math.min(255, px[i] + n));
      px[i + 1] = Math.max(0, Math.min(255, px[i + 1] + n));
      px[i + 2] = Math.max(0, Math.min(255, px[i + 2] + n));
    }
    ctx.putImageData(dither, 0, 0);
  } catch {
    // ignore if unavailable
  }

  // Delicate curling wave lines along bottom-left & bottom-right corners
  ctx.save();
  ctx.strokeStyle = pal.wave;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, h - 54);
  ctx.quadraticCurveTo(w * 0.16, h - 92, w * 0.28, h - 32);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(w + 10, h - 54);
  ctx.quadraticCurveTo(w * 0.84, h - 92, w * 0.72, h - 32);
  ctx.stroke();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = "rgba(245,243,238,0.18)";
  ctx.beginPath();
  ctx.moveTo(-10, h - 40);
  ctx.quadraticCurveTo(w * 0.13, h - 72, w * 0.24, h - 26);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(w + 10, h - 40);
  ctx.quadraticCurveTo(w * 0.87, h - 72, w * 0.76, h - 26);
  ctx.stroke();
  ctx.restore();

  // Centered Hackotsava 2027 logo + wordmark right between the two straps!
  const emblemY = isLandscape ? 54 : 50;
  ctx.save();
  if (logoImg) {
    const r = isLandscape ? 23 : 21;
    const lx = w / 2 - (isLandscape ? 114 : 112);
    ctx.save();
    ctx.beginPath();
    ctx.arc(lx, emblemY, r, 0, Math.PI * 2);
    ctx.fillStyle = "#F5F3EE";
    ctx.fill();
    ctx.clip();
    ctx.drawImage(logoImg, lx - r * 1.06, emblemY - r * 1.06, r * 2.12, r * 2.12);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(lx, emblemY, r, 0, Math.PI * 2);
    ctx.strokeStyle = "#F5B718";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = `italic 900 ${isLandscape ? 23 : 22}px "Nunito Sans", system-ui, sans-serif`;
    ctx.fillStyle = "#FFFFFF";
    const part1 = "HACKOTSAVA ";
    ctx.fillText(part1, lx + r + 11, emblemY - 7);
    const w1 = ctx.measureText(part1).width;
    ctx.fillStyle = "#F5B718";
    ctx.fillText("2027", lx + r + 11 + w1, emblemY - 7);

    ctx.font = `700 9px "Nunito Sans", system-ui, sans-serif`;
    ctx.fillStyle = "rgba(245, 243, 238, 0.72)";
    ctx.fillText("IMAGINE  •  CREATE  •  CELEBRATE", lx + r + 12, emblemY + 12);
  } else {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `italic 900 24px "Nunito Sans", system-ui, sans-serif`;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText("HACKOTSAVA 2027", w / 2, emblemY - 6);
    ctx.font = `700 9.5px "Nunito Sans", system-ui, sans-serif`;
    ctx.fillStyle = "rgba(245, 243, 238, 0.75)";
    ctx.fillText("IMAGINE  •  CREATE  •  CELEBRATE", w / 2, emblemY + 12);
  }
  ctx.restore();

  // Sleek footer pill bar matching the Open Terminal / Hackotsava showcase style
  const barW = w - 84;
  const barH = 26;
  const barX = (w - barW) / 2;
  const barY = h - 38;
  ctx.save();
  roundRectPath(ctx, barX, barY, barW, barH, 13);
  ctx.fillStyle = "rgba(245, 243, 238, 0.96)";
  ctx.fill();
  ctx.strokeStyle = "rgba(245, 183, 24, 0.55)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#091E33";
  ctx.font = `800 10.5px "Nunito Sans", system-ui, sans-serif`;
  ctx.fillText(
    "SMVITM, UDUPI    •    NATIONAL LEVEL HACKATHON    •    HACKOTSAVA.SODE-EDU.IN",
    w / 2,
    barY + barH / 2 + 0.5
  );
  ctx.restore();

  return c;
}

/** Draws one hanging lanyard pass (belt + clamp + ring + tilted PVC card + shadow) */
function drawHangingShowcaseCard(
  ctx: CanvasRenderingContext2D,
  cardCanvas: HTMLCanvasElement,
  strapCanvas: HTMLCanvasElement,
  cx: number,
  cardTopBase: number,
  cardW: number,
  cardH: number,
  strapW: number,
  slotCYOffset: number,
  orientation: BadgeOrientation,
  edgeColor: string,
  swingRad: number,
  yawRad: number,
  floatY: number
) {
  const cos = Math.cos(yawRad);
  const cardTopY = cardTopBase + floatY;
  const slotCY = cardTopY + slotCYOffset;

  // Grounded elliptical floor shadow shifting naturally with pendulum swing
  const shadowX = cx + Math.sin(swingRad) * (cardH * 0.9);
  const shadowY = cardTopBase + cardH + 14;
  ctx.save();
  ctx.fillStyle = "rgba(0, 0, 0, 0.44)";
  ctx.beginPath();
  ctx.ellipse(shadowX, shadowY, cardW * 0.42 * Math.max(0.75, Math.abs(cos)), 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Pivot smoothly from top edge (ceiling anchor) so the belt stays attached while swaying!
  ctx.save();
  ctx.translate(cx, 0);
  ctx.rotate(swingRad);

  // Full woven HACKOTSAVA belt extending upward past y=0 so zero gap appears during sway
  ctx.drawImage(strapCanvas, Math.round(-strapW / 2), -16);

  // Back arc of gold split ring behind card
  drawGoldHardware(ctx, "back-ring", 0, cardTopY, slotCY, strapW, cos);

  // Card drawn with subtle 3D perspective tilt (crisp flat draw when yawRad ~ 0;
  // drawPerspectiveBadge already applies directional shading & soft glint strictly on the card!)
  drawPerspectiveBadge(ctx, cardCanvas, 0, cardTopY, cardW, cardH, yawRad, orientation, edgeColor);

  // Front arc of gold split ring + brushed gold clamp over top edge of belt
  drawGoldHardware(ctx, "front-ring-and-clamp", 0, cardTopY, slotCY, strapW, cos);

  ctx.restore();
}

function getShowcaseMetrics(front: HTMLCanvasElement, orientation: BadgeOrientation) {
  const isPortrait = orientation === "portrait";
  const w = 760;
  const h = 482;
  const cardH = isPortrait ? 292 : 216;
  const cardW = Math.round(cardH * (front.width / front.height));
  const leftCX = isPortrait ? 186 : 200;
  const rightCX = isPortrait ? 574 : 560;
  // Slightly taller belt reveal so full "HACKOTSAVA" reads crisply between top edge & clamp
  const cardTop = isPortrait ? 116 : 140;
  const strapW = isPortrait ? 40 : 42;
  const slotCYOffset = Math.round(cardH * (isPortrait ? 0.0578 : 0.08125));
  return { isPortrait, w, h, cardW, cardH, leftCX, rightCX, cardTop, strapW, slotCYOffset };
}

function getCardEdgeColor(skin: BadgeSkin): string {
  if (skin.id === "midnight-tech") return "#1D3B56";
  if (skin.id === "heritage-gold") return "#C89236";
  if (skin.id === "ocean-blue") return "#1C6B82";
  return "#D5CEC0";
}

function cleanRoleShort(profile?: BuilderProfile): string {
  const raw = (profile?.role?.trim() || "Builder").replace(/\s*\(.*?\)\s*/g, "").trim();
  return (raw || "Builder").toUpperCase();
}

/** High-resolution (1520×944) Front + Back dual-lanyard PNG sheet matching LinkedIn showcase */
export async function renderCombinedSheet(
  front: HTMLCanvasElement,
  back: HTMLCanvasElement,
  skin: BadgeSkin,
  orientation: BadgeOrientation,
  profile?: BuilderProfile
): Promise<HTMLCanvasElement> {
  const m = getShowcaseMetrics(front, orientation);
  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = m.w * scale;
  canvas.height = m.h * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const logoImg = await loadImg("/assets/logo.png");
  const bgCanvas = buildShowcaseBgCanvas(
    m.w,
    m.h,
    skin,
    logoImg,
    m.leftCX,
    m.rightCX,
    m.cardTop,
    m.cardH,
    !m.isPortrait
  );
  // 2× supersampled punched cards ensure silky-smooth curves & razor-sharp text/QR during 3D tilt!
  const frontPrepared = preparePunchedCardCanvas(front, m.cardW * 2, m.cardH * 2, orientation);
  const backPrepared = preparePunchedCardCanvas(back, m.cardW * 2, m.cardH * 2, orientation);
  // Extra 16px above y=0 so swaying never reveals a gap, with text centered strictly in visible span
  const strapCanvas = buildVerticalStrapCanvas(skin, m.strapW, m.cardTop - 28 + 16, 18);
  const edgeColor = getCardEdgeColor(skin);

  ctx.save();
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bgCanvas, 0, 0);

  drawHangingShowcaseCard(
    ctx,
    frontPrepared,
    strapCanvas,
    m.leftCX,
    m.cardTop,
    m.cardW,
    m.cardH,
    m.strapW,
    m.slotCYOffset,
    orientation,
    edgeColor,
    -0.015,
    0,
    0
  );
  drawHangingShowcaseCard(
    ctx,
    backPrepared,
    strapCanvas,
    m.rightCX,
    m.cardTop,
    m.cardW,
    m.cardH,
    m.strapW,
    m.slotCYOffset,
    orientation,
    edgeColor,
    0.015,
    0,
    0
  );

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(245, 243, 238, 0.85)";
  ctx.font = `800 9.5px "Nunito Sans", system-ui, sans-serif`;
  ctx.fillText(`FRONT  •  ${cleanRoleShort(profile)}`, m.leftCX, m.cardTop + m.cardH + 21);
  ctx.fillText(
    `BACK  •  ${profile?.builderId || "SCAN TO VERIFY"}`,
    m.rightCX,
    m.cardTop + m.cardH + 21
  );
  ctx.restore();

  return canvas;
}

/**
 * Silky-smooth wide dual-lanyard LinkedIn showcase GIF (760×472):
 * - BOTH Front Side & Back Side hanging side-by-side simultaneously on full woven
 *   cream/crimson/gold HACKOTSAVA belts with brushed gold clamps & split rings!
 * - Centered Hackotsava 2027 logo + wordmark & crisp footer bar
 * - 32 frames @ 50ms (20 fps seamless loop) with gentle out-of-phase pendulum sway & subtle 3D tilt
 * - Reuses ONE global rgb565 palette across all frames for blazing-fast encoding, zero lag & zero flicker!
 */
export async function encodeAnimatedBadgeGif(
  front: HTMLCanvasElement,
  back: HTMLCanvasElement,
  skin: BadgeSkin,
  orientation: BadgeOrientation,
  onProgress?: (pct: number) => void,
  profile?: BuilderProfile
): Promise<Blob> {
  const m = getShowcaseMetrics(front, orientation);
  const frameCanvas = document.createElement("canvas");
  frameCanvas.width = m.w;
  frameCanvas.height = m.h;
  const ctx = frameCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  const logoImg = await loadImg("/assets/logo.png");
  const bgCanvas = buildShowcaseBgCanvas(
    m.w,
    m.h,
    skin,
    logoImg,
    m.leftCX,
    m.rightCX,
    m.cardTop,
    m.cardH,
    !m.isPortrait
  );
  // 2× supersampled punched cards ensure crisp waves, barcodes, text & scannable QR during 3D tilt!
  const frontPrepared = preparePunchedCardCanvas(front, m.cardW * 2, m.cardH * 2, orientation);
  const backPrepared = preparePunchedCardCanvas(back, m.cardW * 2, m.cardH * 2, orientation);
  const strapCanvas = buildVerticalStrapCanvas(skin, m.strapW, m.cardTop - 28 + 16, 18);
  const edgeColor = getCardEdgeColor(skin);
  const frontLabel = `FRONT  •  ${cleanRoleShort(profile)}`;
  const backLabel = `BACK  •  ${profile?.builderId || "SCAN TO VERIFY"}`;

  const totalFrames = 36;
  const delayMs = 45; // buttery ~22 fps seamless loop
  const gif = GIFEncoder();
  let masterPalette: number[][] | null = null;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  for (let i = 0; i < totalFrames; i++) {
    const phase = (i / totalFrames) * Math.PI * 2;
    const swingL = Math.sin(phase) * 0.026;
    const yawL = Math.sin(phase) * 0.11; // ~±6.3° realistic subtle 3D turn
    const floatL = Math.sin(phase * 2) * 1.8;

    const swingR = Math.sin(phase + 2.35) * 0.026;
    const yawR = Math.sin(phase + 2.35) * 0.11;
    const floatR = Math.sin((phase + 2.35) * 2) * 1.8;

    ctx.drawImage(bgCanvas, 0, 0);

    drawHangingShowcaseCard(
      ctx,
      frontPrepared,
      strapCanvas,
      m.leftCX,
      m.cardTop,
      m.cardW,
      m.cardH,
      m.strapW,
      m.slotCYOffset,
      orientation,
      edgeColor,
      swingL,
      yawL,
      floatL
    );
    drawHangingShowcaseCard(
      ctx,
      backPrepared,
      strapCanvas,
      m.rightCX,
      m.cardTop,
      m.cardW,
      m.cardH,
      m.strapW,
      m.slotCYOffset,
      orientation,
      edgeColor,
      swingR,
      yawR,
      floatR
    );

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(245, 243, 238, 0.85)";
    ctx.font = `800 9.5px "Nunito Sans", system-ui, sans-serif`;
    ctx.fillText(frontLabel, m.leftCX, m.cardTop + m.cardH + 21);
    ctx.fillText(backLabel, m.rightCX, m.cardTop + m.cardH + 21);

    const imgData = ctx.getImageData(0, 0, m.w, m.h).data;
    // Compute ONE rich rgb565 master palette once -> 10× faster encoding & zero color flicker!
    if (!masterPalette) {
      masterPalette = quantize(imgData, 256, { format: "rgb565" });
    }
    const index = applyPalette(imgData, masterPalette, "rgb565");
    gif.writeFrame(index, m.w, m.h, {
      palette: masterPalette,
      delay: delayMs,
      ...(i === 0 ? { repeat: 0 } : {}),
    });

    onProgress?.(Math.round(((i + 1) / totalFrames) * 100));
    if (i % 2 === 1) {
      await new Promise((r) => window.setTimeout(r, 0));
    }
  }

  gif.finish();
  return new Blob([new Uint8Array(gif.bytes())], { type: "image/gif" });
}

/** Creates a vertical woven lanyard strap canvas matching the live 3D <Lanyard /> */
function buildVerticalStrapCanvas(
  skin: BadgeSkin,
  width: number,
  height: number,
  topHiddenPad = 0
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  const isMidnight = skin.id === "midnight-tech";
  const strapBg = isMidnight ? "#0B192C" : "#F4ECDC";
  const borderCol = isMidnight ? "#0F4C5C" : "#8E1616";
  const motifCol = "#F0C656";
  const textCol = isMidnight ? "#F4ECDC" : "#0B1F33";

  // Woven cream/navy strap base
  ctx.fillStyle = strapBg;
  ctx.fillRect(0, 0, width, height);

  // Subtle fabric weave texture + realistic cylindrical side shading
  ctx.fillStyle = isMidnight ? "rgba(255,255,255,0.04)" : "rgba(70,40,20,0.045)";
  for (let y = 0; y < height; y += 3) {
    ctx.fillRect(0, y, width, 1);
  }
  const edgeShade = ctx.createLinearGradient(0, 0, width, 0);
  edgeShade.addColorStop(0, "rgba(0,0,0,0.22)");
  edgeShade.addColorStop(0.14, "rgba(0,0,0,0)");
  edgeShade.addColorStop(0.86, "rgba(0,0,0,0)");
  edgeShade.addColorStop(1, "rgba(0,0,0,0.22)");
  ctx.fillStyle = edgeShade;
  ctx.fillRect(0, 0, width, height);

  // Ornate crimson & gold diamond ribbon along the LEFT edge (matches reference!)
  const bandX = Math.max(2, Math.round(width * 0.06));
  const bandW = Math.max(11, Math.round(width * 0.28));
  ctx.fillStyle = borderCol;
  ctx.fillRect(bandX, 0, bandW, height);
  ctx.fillStyle = motifCol;
  ctx.fillRect(bandX - 1.5, 0, 1.5, height);
  ctx.fillRect(bandX + bandW, 0, 1.5, height);

  const midX = bandX + bandW / 2;
  const r = Math.min(bandW * 0.34, 5);
  const step = Math.max(13, Math.round(bandW * 1.15));
  for (let y = 8; y < height + 8; y += step) {
    ctx.beginPath();
    ctx.moveTo(midX, y - r);
    ctx.lineTo(midX + r, y);
    ctx.lineTo(midX, y + r);
    ctx.lineTo(midX - r, y);
    ctx.closePath();
    ctx.strokeStyle = motifCol;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = motifCol;
    ctx.beginPath();
    ctx.arc(midX, y, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bold slanted dark-navy HACKOTSAVA centered strictly inside the VISIBLE strap span
  const textLaneX = bandX + bandW + (width - (bandX + bandW)) / 2;
  const visTop = topHiddenPad + 4;
  const visBot = height - 10;
  const visCenterY = visTop + Math.max(20, visBot - visTop) * 0.5;
  const maxTextLen = Math.max(40, visBot - visTop - 8);
  ctx.save();
  ctx.translate(textLaneX, visCenterY);
  ctx.rotate(-Math.PI / 2);
  let fontPx = Math.min(13, Math.max(7.5, Math.round(width * 0.23)));
  while (fontPx > 7) {
    ctx.font = `italic 900 ${fontPx}px "Nunito Sans", system-ui, sans-serif`;
    if (ctx.measureText("HACKOTSAVA").width <= maxTextLen) break;
    fontPx -= 0.4;
  }
  ctx.fillStyle = textCol;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("HACKOTSAVA", 0, 0);
  ctx.restore();

  return c;
}

/** Pre-renders a rounded PVC card face with a punched lanyard slot matching <Lanyard /> */
function preparePunchedCardCanvas(
  source: HTMLCanvasElement,
  cardW: number,
  cardH: number,
  orientation: BadgeOrientation
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = cardW;
  c.height = cardH;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  const isPortrait = orientation === "portrait";
  const radius = Math.round(Math.min(cardW, cardH) * 0.068);
  const slotW = Math.round(cardW * (isPortrait ? 0.2125 : 0.1511));
  const slotH = Math.round(cardH * (isPortrait ? 0.0311 : 0.04375));
  const slotCY = Math.round(cardH * (isPortrait ? 0.0578 : 0.08125));

  ctx.save();
  roundRectPath(ctx, 0, 0, cardW, cardH, radius);
  ctx.clip();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, cardW, cardH);
  ctx.restore();

  // Punch real pill-shaped lanyard slot hole through the top of the PVC card
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  roundRectPath(ctx, (cardW - slotW) / 2, slotCY - slotH / 2, slotW, slotH, slotH / 2);
  ctx.fill();
  ctx.restore();

  // Delicate physical inner bevel around the punched slot hole
  ctx.save();
  roundRectPath(ctx, (cardW - slotW) / 2, slotCY - slotH / 2, slotW, slotH, slotH / 2);
  ctx.strokeStyle = "rgba(0, 0, 0, 0.24)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  return c;
}

/** Draws a shaded brushed-gold metallic clamp & rear/front split-ring arcs */
function drawGoldHardware(
  ctx: CanvasRenderingContext2D,
  part: "back-ring" | "front-ring-and-clamp",
  centerX: number,
  cardTopY: number,
  slotCY: number,
  strapW: number,
  turnCos: number
) {
  const ringRX = Math.max(4, 10 * Math.max(0.38, Math.abs(turnCos)));
  const ringTopY = cardTopY - 12;
  const ringBotY = slotCY + 2;
  const ringCY = (ringTopY + ringBotY) / 2;
  const ringRY = (ringBotY - ringTopY) / 2;

  if (part === "back-ring") {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(centerX, ringCY, ringRX, ringRY, 0, Math.PI * 0.55, Math.PI * 1.48);
    ctx.strokeStyle = "#9C6E21";
    ctx.lineWidth = 4.2;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Front glossy arc curving over top rim of the card into the punched slot
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(centerX, ringCY, ringRX, ringRY, 0, -Math.PI * 0.52, Math.PI * 0.52);
  ctx.strokeStyle = "#C79234";
  ctx.lineWidth = 4.4;
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(centerX, ringCY, ringRX, ringRY, 0, -Math.PI * 0.38, Math.PI * 0.28);
  ctx.strokeStyle = "#FFF2C2";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();

  // Small metal eyelet ring hanging from the bottom of the clamp
  ctx.save();
  ctx.beginPath();
  ctx.arc(centerX, ringTopY + 1, 5.2, 0, Math.PI * 2);
  ctx.strokeStyle = "#D4A143";
  ctx.lineWidth = 2.8;
  ctx.stroke();
  ctx.restore();

  // Brushed gold rectangular clamp holding the woven lanyard strap
  const clampW = Math.round(strapW * 1.14);
  const clampH = 21;
  const clampX = centerX - clampW / 2;
  const clampY = ringTopY - clampH - 1;

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  roundRectPath(ctx, clampX, clampY, clampW, clampH, 4);
  const goldGrad = ctx.createLinearGradient(clampX, clampY, clampX + clampW, clampY);
  goldGrad.addColorStop(0, "#6E4A14");
  goldGrad.addColorStop(0.22, "#D6A445");
  goldGrad.addColorStop(0.45, "#FFF0BE");
  goldGrad.addColorStop(0.68, "#C68F30");
  goldGrad.addColorStop(1, "#5C3C0E");
  ctx.fillStyle = goldGrad;
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRectPath(ctx, clampX, clampY, clampW, clampH, 4);
  ctx.strokeStyle = "rgba(255, 244, 200, 0.5)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 250, 224, 0.45)";
  ctx.fillRect(clampX + 5, clampY + 2, clampW - 10, 1.5);
  ctx.fillStyle = "rgba(60, 32, 4, 0.35)";
  ctx.fillRect(clampX + 4, clampY + clampH - 2.5, clampW - 8, 1.5);
  ctx.restore();
}

/**
 * Draws the punched card with true 3D perspective foreshortening + solid edge thickness.
 * Uses a single crisp drawImage when facing straight ahead (zero blur & zero sheen wash!).
 */
function drawPerspectiveBadge(
  ctx: CanvasRenderingContext2D,
  cardCanvas: HTMLCanvasElement,
  centerX: number,
  topY: number,
  cardW: number,
  cardH: number,
  theta: number,
  orientation: BadgeOrientation,
  edgeColor: string
) {
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  const absCos = Math.abs(cos);
  const radius = Math.round(Math.min(cardW, cardH) * 0.068);

  // Flat razor-sharp draw for Front (theta ~ 0) & Back (theta ~ PI) holds
  if (absCos > 0.996) {
    const x = Math.round(centerX - cardW / 2);
    const y = Math.round(topY);
    ctx.drawImage(cardCanvas, x, y, cardW, cardH);

    // Subtle crisp hairline so white PVC separates softly from the spotlight
    ctx.save();
    roundRectPath(ctx, x, y, cardW, cardH, radius);
    ctx.strokeStyle = "rgba(255, 248, 228, 0.25)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Real 3D perspective projection via fine vertical slices (64 slices = silky smooth curves!)
  const focal = 980;
  const halfW = cardW / 2;
  const isBack = cos < 0;
  const worldCos = isBack ? -cos : cos;
  const worldSin = isBack ? -sin : sin;

  // Seamless laminated PVC backing thickness (never detached & never sticks past rounded corners!)
  const edgeDir = worldSin >= 0 ? -1 : 1;
  const depthShift = edgeDir * Math.min(3, 5.5 * Math.abs(worldSin));
  const zLeft = -halfW * worldSin;
  const zRight = halfW * worldSin;
  const pLeft = focal / (focal - zLeft);
  const pRight = focal / (focal - zRight);
  const xLeft = centerX - halfW * worldCos * pLeft;
  const xRight = centerX + halfW * worldCos * pRight;
  const minX = Math.min(xLeft, xRight);
  const maxX = Math.max(xLeft, xRight);
  const pFar = Math.min(pLeft, pRight);
  const backH = cardH * pFar;
  const backTop = topY + (cardH - backH) / 2;

  ctx.save();
  roundRectPath(
    ctx,
    minX + depthShift,
    backTop,
    Math.max(2, maxX - minX),
    backH,
    Math.max(2, radius * pFar)
  );
  ctx.fillStyle = edgeColor;
  ctx.fill();
  ctx.restore();

  // Render 64 fine sliced card columns from the 2× supersampled punched face canvas
  const slices = 64;
  const srcStep = cardCanvas.width / slices;

  for (let i = 0; i < slices; i++) {
    const u0 = -0.5 + i / slices;
    const u1 = -0.5 + (i + 1) / slices;
    const uMid = (u0 + u1) / 2;

    const x0 = u0 * cardW * worldCos;
    const z0 = u0 * cardW * worldSin;
    const x1 = u1 * cardW * worldCos;
    const z1 = u1 * cardW * worldSin;
    const zMid = uMid * cardW * worldSin;

    const p0 = focal / (focal - z0);
    const p1 = focal / (focal - z1);
    const pMid = focal / (focal - zMid);

    const sx0 = centerX + x0 * p0;
    const sx1 = centerX + x1 * p1;
    const destX = Math.min(sx0, sx1);
    const destW = Math.max(0.8, Math.abs(sx1 - sx0) + 0.55);
    const destH = cardH * pMid;
    const destY = topY + (cardH - destH) / 2;

    ctx.drawImage(
      cardCanvas,
      i * srcStep,
      0,
      srcStep + 0.35,
      cardCanvas.height,
      destX,
      destY,
      destW,
      destH
    );

    // Gentle directional studio lighting on the receding edge
    const shadeAlpha = Math.max(0, Math.min(0.14, (-zMid / (halfW + 1)) * 0.16 * Math.abs(sin)));
    if (shadeAlpha > 0.008) {
      ctx.fillStyle = `rgba(8, 12, 20, ${shadeAlpha.toFixed(3)})`;
      ctx.fillRect(destX, destY, destW, destH);
    }

    // Whisper-soft traveling specular gloss strictly while tilting
    const glintDist = Math.abs(uMid - Math.sin(theta * 2) * 0.38);
    if (glintDist < 0.16) {
      const sheenAlpha = (1 - glintDist / 0.16) * 0.1 * Math.pow(Math.abs(sin), 0.7);
      if (sheenAlpha > 0.008) {
        ctx.fillStyle = `rgba(255, 250, 232, ${sheenAlpha.toFixed(3)})`;
        ctx.fillRect(destX, destY, destW, destH);
      }
    }
  }

  // Keep orientation arg explicitly used for type-safety without dead warnings
  void orientation;
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function triggerCanvasDownload(canvas: HTMLCanvasElement, filename: string) {
  canvas.toBlob((blob) => {
    if (blob) triggerBlobDownload(blob, filename);
  }, "image/png");
}
