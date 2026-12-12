import { getImageProps } from "next/image";
import type { MessageTypeConfig } from "@/lib/messageTypes";
import { stickerTile } from "@/lib/stickers";

type Context = CanvasRenderingContext2D;
type Photo = HTMLImageElement | null;
type Fonts = { display: string; body: string };

export type CardProfile = { displayName: string; username: string; photoURL?: string };
type Card = { format: MessageTypeConfig } & (
  | { kind: "profile"; profile: CardProfile; link: string }
  | { kind: "message"; username: string; content: string }
);

const width = 1080;
const centre = width / 2;
const ink = "#191230";
const ice = "#96ffff";

// Use the same first-party image optimizer as the page. This avoids both
// multi-megabyte originals and cross-origin pixels that block canvas export.
function image(src?: string): Promise<Photo> {
  if (!src) return Promise.resolve(null);
  return new Promise<Photo>(resolve => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    const timer = setTimeout(() => resolve(null), 2100);
    img.onload = () => { clearTimeout(timer); resolve(img); };
    img.onerror = () => { clearTimeout(timer); resolve(null); };
    img.src = src === "/art/reactions.webp" ? src :
      getImageProps({ src, width: 120, height: 120, alt: "" }).props.src;
  }).catch(() => null);
}

async function getFonts(): Promise<Fonts> {
  const style = getComputedStyle(document.documentElement);
  const face = (name: string) => (style.getPropertyValue("--ink-font-" + name).trim() || "system-ui") + ", sans-serif";
  const fonts = { display: face("display"), body: face("body") };
  await Promise.allSettled([fonts.display, fonts.body].map(font => document.fonts.load("700 48px " + font)));
  return fonts;
}

function font(ctx: Context, family: string, size: number, tracking = -.035) {
  ctx.font = `700 ${size}px ${family}`;
  ctx.letterSpacing = `${size * tracking}px`;
}

// Keep URLs and handles intact. If a very long name still won't fit at
// the minimum size, Canvas can tighten that single line to the box width.
function line(ctx: Context, text: string, family: string, size: number, x: number, y: number, maxWidth: number) {
  font(ctx, family, size);
  const measured = ctx.measureText(text).width;
  if (measured > maxWidth) font(ctx, family, Math.max(27, size * maxWidth / measured));
  ctx.fillText(text, x, y, maxWidth);
}

function graphemes(text: string) {
  if (typeof Intl.Segmenter !== "function") return Array.from(text);
  const parts = new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text);
  return Array.from(parts, part => part.segment);
}

function wrap(ctx: Context, text: string, limit: number) {
  const fits = (str: string) => ctx.measureText(str).width <= limit;
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let current = "";
    for (const word of paragraph.trim().split(/\s+/)) {
      const next = current ? current + " " + word : word;
      if (fits(next)) {
        current = next;
        continue;
      }
      if (current) lines.push(current);
      current = word;
      if (!fits(word)) {
        current = "";
        for (const glyph of graphemes(word)) {
          if (current && !fits(current + glyph)) {
            lines.push(current);
            current = "";
          }
          current += glyph;
        }
      }
    }
    lines.push(current);
  }
  return lines;
}

function paragraph(ctx: Context, text: string, family: string, box: {
  y: number; height: number; maxSize: number; x?: number; width?: number; message?: boolean;
}) {
  const { y, height, maxSize, x = 146, width: boxWidth = 788 } = box;
  const layout = (size: number, value: string) => {
    font(ctx, family, size, size > 46 ? -.042 : -.018);
    const lines = wrap(ctx, value, boxWidth);
    const leading = size * (size > 46 ? 1.12 : 1.22);
    return { lines, leading, fits: lines.length * leading <= height };
  };
  let content = text.trim().replace(/\n{3,}/g, "\n\n");
  // Keep deliberate line breaks unless they'd push actual text off the card.
  if (!layout(30, content).fits) content = content.replace(/\s+/g, " ");
  let low = 14, high = maxSize;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (layout(mid, content).fits) low = mid;
    else high = mid - 1;
  }
  const result = layout(low, content);
  let lines = result.lines;
  // Tighten short headings when a final word or emoji would be stranded.
  if (lines.length > 1 && lines.length <= 4 && !content.includes("\n")) {
    const widest = Math.max(...content.split(/\s+/).map(word => ctx.measureText(word).width));
    for (let target = boxWidth * .95; target >= Math.max(widest, boxWidth * .68); target -= boxWidth * .05) {
      const candidate = wrap(ctx, content, target);
      if (candidate.length > lines.length) break;
      lines = candidate;
    }
  }
  const first = y - (lines.length - 1) * result.leading / 2;
  const centered = box.message && lines.length === 1;
  if (centered) ctx.textAlign = "center";
  lines.forEach((value, i) => ctx.fillText(value, centered ? centre : x, first + i * result.leading, boxWidth));
  ctx.textAlign = "left";
}

