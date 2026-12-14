"use client";

import { useEffect, useState, type CSSProperties, type RefObject } from "react";
import { handoffPetalCount } from "./garden-handoff";

export function GardenArrival({ stage }: { stage: RefObject<HTMLElement | null> }) {
  const [sweep, setSweep] = useState<"covered" | "arriving" | null>("covered");

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete("arrival");
    window.history.replaceState(window.history.state, "", url);

    let still = matchMedia("(prefers-reduced-motion: reduce), (max-width: 680px), (hover: none) and (pointer: coarse) and (max-width: 950px)").matches;
    try { still ||= localStorage.getItem("north-star-still") === "true"; } catch {}
    if (still) {
      setSweep(null);
      return;
    }

    let active = true;
    const postcard = stage.current?.querySelector<HTMLImageElement>(".postcard img");
    const assets = Promise.allSettled([postcard?.decode(), document.fonts?.ready]);
    let timer: number;
    const limit = new Promise<void>((resolve) => { timer = window.setTimeout(resolve, 420); });
    void Promise.race([assets, limit]).then(() => {
      window.clearTimeout(timer);
      if (active) setSweep("arriving");
    });
    return () => { active = false; window.clearTimeout(timer); };
  }, [stage]);

  useEffect(() => {
    if (sweep !== "arriving") return;
    const timer = window.setTimeout(() => setSweep(null), 1500);
    return () => window.clearTimeout(timer);
  }, [sweep]);

  if (!sweep) return null;
  return (
    <div className="garden-handoff" data-sweep={sweep} aria-hidden="true"
      onAnimationEnd={(event) => {
        if (event.animationName === "handoff-shed") setSweep(null);
      }}>
      <div className="handoff-wash" />
      <div className="handoff-petals">
        {Array.from({ length: handoffPetalCount }, (_, index) =>
          <i key={index} style={{ "--petal-index": index } as CSSProperties} />
        )}
      </div>
    </div>
  );
}
