/** Clouds of the sky, drawn once and then moved around. */

/** One cloud, built from soft balls. The same `seed` always gives the same cloud. */
function cloud(light: string, shade: string, seed: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 420;
  canvas.height = 200;
  const c = canvas.getContext('2d')!;
  let s = seed;
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) {
    const across = random();
    const bulge = Math.sin(Math.PI * across);
    const x = 60 + across * 300;
    const r = 26 + 44 * bulge * (0.6 + random() * 0.6);
    const y = 150 - random() * 70 * bulge - r * 0.25;
    const fill = c.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
    fill.addColorStop(0, light);
    fill.addColorStop(0.6, light);
    fill.addColorStop(1, `${light}00`);
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  }
  c.globalCompositeOperation = 'source-atop';
  const under = c.createLinearGradient(0, 40, 0, 180);
  under.addColorStop(0, `${shade}00`);
  under.addColorStop(1, shade);
  c.fillStyle = under;
  c.fillRect(0, 0, 420, 200);
  // Top and underside melt away, so no cloud ends in a straight line.
  c.globalCompositeOperation = 'destination-in';
  for (const [solid, clear] of [[130, 196], [46, 0]]) {
    const fade = c.createLinearGradient(0, solid, 0, clear);
    fade.addColorStop(0, '#000');
    fade.addColorStop(1, '#0000');
    c.fillStyle = fade;
    c.fillRect(0, 0, 420, 200);
  }
  return canvas;
}

/** Three different clouds in the same light. */
export const cloudShapes = (light: string, shade: string) => [5, 77, 913].map((seed) => cloud(light, shade, seed));
