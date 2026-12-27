function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h / 6, s, l];
}

export async function extractAccentColorFromImage(src: string): Promise<string> {
  if (typeof window === 'undefined') return '#FF5436';
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 48;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve('#FF5436');
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        // Score vibrant mid-tone pixels to pick a rich cinematic glow color
        let bestScore = -1;
        let bestR = 255;
        let bestG = 84;
        let bestB = 54;

        let weightedR = 0;
        let weightedG = 0;
        let weightedB = 0;
        let totalWeight = 0;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          if (a < 180) continue;

          const [, s, l] = rgbToHsl(r, g, b);
          if (l < 0.16 || l > 0.84) continue;

          const lBias = 1 - Math.abs(l - 0.52) * 1.8;
          const score = s * 2.2 + lBias * 0.6;
          if (score > 0.55) {
            weightedR += r * score;
            weightedG += g * score;
            weightedB += b * score;
            totalWeight += score;
          }
          if (score > bestScore) {
            bestScore = score;
            bestR = r;
            bestG = g;
            bestB = b;
          }
        }

        if (totalWeight > 1) {
          resolve(rgbToHex(weightedR / totalWeight, weightedG / totalWeight, weightedB / totalWeight));
        } else if (bestScore > 0) {
          resolve(rgbToHex(bestR, bestG, bestB));
        } else {
          resolve('#FF5436');
        }
      } catch {
        resolve('#FF5436');
      }
    };
    img.onerror = () => resolve('#FF5436');
    img.src = src;
  });
}

export async function compressImageFileToDataUrl(
  file: File,
  maxDim = 900
): Promise<{ dataUrl: string; accentColor: string }> {
  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  const resizedUrl = await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * ratio));
      const h = Math.max(1, Math.round(img.height * ratio));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', 0.84));
    };
    img.onerror = () => resolve(rawUrl);
    img.src = rawUrl;
  });

  const accentColor = await extractAccentColorFromImage(resizedUrl);
  return { dataUrl: resizedUrl, accentColor };
}
