/**
 * Builds the exported map image: the map (or both maps) plus a caption strip
 * that always carries dataset names, survey dates, sources and limitations.
 */

export interface ExportCaption {
  title: string;
  /** One label per map canvas, drawn above it. */
  mapLabels: string[];
  lines: string[];
}

const FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = trial;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function composeExport(maps: HTMLCanvasElement[], caption: ExportCaption): HTMLCanvasElement {
  const gap = maps.length > 1 ? 8 : 0;
  const mapHeight = Math.max(...maps.map((m) => m.height));
  const width = maps.reduce((sum, m) => sum + m.width, 0) + gap * (maps.length - 1);
  const scale = Math.max(1, Math.min(2, width / 1200));
  const pad = Math.round(16 * scale);
  const titleSize = Math.round(18 * scale);
  const labelSize = Math.round(14 * scale);
  const textSize = Math.round(12 * scale);
  const lineHeight = Math.round(textSize * 1.45);
  const headerHeight = titleSize + labelSize + pad * 2;

  const measure = document.createElement('canvas').getContext('2d')!;
  measure.font = `${textSize}px ${FONT}`;
  const wrapped = caption.lines.flatMap((line) => wrap(measure, line, width - pad * 2));
  const footerHeight = wrapped.length * lineHeight + pad * 2;

  const out = document.createElement('canvas');
  out.width = width;
  out.height = headerHeight + mapHeight + footerHeight;
  const ctx = out.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, out.width, out.height);

  ctx.fillStyle = '#111111';
  ctx.textBaseline = 'top';
  ctx.font = `600 ${titleSize}px ${FONT}`;
  ctx.fillText(caption.title, pad, pad);

  let x = 0;
  maps.forEach((map, index) => {
    ctx.font = `600 ${labelSize}px ${FONT}`;
    ctx.fillStyle = '#111111';
    ctx.fillText(caption.mapLabels[index] ?? '', x + pad, pad + titleSize + Math.round(pad / 2), map.width - pad * 2);
    ctx.drawImage(map, x, headerHeight);
    x += map.width + gap;
  });

  ctx.font = `${textSize}px ${FONT}`;
  ctx.fillStyle = '#111111';
  wrapped.forEach((line, index) => {
    ctx.fillText(line, pad, headerHeight + mapHeight + pad + index * lineHeight);
  });
  return out;
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename: string): Promise<void> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('The browser could not create the image.'));
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
      resolve();
    }, 'image/png');
  });
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for browsers or contexts without clipboard permission.
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}
