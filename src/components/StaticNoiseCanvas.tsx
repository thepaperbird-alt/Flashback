import { useEffect, useRef } from 'react';

interface StaticNoiseCanvasProps {
  active: boolean;
}

/**
 * Renders realistic analog CRT white-noise snow with horizontal tracking
 * tear bars while switching channels or decades.
 */
export function StaticNoiseCanvas({ active }: StaticNoiseCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Low internal resolution gives chunky authentic analog snow grains and runs at 60fps
    const width = 280;
    const height = 210;
    canvas.width = width;
    canvas.height = height;

    const imageData = ctx.createImageData(width, height);
    const pixels = imageData.data;

    let rafId = 0;
    let frame = 0;

    const drawNoise = () => {
      frame++;
      // Random vertical sync roll bar position
      const barY = Math.floor(((frame * 19) % (height + 50)) - 25);
      const tearY = Math.floor(Math.random() * height);
      const tearHeight = 4 + Math.floor(Math.random() * 14);

      for (let y = 0; y < height; y++) {
        const inBar = y >= barY && y < barY + 22;
        const inTear = y >= tearY && y < tearY + tearHeight;
        const scanMod = y % 2 === 0 ? 1 : 0.78;

        for (let x = 0; x < width; x++) {
          const i = (y * width + x) * 4;
          let lum = Math.random() * 235 * scanMod;

          if (inBar) {
            lum = lum * 0.42 + 125;
          } else if (inTear) {
            const stripe = ((x + frame * 17) % 14) < 7 ? 245 : 35;
            lum = lum * 0.45 + stripe * 0.55;
          }

          // Subtle cool phosphor tint on the static snow
          pixels[i] = Math.min(255, lum * 0.96);
          pixels[i + 1] = Math.min(255, lum * 1.0);
          pixels[i + 2] = Math.min(255, lum * 1.06);
          pixels[i + 3] = 255;
        }
      }

      ctx.putImageData(imageData, 0, 0);
      rafId = requestAnimationFrame(drawNoise);
    };

    rafId = requestAnimationFrame(drawNoise);
    return () => cancelAnimationFrame(rafId);
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 h-full w-full opacity-[0.97]"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}
