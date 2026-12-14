"use client";

import { useEffect, useRef } from "react";

const varieties = [
  { petals: 8, width: .21, length: .47, spread: .63, fill: "#fff1c5", center: "#ca8b26" },
  { petals: 4, width: .47, length: .61, spread: .51, fill: "#cf725b", center: "#693f36" },
  { petals: 5, width: .37, length: .42, spread: .65, fill: "#a9adc9", center: "#f6dda0" },
  { petals: 6, width: .20, length: .57, spread: .58, fill: "#dda2ad", center: "#a85c42" },
  { petals: 5, width: .39, length: .46, spread: .61, fill: "#e8b754", center: "#a56b36" },
] as const;

type Flower = {
  x: number;
  y: number;
  born: number;
  life: number;
  radius: number;
  angle: number;
  breeze: number;
  kind: (typeof varieties)[number];
};

function drawFlower(ctx: CanvasRenderingContext2D, flower: Flower, age: number) {
  const { kind, radius } = flower;
  const grow = Math.min(1, .24 + age * 7);
  ctx.save();
  ctx.globalAlpha = .9 * grow * (1 - age ** 2);
  ctx.translate(flower.x + age * flower.breeze, flower.y + age * 17);
  ctx.rotate(flower.angle + age * flower.breeze * .035);
  ctx.scale(radius * grow, radius * grow);
  ctx.fillStyle = kind.fill;
  ctx.strokeStyle = "#745940";
  ctx.lineWidth = .085;
  for (let petal = 0; petal < kind.petals; petal++) {
    const angle = petal * Math.PI * 2 / kind.petals;
    const offset = Math.sin(angle * 3 + flower.angle) * .075;
    ctx.beginPath();
    ctx.ellipse(
      Math.cos(angle) * (kind.spread + offset),
      Math.sin(angle) * (kind.spread + offset),
      kind.length + offset, kind.width, angle, 0, Math.PI * 2,
    );
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, .29, 0, Math.PI * 2);
  ctx.fillStyle = kind.center;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function FlowerTrail({ still }: { still: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const surface = canvas.current;
    const ctx = surface?.getContext("2d");
    if (!surface || !ctx || still) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const flowers: Flower[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let last: { x: number; y: number; time: number } | undefined;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      surface!.width = Math.round(width * ratio);
      surface!.height = Math.round(height * ratio);
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function clear() {
      window.cancelAnimationFrame(frame);
      frame = 0;
      flowers.length = 0;
      last = undefined;
      if (width) ctx!.clearRect(0, 0, width, height);
    }

    function draw(now: number) {
      ctx!.clearRect(0, 0, width, height);
      for (let index = flowers.length - 1; index >= 0; index--) {
        const flower = flowers[index];
        const age = (now - flower.born) / flower.life;
        if (age >= 1) flowers.splice(index, 1);
        else drawFlower(ctx!, flower, Math.max(0, age));
      }
      frame = flowers.length ? window.requestAnimationFrame(draw) : 0;
    }

    function onMove(event: PointerEvent) {
      if (preference.matches || event.pointerType === "touch" || event.buttons || document.hidden) return;
      const { clientX: x, clientY: y } = event;
      const time = performance.now();
      if (last && (time - last.time < 24 || Math.hypot(x - last.x, y - last.y) < 12)) return;

      if (!width || width !== window.innerWidth || height !== window.innerHeight) resize();
      last = { x, y, time };
      if (flowers.length >= 36) flowers.shift();
      flowers.push({
        x: x + (Math.random() - .5) * 10,
        y: y + 7 + (Math.random() - .5) * 9,
        born: time,
        life: 680 + Math.random() * 500,
        radius: 3.5 + Math.random() * 4,
        angle: Math.random() * Math.PI * 2,
        breeze: (Math.random() - .5) * 28,
        kind: varieties[Math.floor(Math.random() * varieties.length)],
      });
      if (!frame) frame = window.requestAnimationFrame(draw);
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    preference.addEventListener("change", clear);
    document.addEventListener("visibilitychange", clear);

    return () => {
      clear();
      window.removeEventListener("pointermove", onMove);
      preference.removeEventListener("change", clear);
      document.removeEventListener("visibilitychange", clear);
    };
  }, [still]);

  return <canvas className="flower-trail" aria-hidden="true" ref={canvas} />;
}
