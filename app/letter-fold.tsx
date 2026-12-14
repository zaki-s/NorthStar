"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

const openingHeight = 165;
const foldLength = 224;
const foldDepth = 760;

type Grip = { pointer: number; initialY: number; y: number; initialScroll: number; initialHeight: number; lastFrame: number };

export function LetterFold({ children, onEndChange, closing, onFolded }: {
  children: ReactNode;
  onEndChange: (finished: boolean) => void;
  closing: boolean;
  onFolded: () => void;
}) {
  const [shown, setShown] = useState(openingHeight);
  const [total, setTotal] = useState(0);
  const [pulling, setPulling] = useState(false);
  const writing = useRef<HTMLDivElement>(null);
  const shownHeight = useRef(openingHeight);
  const fullHeight = useRef(0);
  const grip = useRef<Grip | null>(null);
  const frame = useRef(0);
  const visible = Math.min(shown, total || openingHeight);
  const progress = total ? Math.round(visible / total * 100) : 0;
  const finished = total > 0 && shown >= total;
  const flatHeight = finished ? visible : visible < openingHeight ? 0 :
    openingHeight + Math.floor((visible - openingHeight) / foldLength) * foldLength;
  const exposedFold = visible - flatHeight;
  const panelLength = Math.min(Math.max(0, total - flatHeight), flatHeight === 0 ? openingHeight : foldLength);
  const fraction = panelLength > 0 ? Math.min(1, exposedFold / panelLength) : 0;
  // Keep the hinged face at its real length and project its free edge to the pointer.
  const perspectiveOffset = exposedFold / foldDepth;
  const angle = Math.acos(fraction / Math.hypot(1, perspectiveOffset)) - Math.atan(perspectiveOffset);
  const foldAngle = -angle * 180 / Math.PI;
  const edgeWidth = foldDepth / (foldDepth + panelLength * Math.sin(angle));
  const packetInset = (1 - edgeWidth) * 50 * Math.min(1, exposedFold / 28);
  const visibleCreases = Array.from({ length: Math.max(0, Math.ceil((total - openingHeight) / foldLength)) },
    (_, index) => openingHeight + index * foldLength);

  useEffect(() => {
    const content = writing.current;
    if (!content) return;
    function measure() {
      if (!content) return;
      const previous = fullHeight.current;
      const next = content.offsetHeight;
      fullHeight.current = next;
      setTotal(next);
      if (previous > 0 && shownHeight.current >= previous) reveal(next);
      else if (shownHeight.current > next) reveal(next);
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, []);

  useEffect(() => onEndChange(finished), [finished, onEndChange]);

  useEffect(() => {
    if (!closing) return;
    const start = shownHeight.current;
    const reduced = writing.current?.closest('[data-still="true"]') || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || start <= 0) {
      onFolded();
      return;
    }

    let animation: number;
    const started = performance.now();
    const duration = Math.min(460, 245 + start * .17);
    function foldBack(time: number) {
      const progress = Math.min(1, (time - started) / duration);
      reveal(start * (1 - progress) ** 2);
      if (progress < 1) animation = requestAnimationFrame(foldBack);
      else onFolded();
    }

    animation = requestAnimationFrame(foldBack);
    return () => cancelAnimationFrame(animation);
  }, [closing, onFolded]);

  function reveal(value: number) {
    const height = Math.min(fullHeight.current, Math.max(0, value));
    shownHeight.current = height;
    setShown(height);
  }

  function follow(drag: Grip) {
    reveal(drag.initialHeight + drag.y - drag.initialY + window.scrollY - drag.initialScroll);
  }

  function followViewport(time: number) {
    const drag = grip.current;
    if (!drag) return;
    const elapsed = Math.min(55, Math.max(0, time - drag.lastFrame));
    drag.lastFrame = time;
    const bottomDistance = window.innerHeight - drag.y;
    if (bottomDistance < 74 && shownHeight.current < fullHeight.current) {
      window.scrollBy({ top: Math.min(34, (74 - bottomDistance) * .012 * elapsed), behavior: "instant" });
      follow(drag);
    } else if (drag.y < 58 && shownHeight.current > 0) {
      window.scrollBy({ top: -Math.min(34, (58 - drag.y) * .012 * elapsed), behavior: "instant" });
      follow(drag);
    }
    frame.current = requestAnimationFrame(followViewport);
  }

  function grab(event: PointerEvent<HTMLDivElement>) {
    if (closing || event.button !== 0 || grip.current || !fullHeight.current) return;
    grip.current = {
      pointer: event.pointerId, initialY: event.clientY, y: event.clientY,
      initialScroll: window.scrollY, initialHeight: shownHeight.current, lastFrame: performance.now(),
    };
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    setPulling(true);
    frame.current = requestAnimationFrame(followViewport);
  }

  function pull(event: PointerEvent<HTMLDivElement>) {
    const drag = grip.current;
    if (!drag || event.pointerId !== drag.pointer) return;
    drag.y = event.clientY;
    follow(drag);
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    if (grip.current?.pointer !== event.pointerId) return;
    grip.current = null;
    cancelAnimationFrame(frame.current);
    setPulling(false);
  }

  function unfoldWithKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (closing) return;
    const value = shownHeight.current;
    let next: number;
    switch (event.key) {
      case "ArrowDown": case "ArrowRight": next = value + 42; break;
      case "ArrowUp": case "ArrowLeft": next = value - 42; break;
      case "PageDown": next = value + 170; break;
      case "PageUp": next = value - 170; break;
      case "Home": next = 0; break;
      case "End": next = fullHeight.current; break;
      default: return;
    }
    event.preventDefault();
    reveal(next);
    const edge = event.currentTarget;
    requestAnimationFrame(() => edge.scrollIntoView({ block: "nearest", behavior: "instant" }));
  }

  return (
    <div className="letter-folding" data-pulling={pulling} data-unfolded={finished}
      style={{ "--fold-depth": `${foldDepth}px`, "--packet-inset": `${packetInset}%` } as CSSProperties}>
      <div className="letter-window" style={{ height: flatHeight }}>
        <div className="letter-writing" ref={writing}>
          <div className="letter-folds" aria-hidden="true">
            {visibleCreases.map((top) => <i key={top} style={{ top }} />)}
          </div>
          {children}
        </div>
      </div>
      {!finished && panelLength > 0 && (
        <div className="letter-moving-fold" style={{ height: exposedFold }} aria-hidden="true">
          <div className="letter-fold-face" style={{ height: panelLength, "--fold-angle": `${foldAngle}deg`, "--fold-shadow": (1 - fraction) * .44 } as CSSProperties}>
            <div className="letter-writing letter-fold-copy" style={{ top: -flatHeight }}>{children}</div>
          </div>
        </div>
      )}
      <div className="letter-fold-grip" role="slider" tabIndex={0} aria-label="Unfold the letter"
        aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}
        aria-valuetext={`${progress}% unfolded`} aria-describedby="letter-fold-hint"
        onPointerDown={grab} onPointerMove={pull} onPointerUp={release}
        onPointerCancel={release} onLostPointerCapture={release} onKeyDown={unfoldWithKeys}>
        {!finished && <span className="letter-fold-packet" aria-hidden="true"><i/><i/><i/></span>}
      </div>
      <p id="letter-fold-hint" className="letter-fold-hint">
        {finished ? "Pull up to fold it back." : "Pull the folded edge down."}
      </p>
    </div>
  );
}
