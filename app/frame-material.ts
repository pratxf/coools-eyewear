type RGB = readonly [number, number, number];

function acetateCoverage(red: number, green: number, blue: number) {
  const chroma = blue - Math.max(red, green);
  const coverage = Math.min(1, Math.max(0, (chroma - 12) / 52));
  return coverage * coverage * (3 - 2 * coverage);
}

export function createFrameRenderer(
  image: HTMLImageElement,
  canvas: HTMLCanvasElement,
  colors: readonly (RGB | undefined)[],
) {
  const output = canvas.getContext("2d");
  const source = document.createElement("canvas");
  const original = source.getContext("2d", { willReadFrequently: true });
  if (!output || !original || !image.naturalWidth) return null;

  const scale = Math.min(1, 1280 / image.naturalWidth);
  const width = Math.round(image.naturalWidth * scale);
  const height = Math.round(image.naturalHeight * scale);
  source.width = canvas.width = width;
  source.height = canvas.height = height;
  original.drawImage(image, 0, 0, width, height);

  const pixels = original.getImageData(0, 0, width, height).data;
  const acetate = new Float32Array(width * height);
  for (let index = 0; index < acetate.length; index++) {
    const offset = index * 4;
    if (pixels[offset + 3] > 0) {
      acetate[index] = acetateCoverage(pixels[offset], pixels[offset + 1], pixels[offset + 2]);
    }
  }

  const surfaces = colors.map((color) => {
    if (!color) return source;
    const surface = document.createElement("canvas");
    surface.width = width;
    surface.height = height;
    const context = surface.getContext("2d");
    if (!context) return source;

    const variant = new ImageData(new Uint8ClampedArray(pixels), width, height);
    for (let index = 0; index < acetate.length; index++) {
      const coverage = acetate[index];
      if (coverage === 0) continue;
      const offset = index * 4;
      const light = 0.15 + (pixels[offset + 2] / 255) * 0.85;
      for (let channel = 0; channel < 3; channel++) {
        const value = pixels[offset + channel];
        variant.data[offset + channel] = value + (color[channel] * light - value) * coverage;
      }
    }
    context.putImageData(variant, 0, 0);
    return surface;
  });

  return (position: number) => {
    const low = Math.floor(position);
    const fraction = position - low;
    const mix = fraction * fraction * (3 - 2 * fraction);
    output.clearRect(0, 0, width, height);
    output.globalCompositeOperation = "source-over";
    output.globalAlpha = 1 - mix;
    output.drawImage(surfaces[low], 0, 0);
    if (mix > 0) {
      // Add premultiplied color so the aligned edges keep a constant opacity.
      output.globalCompositeOperation = "lighter";
      output.globalAlpha = mix;
      output.drawImage(surfaces[(low + 1) % surfaces.length], 0, 0);
    }
  };
}
