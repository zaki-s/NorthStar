"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import "./paper-stack.css";

type Phase = "ready" | "pulling" | "filing" | "torn";
type Sheet = { id: number; content: ReactNode };
type FiledSheet = { id: number; title: string; lines?: { text: string; marked: boolean }[]; note: string };
type Pull = {
  pointer: number;
  x: number;
  y: number;
  directionX: number;
  directionY: number;
  travel: number;
  start: number;
  lastTime: number;
  lastDistance: number;
  fastest: number;
  moved: boolean;
};

const filingDuration = 630;
const shades = {
  questions: ["oat", "sage", "peach"],
  notes: ["rose", "sage", "cream"],
};

function pullDistance(pull: Pull, x: number, y: number) {
  return Math.max(0, (x - pull.x) * pull.directionX + (y - pull.y) * pull.directionY);
}

export function PaperStack({ variant, front, underneath, filed, indexTabs, canFile, fileLabel, continueLabel, continueInMenu = true, onFile, onReplay, onContinue }: {
  variant: keyof typeof shades;
  front?: Sheet;
  underneath?: Sheet;
  filed: FiledSheet[];
  indexTabs?: ReactNode;
  canFile: boolean;
  fileLabel: string;
  continueLabel: string;
  continueInMenu?: boolean;
  onFile: () => void;
  onReplay: () => void;
  onContinue: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [clipOpen, setClipOpen] = useState(false);
  const bed = useRef<HTMLDivElement>(null);
  const clipboard = useRef<HTMLSpanElement>(null);
  const clipButton = useRef<HTMLButtonElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const repairButton = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentPull = useRef<Pull | null>(null);
  const skipClick = useRef(false);
  const shouldFocusClip = useRef(false);
  const instruction = useId();
  const menuId = useId();
  const empty = !front;
  const torn = phase === "torn";
  const stock = (id: number) => shades[variant][id % shades[variant].length];

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  useEffect(() => {
    if (phase === "torn") repairButton.current?.focus({ preventScroll: true });
  }, [phase]);
  useEffect(() => {
    if (empty && shouldFocusClip.current) {
      clipButton.current?.focus();
      shouldFocusClip.current = false;
    }
  }, [empty]);

  function measureSlide() {
    const pile = bed.current;
    if (!pile || !clipboard.current) return;
    const start = pile.getBoundingClientRect();
    const destination = clipboard.current.getBoundingClientRect();
    const x = destination.x + destination.width / 2 - start.x - start.width / 2;
    const y = destination.y + destination.height * .57 - start.y - start.height / 2;
    const scale = Math.min(destination.width * .72 / start.width, destination.height * .69 / start.height);
    pile.style.setProperty("--file-x", `${x}px`);
    pile.style.setProperty("--file-y", `${y}px`);
    pile.style.setProperty("--file-scale", String(scale));
    return { x, y, width: start.width };
  }

  function resetSlide() {
    bed.current?.style.removeProperty("--slide-progress");
  }

  function fileSheet() {
    const pile = bed.current;
    if (!measureSlide() || !pile) return;
    pile.style.setProperty("--paper-floor", `${pile.offsetHeight}px`);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      pile.closest('[data-still="true"]');
    setPhase("filing");
    timer.current = setTimeout(() => {
      resetSlide();
      shouldFocusClip.current = !underneath;
      setPhase("ready");
      onFile();
    }, reduced ? 0 : filingDuration);
  }

  function beginPull(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || !canFile || phase !== "ready" || currentPull.current) return;
    const slide = measureSlide();
    if (!slide) return;
    const reach = Math.hypot(slide.x, slide.y) || 1;
    skipClick.current = false;
    currentPull.current = {
      pointer: event.pointerId, x: event.clientX, y: event.clientY,
      directionX: slide.x / reach, directionY: slide.y / reach,
      travel: Math.min(165, Math.max(85, slide.width * .38)),
      start: event.timeStamp, lastTime: event.timeStamp, lastDistance: 0, fastest: 0, moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function followPull(event: PointerEvent<HTMLButtonElement>) {
    const pull = currentPull.current;
    if (!pull || event.pointerId !== pull.pointer) return;
    if (!pull.moved) {
      if (Math.hypot(event.clientX - pull.x, event.clientY - pull.y) < 7) return;
      pull.moved = true;
      setPhase("pulling");
    }
    const distance = pullDistance(pull, event.clientX, event.clientY);
    const elapsed = event.timeStamp - pull.lastTime;
    const delta = distance - pull.lastDistance;
    if (elapsed >= 65 || delta >= 24) {
      pull.fastest = Math.max(pull.fastest, delta / Math.max(elapsed, 16));
      pull.lastTime = event.timeStamp;
      pull.lastDistance = distance;
    }
    bed.current?.style.setProperty("--slide-progress", String(Math.min(1, distance / pull.travel)));
  }

  function endPull(event: PointerEvent<HTMLButtonElement>) {
    const pull = currentPull.current;
    if (!pull || event.pointerId !== pull.pointer) return;
    currentPull.current = null;
    skipClick.current = pull.moved;
    if (event.type !== "pointerup" || !pull.moved) {
      resetSlide();
      setPhase("ready");
      return;
    }

    const distance = pullDistance(pull, event.clientX, event.clientY);
    const speed = distance / Math.max(event.timeStamp - pull.start, 16);
    const yanked = distance >= Math.max(37, pull.travel * .32) && (speed > .99 || pull.fastest > 1.46);
    if (yanked) {
      resetSlide();
      setPhase("torn");
    } else if (distance >= pull.travel * .62) {
      fileSheet();
    } else {
      resetSlide();
      setPhase("ready");
    }
  }

  function clickFile(event: MouseEvent<HTMLButtonElement>) {
    if (event.detail > 0 && skipClick.current) {
      skipClick.current = false;
      return;
    }
    if (canFile && phase === "ready") fileSheet();
  }

  function mend() {
    setPhase("ready");
    requestAnimationFrame(() => handle.current?.focus({ preventScroll: true }));
  }

  function mendOnTouch(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "touch" && event.currentTarget.contains(document.elementFromPoint(event.clientX, event.clientY))) mend();
  }

  function replay() {
    setClipOpen(false);
    onReplay();
    requestAnimationFrame(() => handle.current?.focus({ preventScroll: true }));
  }

  const board = (
    <span className="clipboard-board" ref={clipboard} aria-hidden="true">
      <Image src="/media/clipboard.webp" alt="" width={480} height={640} unoptimized draggable={false} />
      {filed.slice(-5).map((sheet, index) => (
        <span className="clipboard-page" data-tone={stock(sheet.id)} key={sheet.id}
          style={{ rotate: `${(index % 2 ? 1 : -1) * (index + 1) * 1.1}deg`, top: `${19.2 + index * .7}%` }}>
          <strong>{sheet.title}</strong>
          {sheet.lines?.map(({ text, marked }, choice) => (
            <span className="clipboard-answer" data-marked={marked} key={choice}>{String.fromCharCode(65 + choice)}. {text}</span>
          ))}
          <span className="clipboard-note">{sheet.note}</span>
        </span>
      ))}
    </span>
  );

  return (
    <div className="paper-workspace" data-phase={phase} data-complete={empty} data-last={!empty && !underneath}>
      {!empty && (
        <div className="paper-stack">
          <div className="paper-bed" ref={bed}>
            {[underneath, front].map((sheet) => {
              if (!sheet) return null;
              const top = sheet.id === front?.id;
              return (
                <div className="paper-leaf" data-layer={top ? "top" : "under"} data-tone={stock(sheet.id)} key={sheet.id} aria-hidden={!top || undefined}>
                  <div className="paper-front">
                    <span className="paper-stock" aria-hidden="true" />
                    <div className="paper-copy" inert={!top || phase === "filing"}>{sheet.content}</div>
                    <div className="paper-turner">
                      {top && canFile && !torn && (
                        <>
                          <p id={instruction}>Slide toward the clipboard, or tap.</p>
                          <button
                            type="button" className="paper-turn-handle" aria-describedby={instruction}
                            aria-disabled={phase === "filing"} ref={handle}
                            onPointerDown={beginPull} onPointerMove={followPull}
                            onPointerUp={endPull} onPointerCancel={endPull} onLostPointerCapture={endPull}
                            onClick={clickFile}
                          >
                            {fileLabel}<span className="paper-folded-corner" aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  {top && torn && <span className="paper-shred" aria-hidden="true" />}
                </div>
              );
            })}
          </div>
          {torn && (
            <div className="paper-repair">
              <p role="status">The corner tore. Try a gentler pull.</p>
              <button className="text-button" type="button" onPointerUp={mendOnTouch} onClick={mend} ref={repairButton}>Mend the paper</button>
            </div>
          )}
          {indexTabs && <div inert={phase !== "ready"}>{indexTabs}</div>}
        </div>
      )}
      <div className="clipboard-dock">
        {empty ? (
          <button className="clipboard-button" type="button" aria-expanded={clipOpen} aria-controls={menuId}
            ref={clipButton} onClick={() => setClipOpen(!clipOpen)}>
            {board}
            <span>Open the clipboard</span>
          </button>
        ) : board}
        {empty && clipOpen && (
          <div className="clipboard-options" id={menuId}>
            <button className="text-button" type="button" onClick={replay}>Read the sheets again</button>
            {continueInMenu && <button className="primary-button small-button" type="button" onClick={onContinue}>{continueLabel}</button>}
          </div>
        )}
      </div>
    </div>
  );
}
