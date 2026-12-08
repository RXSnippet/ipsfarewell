import type {FarewellNote, WaxColor} from '../types';

const WAX_PALETTES: Record<WaxColor, [string, string, string]> = {
  gold: ['#E2BB82', '#B8864B', '#7D5128'],
  bronze: ['#CA9366', '#965D36', '#5C351B'],
  rose: ['#D7A190', '#A16354', '#6A3A30'],
};

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }
    const words = para.split(/\s+/);
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

export async function downloadKeepsakeImage(note: FarewellNote): Promise<void> {
  if (typeof document === 'undefined') return;
  if ('fonts' in document) {
    await document.fonts.ready;
  }

  const width = 1080;
  const height = 1440;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 1. Warm Parchment Canvas Background
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#FFFDF9');
  bgGrad.addColorStop(0.55, '#FFFBF2');
  bgGrad.addColorStop(1, '#F6E9D7');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient warm glow
  const glow = ctx.createRadialGradient(880, 200, 30, 880, 200, 480);
  glow.addColorStop(0, 'rgba(184, 134, 75, 0.14)');
  glow.addColorStop(1, 'rgba(184, 134, 75, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // 2. Delicate Outer Stationery Double Border
  ctx.strokeStyle = 'rgba(184, 134, 75, 0.42)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, width - 96, height - 96);
  ctx.strokeStyle = 'rgba(223, 193, 169, 0.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(62, 62, width - 124, height - 124);

  // 3. Header Brand & Letter Type
  const typeLabel =
    note.type === 'farewell'
      ? 'Class 11 · Farewell Note'
      : 'Class 10 · Thank You Note';
  const dateStr = new Date(note.createdAt).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  ctx.fillStyle = '#B8864B';
  ctx.font = '500 24px Poppins, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FAREWELL LETTERS', 110, 136);

  ctx.fillStyle = '#695C52';
  ctx.font = '400 24px Poppins, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(typeLabel, width - 110, 136);

  // Hairline divider
  ctx.strokeStyle = 'rgba(223, 193, 169, 0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(110, 166);
  ctx.lineTo(width - 110, 166);
  ctx.stroke();

  // Date
  ctx.fillStyle = '#7A6859';
  ctx.font = 'italic 500 30px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(dateStr, 110, 224);

  // 4. Lined Paper Ruling + Wrapped Handwritten Letter Body
  const lineStartY = 296;
  const lineHeight = 58;
  const maxBodyLines = 14;
  ctx.strokeStyle = 'rgba(223, 193, 169, 0.42)';
  ctx.lineWidth = 1;
  for (let i = 0; i < maxBodyLines; i++) {
    const y = lineStartY + i * lineHeight + 12;
    ctx.beginPath();
    ctx.moveTo(110, y);
    ctx.lineTo(width - 110, y);
    ctx.stroke();
  }

  ctx.fillStyle = '#5A3A1E';
  ctx.font = '400 44px Caveat, cursive';
  ctx.textAlign = 'left';
  const lines = wrapTextLines(ctx, note.text, width - 220);
  const visibleLines = lines.slice(0, maxBodyLines);
  visibleLines.forEach((line, idx) => {
    ctx.fillText(line, 110, lineStartY + idx * lineHeight);
  });

  // 5. Wax Seal Emblem (Bottom Left)
  const sealX = 166;
  const sealY = height - 210;
  const sealR = 54;
  const [c0, c1, c2] = WAX_PALETTES[note.waxColor] || WAX_PALETTES.gold;
  const sealGrad = ctx.createRadialGradient(
    sealX - 18,
    sealY - 18,
    6,
    sealX,
    sealY,
    sealR,
  );
  sealGrad.addColorStop(0, c0);
  sealGrad.addColorStop(0.55, c1);
  sealGrad.addColorStop(1, c2);

  ctx.save();
  ctx.shadowColor = 'rgba(90, 58, 30, 0.28)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = sealGrad;
  ctx.beginPath();
  ctx.arc(sealX, sealY, sealR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Inner embossed ring on wax seal
  ctx.strokeStyle = 'rgba(255, 251, 242, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sealX, sealY, sealR - 10, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle star emblem inside seal
  ctx.fillStyle = '#FFFBF2';
  ctx.font = '600 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦', sealX, sealY + 12);

  // Stamp count caption beside seal
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8B5E34';
  ctx.font = '500 24px Poppins, sans-serif';
  ctx.fillText(
    `${note.stampCount} ${note.stampCount === 1 ? 'Stamp' : 'Stamps'}`,
    sealX + 76,
    sealY + 8,
  );

  // 6. Signature Block (Bottom Right)
  ctx.textAlign = 'right';
  ctx.fillStyle = '#7A6859';
  ctx.font = 'italic 500 30px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('With warmth,', width - 110, height - 244);

  ctx.fillStyle = '#8B5E34';
  ctx.font = '600 62px Caveat, cursive';
  ctx.fillText(note.authorName, width - 110, height - 182);

  if (note.authorTag) {
    ctx.fillStyle = '#695C52';
    ctx.font = '400 24px Poppins, sans-serif';
    ctx.fillText(note.authorTag, width - 110, height - 142);
  }

  // Footer keepsake whisper
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(139, 94, 52, 0.58)';
  ctx.font = 'italic 500 24px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Write a letter. Keep a memory.', width / 2, height - 86);

  // Trigger download
  const safeName = note.authorName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `farewell-letter-${safeName || 'keepsake'}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
