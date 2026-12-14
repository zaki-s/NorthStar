"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { Story } from "./story";
import "./teddy-note.css";

export type NoteSide = keyof Story["teddyNotes"];
export type NoteOrigin = { x: number; y: number };

type Gesture = "unfold" | "refold" | "carry";
type Grip = { id: number; gesture: Gesture; x: number; y: number; span: number; moved: boolean };

function stillMotion(element: HTMLElement) {
  return element.closest('[data-still="true"]') || matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function TeddyNote({ side, origin, note, getPawPosition, onReturn }: {
  side: NoteSide;
  origin: NoteOrigin;
  note: Story["teddyNotes"][NoteSide];
  getPawPosition: (side: NoteSide) => NoteOrigin | null;
  onReturn: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const hinge = useRef<HTMLDivElement>(null);
  const writing = useRef<HTMLDivElement>(null);
  const foldButton = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const grip = useRef<Grip | null>(null);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [phase, setPhase] = useState<"folded" | "open" | "refolded">("folded");
  const [carrying, setCarrying] = useState(false);
  const [overPaw, setOverPaw] = useState(false);
  const [returning, setReturning] = useState(false);
  const [paw, setPaw] = useState(origin);
  const unfolded = phase === "open";
  const titleId = useId();
  const rotation = -Math.acos(2 * progress - 1) * 180 / Math.PI;
  const roll = side === "left" ? 12 : -12;

  useLayoutEffect(() => {
    const panel = dialog.current;
    const sheet = paper.current;
    const text = writing.current;
    if (!panel || !sheet || !text) return;
    panel.showModal();

    function measure() {
      if (text && sheet) sheet.style.setProperty("--note-writing-height", `${text.offsetHeight}px`);
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(text);

    const stock = sheet.getBoundingClientRect();
    const dx = origin.x - stock.x - stock.width / 2;
    const dy = origin.y - stock.y - stock.height / 2;
    const lift = stillMotion(panel) ? undefined : sheet.animate([
      { transform: `translate(${dx}px, ${dy}px) rotate(${roll}deg) scale(.2)` },
      { transform: "translate(0, 0) rotate(0deg) scale(1)" },
    ], { duration: 440, easing: "cubic-bezier(.22,.72,.25,1)" });

    return () => {
      observer.disconnect();
      lift?.cancel();
      if (panel.open) panel.close();
    };
  }, [origin, roll]);

  useEffect(() => {
    if (returning) return;
    const target = unfolded ? heading.current : foldButton.current;
    target?.focus({ preventScroll: true });
    if (!unfolded && dialog.current) dialog.current.scrollTop = 0;
  }, [phase, unfolded, returning]);

  useLayoutEffect(() => {
    function locate() {
      const point = getPawPosition(side) ?? origin;
      const visible = {
        x: Math.min(innerWidth - 28, Math.max(28, point.x)),
        y: Math.min(innerHeight - 28, Math.max(28, point.y)),
      };
      setPaw((previous) => Math.hypot(previous.x - visible.x, previous.y - visible.y) < .5 ? previous : visible);
    }
    locate();
    window.addEventListener("resize", locate);
    const model = dialog.current?.closest(".yarn-doll-viewer")?.querySelector("model-viewer");
    model?.addEventListener("camera-change", locate);
    return () => {
      window.removeEventListener("resize", locate);
      model?.removeEventListener("camera-change", locate);
    };
  }, [getPawPosition, origin, side]);

  useEffect(() => {
    const sheet = paper.current;
    if (!returning || !sheet) return;

    let cancelled = false;
    let slide: Animation | undefined;
    const frame = requestAnimationFrame(async () => {
      if (!stillMotion(sheet)) {
        await Promise.allSettled(sheet.getAnimations({ subtree: true }).map((animation) => animation.finished));
        if (cancelled) return;
        const bounds = sheet.getBoundingClientRect();
        const x = paw.x - bounds.x - bounds.width / 2;
        const y = paw.y - bounds.y - bounds.height / 2;
        slide = sheet.animate([
          { transform: "translate(0, 0) rotate(0deg) scale(1)" },
          { transform: `translate(${x}px, ${y}px) rotate(${roll}deg) scale(.2)` },
        ], { duration: 310, easing: "cubic-bezier(.4,0,.35,1)", fill: "forwards" });
        await slide.finished.catch(() => {});
      }
      if (!cancelled) onReturn();
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      slide?.cancel();
    };
  }, [onReturn, paw, returning, roll]);

  function settle(open: boolean) {
    setProgress(open ? 1 : 0);
    setPhase(open ? "open" : "refolded");
  }

  function tuck() {
    if (returning) return;
    grip.current = null;
    setDragging(false);
    if (unfolded) settle(false);
    setReturning(true);
  }

  function grab(event: PointerEvent<HTMLButtonElement>) {
    if (returning || grip.current || !event.isPrimary || event.button !== 0 || !hinge.current) return;
    const gesture = unfolded ? "refold" : phase === "refolded" ? "carry" : "unfold";
    const span = 2 * hinge.current.offsetHeight;
    grip.current = { id: event.pointerId, gesture, x: event.clientX, y: event.clientY, span, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (gesture !== "carry") setDragging(true);
  }

  function pull(event: PointerEvent<HTMLButtonElement>) {
    const start = grip.current;
    if (!start || start.id !== event.pointerId) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    start.moved ||= Math.hypot(x, y) > 6;
    if (start.gesture === "carry") {
      const sheet = paper.current;
      if (!start.moved || !sheet) return;
      setCarrying(true);
      sheet.style.setProperty("--note-x", `${x}px`);
      sheet.style.setProperty("--note-y", `${y}px`);
      setOverPaw(onPaw(event.clientX, event.clientY));
      return;
    }
    const initial = start.gesture === "refold" ? 1 : 0;
    setProgress(Math.min(1, Math.max(0, initial - y / start.span)));
  }

  function onPaw(x: number, y: number) {
    return Math.hypot(x - paw.x, y - paw.y) <= 46;
  }

  function release(event: PointerEvent<HTMLButtonElement>) {
    const start = grip.current;
    if (!start || start.id !== event.pointerId) return;
    grip.current = null;
    setDragging(false);
    const ended = event.type === "pointerup";
    const distance = event.clientY - start.y;
    const moved = start.moved || Math.hypot(event.clientX - start.x, distance) > 6;
    if (start.gesture === "carry") {
      if (ended && moved && onPaw(event.clientX, event.clientY)) {
        tuck();
        return;
      }
      paper.current?.style.removeProperty("--note-x");
      paper.current?.style.removeProperty("--note-y");
      setCarrying(false);
      setOverPaw(false);
      if (ended && !moved) settle(true);
      return;
    }
    const folding = start.gesture === "refold";
    const traveled = folding ? distance : -distance;
    if (ended && (!moved || traveled >= start.span * .29)) settle(!folding);
    else setProgress(folding ? 1 : 0);
  }

  const gestures = {
    onPointerDown: grab,
    onPointerMove: pull,
    onPointerUp: release,
    onPointerCancel: release,
    onLostPointerCapture: release,
  };

  return (
    <dialog
      className="teddy-note"
      ref={dialog}
      data-side={side}
      data-returning={returning}
      aria-label={unfolded ? undefined : `Folded note from the ${side} paw`}
      aria-labelledby={unfolded ? titleId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        tuck();
      }}
    >
      {phase === "refolded" && (
        <div className="teddy-note-paw" aria-hidden="true" data-over={overPaw} style={{ left: paw.x, top: paw.y }} />
      )}
      <div className="teddy-note-layout">
        <div className="teddy-note-lift" ref={paper} data-carrying={carrying}>
          <div
            className="teddy-note-sheet"
            data-dragging={dragging}
            style={{ "--note-angle": `${rotation}deg`, "--note-progress": progress } as CSSProperties}
          >
            <div className="teddy-note-writing" aria-hidden={!unfolded}>
              <div className="teddy-note-lines" ref={writing}>
                {note.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              </div>
            </div>
            <div className="teddy-note-hinge" ref={hinge}>
              <div className="teddy-note-inside" aria-hidden={!unfolded}>
                <button
                  className="teddy-note-fold-edge"
                  type="button"
                  aria-label="Fold the note back"
                  disabled={!unfolded || returning}
                  {...gestures}
                  onClick={(event) => { if (event.detail === 0) settle(false); }}
                />
                <h2 id={titleId} ref={heading} tabIndex={-1}>{note.title}</h2>
              </div>
              <button
                className="teddy-note-outside"
                type="button"
                aria-label="Unfold the note"
                disabled={unfolded || returning}
                {...gestures}
                onClick={(event) => { if (event.detail === 0) settle(true); }}
              >
                <span>for Terry</span>
              </button>
            </div>
          </div>
        </div>
        <p className="teddy-note-hint" aria-live="polite">
          {phase === "open" ? "Pull the top edge down to fold it." :
            phase === "folded" ? "Lift the folded edge." :
            overPaw ? "Let go to put it back." : "Drag the folded note to the teddy’s paw."}
        </p>
        <button className="text-button teddy-note-return" type="button" disabled={returning}
          onClick={unfolded ? () => settle(false) : tuck}>
          {unfolded ? "Fold it back" : "Tuck it back"}
        </button>
      </div>
    </dialog>
  );
}