function star(ctx: Context, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(.18);
  ctx.beginPath();
  ctx.moveTo(0, -size);
  for (let i = 0; i < 4; i++) {
    ctx.quadraticCurveTo(0, 0, size, 0);
    ctx.rotate(Math.PI / 2);
  }
  ctx.fillStyle = "#ffffffdb";
  ctx.fill();
  ctx.restore();
}

function backdrop(ctx: Context, height: number) {
  const base = ctx.createLinearGradient(0, 0, width, height);
  base.addColorStop(0, "#370b82");
  base.addColorStop(.5, "#4720b9");
  base.addColorStop(1, "#144ec9");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);
  const glow = (x: number, y: number, radius: number, color: string) => {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, color + "00");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  };
  glow(0, height * .45, 700, "#aa33ff");
  glow(width, height * .8, 740, "#0cbedd");
  glow(centre, height * 1.13, 560, "#2a1b9d");
  star(ctx, 158, 158, 24);
  star(ctx, 192, 126, 10);
  star(ctx, 1000, height - 197, 19);
  star(ctx, 64, height - 366, 15);
}

function branding(ctx: Context, fonts: Fonts, logo: Photo, height: number) {
  ctx.fillStyle = "white";
  font(ctx, fonts.display, 59, -.06);
  const brandWidth = ctx.measureText("Inkognito").width;
  const left = centre - (brandWidth + (logo ? 106 : 0)) / 2;
  if (logo) ctx.drawImage(logo, left, 65, 92, 92);
  ctx.fillText("Inkognito", left + (logo ? 106 : 0), 115);

  font(ctx, fonts.body, 52, -.048);
  const first = "Say it. ";
  const last = "Anonymously.";
  const y = height - 107;
  const x = centre - ctx.measureText(first + last).width / 2;
  ctx.fillText(first, x, y);
  ctx.fillStyle = ice;
  ctx.fillText(last, x + ctx.measureText(first).width, y);
  ctx.save();
  ctx.translate(width - x + 8, y - 27);
  ctx.fillStyle = ice;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(18, 0, i === 1 ? 17 : 12, 3, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.rotate(-.52);
  }
  ctx.restore();
}

function bubble(ctx: Context, format: MessageTypeConfig, seam: number, bottom: number) {
  const x = 84, top = 226, w = width - 2 * x;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, top, w, bottom - top, 64);
  ctx.moveTo(256, bottom - 10);
  ctx.quadraticCurveTo(230, bottom + 36, 157, bottom + 51);
  ctx.quadraticCurveTo(181, bottom + 24, 178, bottom - 10);
  ctx.closePath();
  ctx.shadowColor = "#10033555";
  ctx.shadowBlur = 65;
  ctx.shadowOffsetY = 30;
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.clip();
  const header = ctx.createLinearGradient(x, top, x + w, seam);
  header.addColorStop(0, "#531ea7");
  header.addColorStop(.51, "#5230c2");
  header.addColorStop(1, "#1859b5");
  ctx.fillStyle = header;
  ctx.fillRect(x, top, w, seam - top);
  const tint = ctx.createRadialGradient(x, top, 0, x, top, 710);
  tint.addColorStop(0, format.badgeBorder);
  tint.addColorStop(1, "transparent");
  ctx.fillStyle = tint;
  ctx.fillRect(x, top, w, seam - top);
  ctx.strokeStyle = "#ffffff47";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();
}

function sticker(ctx: Context, sprite: Photo, format: MessageTypeConfig) {
  ctx.save();
  ctx.translate(887, 245);
  ctx.rotate(.18);
  ctx.shadowColor = "#17074555";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 17;
  if (sprite) {
    const { column, row } = stickerTile(format.key);
    const size = sprite.naturalWidth / 4;
    ctx.drawImage(sprite, column * size, row * size, size, size, -113, -113, 226, 226);
  } else {
    ctx.font = "155px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(format.emoji, 0, 0);
  }
  ctx.restore();
  star(ctx, 762, 158, 18);
  star(ctx, 1001, 123, 26);
}

