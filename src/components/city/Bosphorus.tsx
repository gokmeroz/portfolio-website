import { useRef } from "react";
import { useScene } from "../pixelScenes/useScene";
import type { Sky } from "./istanbul";

const lamps = [
  [463, 365],
  [471, 365],
  [480, 365],
  [524, 393],
  [537, 394],
  [554, 393],
  [660, 416],
  [675, 416],
  [741, 396],
  [756, 397],
  [110, 442],
  [122, 442],
  [523, 344],
  [531, 344],
  [539, 344],
  [744, 343],
  [767, 347],
  [843, 348],
];
const fireworks = [
  [570, 129, 55, "#ff989e"],
  [768, 88, 46, "#ffdf82"],
  [458, 85, 30, "#94f4ff"],
  [600, 209, 48, "#ffbc72"],
  [816, 163, 58, "#ff91c6"],
  [510, 165, 56, "#96d2ff"],
] as const;
function burst(ctx: CanvasRenderingContext2D, t: number) {
  for (const [i, [x, y, r, color]] of fireworks.entries()) {
    const age = (t + 0.54 + i * 0.66) % 4;
    if (age > 1.65) continue;
    ctx.fillStyle = color;
    if (age < 0.33) {
      ctx.fillRect(x, Math.round(y + (1 - age / 0.33) * 140), 2, 5);
      continue;
    }
    const phase = (age - 0.33) / 1.32;
    for (let j = 0; j < 64; j++) {
      const angle = (j * Math.PI) / 32 + i;
      const scale = r * (1 - (1 - phase) ** 3) * (j % 2 === 0 ? 1 : 0.66);
      const dx = Math.cos(angle),
        dy = Math.sin(angle);
      for (let tail = 0; tail < 4; tail++) {
        const distance = scale * (1 - tail * 0.055);
        ctx.globalAlpha = (1 - phase ** 2) * (1 - tail * 0.26);
        const size = tail === 0 && j % 2 === 0 ? 3 : 2;
        ctx.fillRect(
          Math.round(x + dx * distance),
          Math.round(y + dy * distance + phase ** 2 * 23),
          size,
          size,
        );
      }
    }
  }
  ctx.globalAlpha = 1;
}

function ferry(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  dark: boolean,
) {
  ctx.fillStyle = dark ? "#16103c" : "#273654";
  ctx.fillRect(x - 15, y - 4, 30, 4);
  ctx.fillRect(x - 13, y, 24, 1);
  ctx.fillRect(x - 9, y - 7, 19, 3);
  ctx.fillRect(x - 3, y - 10, 4, 3);
  ctx.fillRect(x + 6, y - 12, 1, 6);
  ctx.fillStyle = dark ? "#ffa852" : "#fff0c4";
  ctx.fillRect(x - 14, y - 4, 27, 1);
  ctx.fillRect(x - 10, y - 7, 20, 1);
  for (let p = -10; p <= 10; p += 3) ctx.fillRect(x + p, y - 3, 1, 1);
  ctx.fillStyle = "#ff6158";
  ctx.fillRect(x + 3, y - 12, 3, 2);
  ctx.fillRect(x - 3, y - 10, 4, 1);
  ctx.fillStyle = dark ? "#ffb155" : "#fff6c9";
  for (let p = 0; p < 5; p++) {
    ctx.globalAlpha = 0.7 - p * 0.11;
    ctx.fillRect(
      x + Math.round(Math.sin(t * 3 + p) * 5) - 6,
      y + 2 + p * 2,
      10 - p,
      1,
    );
  }
  ctx.fillStyle = "#aff5ff";
  for (let p = 0; p < 6; p++) {
    ctx.globalAlpha = 0.6 - p * 0.08;
    ctx.fillRect(x - 16 - p * 4, y + Math.floor(Math.sin(t * 2 + p)), 3, 1);
  }
  ctx.globalAlpha = 1;
}

function precipitation(
  ctx: CanvasRenderingContext2D,
  t: number,
  snow: boolean,
) {
  ctx.fillStyle = snow ? "#fffdf9" : "#c1deff";
  for (let i = 0; i < (snow ? 240 : 380); i++) {
    const layer = i % 4;
    const y =
      (i * 153.83 + t * (snow ? 18 + layer * 9 : 280 + layer * 72)) % 512;
    const x =
      (i * 73.19 +
        950 +
        (snow ? Math.sin(t + i) * 6 - ((t * 3) % 925) : -y * 0.22)) %
      925;
    ctx.globalAlpha = (snow ? 0.45 : 0.15) + layer * 0.1;
    const size = layer < 2 ? 1 : 2;
    if (snow) ctx.fillRect(Math.floor(x), Math.floor(y), size, size);
    else
      for (let j = 0; j <= layer; j++)
        ctx.fillRect(Math.floor(x) - j, Math.floor(y) + j * 3, 1, 3);
  }
  ctx.globalAlpha = 1;
}

function lightning(ctx: CanvasRenderingContext2D, t: number) {
  const cycle = t % 12;
  if (cycle > 1) return;
  ctx.globalAlpha = 0.14 * (1 - cycle) ** 2;
  ctx.fillStyle = "#b8cafe";
  ctx.fillRect(0, 0, 900, 506);
  ctx.globalAlpha = 0.9 * (1 - cycle) ** 4;
  ctx.beginPath();
  ctx.moveTo(774, 0);
  for (let i = 1; i <= 40; i++) {
    ctx.lineTo(
      774 + Math.round(i * 1.2 + 7 * Math.sin(i * 2.5) + 9 * Math.sin(i * 0.5)),
      i * 7,
    );
  }
  ctx.strokeStyle = "#eff6ff";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

export default function Bosphorus({
  light,
  weather,
  fireworks: celebrate,
  rumble,
}: Sky & { rumble: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useScene(ref, (ctx, still) => {
    const dark =
      light === "night" || light === "midnight" || weather === "Snow";
    const rain = weather === "Rain" || weather === "Thunder";
    let previous = -1;
    return (_, t) => {
      // The art has a low native resolution and reads best in discrete steps.
      if (t - previous < (rain || celebrate ? 1 / 30 : 1 / 15)) return;
      if (
        weather === "Thunder" &&
        !still &&
        t > 0 &&
        (previous === 0 || Math.floor(t / 12) !== Math.floor(previous / 12))
      )
        rumble();
      previous = t;
      ctx.clearRect(0, 0, 900, 506);
      if (dark) {
        lamps.forEach(([x, y], i) => {
          if (Math.sin(t * 0.46 + i * 6.9) < 0.55) return;
          ctx.fillStyle = "#1d1846c9";
          ctx.fillRect(x, y, 4, 8);
        });
      }
      const passage = (t * 0.022 + 0.67) % 1;
      ctx.save();
      ctx.beginPath();
      ctx.rect(119, 367, 241, 30);
      ctx.clip();
      ferry(ctx, Math.round(103 + passage * 277), 382, t, dark);
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.rect(808, 313, 72, 18);
      ctx.clip();
      ctx.translate(Math.round(892 - ((t * 0.028 + 0.45) % 1) * 95), 324);
      ctx.scale(-0.56, 0.56);
      ferry(ctx, 0, 0, t, dark);
      ctx.restore();
      if (celebrate) burst(ctx, still ? 0.25 : t);
      if (weather === "Thunder") lightning(ctx, still ? 0.05 : t);
      if (weather === "Snow" || rain) precipitation(ctx, t, weather === "Snow");
    };
  });
  return (
    <canvas
      aria-hidden="true"
      ref={ref}
      className="harbor"
      width={900}
      height={506}
    />
  );
}
