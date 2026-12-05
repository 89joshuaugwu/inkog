interface Postcard {
  category: string;
  text: string;
  address: string;
  footer: string;
  photo?: HTMLImageElement | null;
  tall?: boolean;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  for (const paragraph of text.split(/\r?\n/)) {
    let line = "";
    for (const word of paragraph.split(/\s+/)) {
      if (line && ctx.measureText(line + " " + word).width > width) {
        lines.push(line);
        line = "";
      }
      for (const char of (line ? " " : "") + word) {
        if (line && ctx.measureText(line + char).width > width) {
          lines.push(line);
          line = "";
        }
        line += char;
      }
    }
    lines.push(line);
  }
  return lines;
}

export async function drawPostcard({
  category,
  text,
  address,
  footer,
  photo,
  tall,
}: Postcard): Promise<Blob> {
  await Promise.all([
    document.fonts.load('40px "DM Sans"'),
    document.fonts.load('italic 70px "Instrument Serif"'),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = tall ? 1350 : 1080;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not create a share card.");
  const height = canvas.height;
  ctx.fillStyle = "#293fa3";
  ctx.fillRect(0, 0, 1080, height);
  ctx.strokeStyle = "#ffffff12";
  for (let x = 0; x < 1080; x += 38) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += 38) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1080, y);
    ctx.stroke();
  }
  ctx.fillStyle = "#fff9e9";
  ctx.font = '600 28px "DM Sans", sans-serif';
  ctx.fillText("Inkognito", 72, 80);
  ctx.fillRect(64, 150, 952, height - 294);
  const left = 124,
    width = 832;
  ctx.fillStyle = "#293fa3";
  ctx.font = "23px monospace";
  ctx.fillText(category.toUpperCase(), left, 245, width - 140);
  if (photo) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(911, 252, 46, 0, Math.PI * 2);
    ctx.clip();
    const side = Math.min(photo.naturalWidth, photo.naturalHeight);
    ctx.drawImage(
      photo,
      (photo.naturalWidth - side) / 2,
      (photo.naturalHeight - side) / 2,
      side,
      side,
      865,
      206,
      92,
      92,
    );
    ctx.restore();
  } else {
    ctx.fillStyle = "#a3312a";
    ctx.fillRect(880, 196, 76, 87);
    ctx.fillStyle = "#fff9e9";
    ctx.font = "54px Georgia";
    ctx.fillText("✦", 895, 259);
  }
  let size = 96;
  let lines: string[];
  const room = height - 595;
  do {
    ctx.font = `italic ${size}px "Instrument Serif", Georgia, serif`;
    lines = wrapLines(ctx, text, width);
    if (lines.length * size * 1.1 <= room || size <= 28) break;
    size -= 2;
  } while (true);
  const maxLines = Math.max(1, Math.floor(room / (size * 1.1)));
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[maxLines - 1] = lines[maxLines - 1].replace(/.$/u, "") + "…";
  }
  ctx.fillStyle = "#1d2340";
  const top = 325 + (room - lines.length * size * 1.1) / 2;
  lines.forEach((line, i) =>
    ctx.fillText(line, left, top + size + i * size * 1.1, width),
  );
  ctx.fillStyle = "#c9c8bc";
  ctx.fillRect(left, height - 280, width, 2);
  ctx.fillStyle = "#1d2340";
  ctx.font = '32px "DM Sans", sans-serif';
  ctx.fillText(address, left, height - 213, width);
  ctx.fillStyle = "#fff9e9";
  ctx.font = "25px monospace";
  ctx.fillText(footer, 72, height - 62, 936);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Image export failed")),
      "image/png",
    ),
  );
}

export function downloadPostcard(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