function avatar(ctx: Context, photo: Photo, name: string, fonts: Fonts) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(220, 351, 76, 0, Math.PI * 2);
  ctx.fillStyle = "#2b1968";
  ctx.fill();
  ctx.strokeStyle = "white";
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.clip();
  if (photo) {
    const w = photo.naturalWidth, h = photo.naturalHeight;
    const size = Math.min(w, h);
    ctx.drawImage(photo, (w - size) / 2, (h - size) / 2, size, size, 144, 275, 152, 152);
  } else {
    ctx.fillStyle = ice;
    font(ctx, fonts.display, 75);
    ctx.textAlign = "center";
    ctx.fillText(graphemes(name)[0]?.toUpperCase() || "?", 220, 354, 121);
  }
  ctx.restore();
}

function profileLink(ctx: Context, link: string, fonts: Fonts) {
  const url = link.replace(/^https?:\/\//i, "");
  font(ctx, fonts.body, 42);
  const left = centre - (76 + Math.min(700, ctx.measureText(url).width)) / 2;
  ctx.save();
  ctx.translate(left + 24, 780);
  ctx.rotate(-Math.PI / 4);
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#7034db";
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-6, -13);
  ctx.arc(-15, 0, 13, -Math.PI / 2, Math.PI / 2, true);
  ctx.lineTo(-6, 13);
  ctx.moveTo(6, -13);
  ctx.arc(15, 0, 13, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(6, 13);
  ctx.moveTo(-13, 0);
  ctx.lineTo(13, 0);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = ink;
  line(ctx, url, fonts.body, 42, left + 76, 780, 700);
}

export async function renderCard(card: Card): Promise<Blob> {
  const profile = card.kind === "profile" ? card.profile : null;
  const [fonts, logo, sprite, photo] = await Promise.all([
    getFonts(), image("/logo.png"), image("/art/reactions.webp"), image(profile?.photoURL),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  const height = canvas.height = profile ? 1080 : 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Card rendering unavailable");
  ctx.textBaseline = "middle";
  ctx.imageSmoothingQuality = "high";
  backdrop(ctx, height);
  branding(ctx, fonts, logo, height);

  if (card.kind === "profile") {
    const { displayName, username } = card.profile;
    bubble(ctx, card.format, 689, 868);
    avatar(ctx, photo, displayName || username, fonts);
    ctx.fillStyle = "white";
    const name = displayName?.trim() || username;
    font(ctx, fonts.display, 38);
    if (ctx.measureText(name).width > 425) {
      paragraph(ctx, name, fonts.display, { x: 330, y: 317, width: 425, height: 92, maxSize: 38 });
    } else {
      line(ctx, name, fonts.display, 54, 330, 319, 425);
    }
    ctx.fillStyle = "#ece6ff";
    line(ctx, "@" + username, fonts.body, 36, 330, 390, 523);
    ctx.fillStyle = "white";
    paragraph(ctx, card.format.prompt, fonts.display, { y: 555, height: 205, maxSize: 83 });
    profileLink(ctx, card.link, fonts);
  } else {
    bubble(ctx, card.format, 495, 1110);
    ctx.fillStyle = "white";
    line(ctx, card.format.title, fonts.display, 64, 148, 341, 625);
    ctx.fillStyle = "#ece6ff";
    line(ctx, "To @" + card.username, fonts.body, 40, 148, 419, 740);
    ctx.fillStyle = ink;
    const length = graphemes(card.content.trim()).length;
    paragraph(ctx, card.content, fonts.display, {
      y: 802, height: 528, maxSize: length <= 4 ? 184 : length <= 16 ? 116 : 91, message: true,
    });
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffffed";
    const site = process.env.NEXT_PUBLIC_APP_URL || "inkog.vercel.app";
    line(ctx, site.replace(/^https?:\/\//i, "").replace(/\/$/, ""), fonts.body, 31, centre, 1167, 660);
    ctx.textAlign = "left";
  }
  sticker(ctx, sprite, card.format);
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Couldn’t encode the card")), "image/png");
  });
}

// Save the exact PNG prepared for the share sheet, even on desktop.
export function downloadCard(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function shareCard(blob: Blob, filename: string, title: string, text: string) {
  if (typeof navigator.share === "function" && typeof navigator.canShare === "function") {
    const file = new File([blob], filename, { type: "image/png" });
    const data = { files: [file], title, text };
    if (navigator.canShare(data)) {
      await navigator.share(data);
      return;
    }
  }
  downloadCard(blob, filename);
}
