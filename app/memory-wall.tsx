"use client";

import Image from "next/image";
import { Camera, RotateCcw } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { PressedFlower } from "./keepsakes";
import type { Story } from "./story";
import "./memory-wall.css";

const printPositions = [
  { x: 24, y: 40, mobileX: 29, mobileY: 29, tilt: -9, tape: -12 },
  { x: 51, y: 62, mobileX: 53, mobileY: 72, tilt: 6, tape: 7 },
  { x: 76, y: 40, mobileX: 72, mobileY: 47, tilt: -4, tape: -8 },
];

const arrowSteps: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowDown: [0, 1],
};

type Placement = { x?: number; y?: number; layer: number };
type Drag = {
  pointer: number;
  index: number;
  card: HTMLElement;
  startX: number;
  startY: number;
  left: number;
  top: number;
  moved: boolean;
};
type PhotoTurn = { pointer: number; x: number; y: number; width: number; base: DOMMatrixReadOnly; moving: boolean };
type PhotoOrigin = { x: number; y: number; width: number; height: number; tilt: string };
type FocusedMemory = { index: number; origin: PhotoOrigin };

function turnPose(base: DOMMatrixReadOnly, x: number, y: number, angle: number) {
  return angle ? new DOMMatrix().rotateAxisAngle(-y, x, 0, angle).multiply(base) : base;
}

function positionOnWall(wall: HTMLElement, card: HTMLElement, x: number, y: number) {
  const edgeX = Math.min(wall.clientWidth / 2, card.offsetWidth / 2 + 8);
  const edgeY = Math.min(wall.clientHeight / 2, card.offsetHeight / 2 + 10);
  return {
    x: Math.max(edgeX, Math.min(wall.clientWidth - edgeX, x)) / wall.clientWidth * 100,
    y: Math.max(edgeY, Math.min(wall.clientHeight - edgeY, y)) / wall.clientHeight * 100,
  };
}

function FocusedPrint({ memory, initiallyBack, origin, onReturn, onMediaPlay }: {
  memory: Story["memories"][number];
  initiallyBack: boolean;
  origin: PhotoOrigin;
  onReturn: (back: boolean) => void;
  onMediaPlay: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const turn = useRef<PhotoTurn | null>(null);
  const latestPose = useRef<DOMMatrixReadOnly | null>(null);
  const timer = useRef<number | null>(null);
  const [pose, setPose] = useState<DOMMatrixReadOnly | null>(null);
  const [turning, setTurning] = useState(false);
  const [closing, setClosing] = useState(false);

  useLayoutEffect(() => {
    const popup = dialog.current;
    if (!popup) return;
    popup.showModal();
    const target = card.current?.getBoundingClientRect();
    if (target) {
      card.current?.style.setProperty("--origin-x", `${origin.x + origin.width / 2 - (target.left + target.width / 2)}px`);
      card.current?.style.setProperty("--origin-y", `${origin.y + origin.height / 2 - (target.top + target.height / 2)}px`);
      card.current?.style.setProperty("--origin-scale-x", String(origin.width / target.width));
      card.current?.style.setProperty("--origin-scale-y", String(origin.height / target.height));
      card.current?.style.setProperty("--origin-tilt", origin.tilt);
    }
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
      if (popup.open) popup.close();
    };
  }, []);

  function putBack() {
    if (closing) return;
    setClosing(true);
    const base = latestPose.current ?? (initiallyBack
      ? new DOMMatrixReadOnly().rotate(0, 180, 0)
      : new DOMMatrixReadOnly());
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 420;
    timer.current = window.setTimeout(() => onReturn(base.m33 < 0), motion);
  }

  function startTurn(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary || turn.current || closing) return;
    if (event.target instanceof Element && event.target.closest("button, audio, video, a")) return;
    const base = latestPose.current ?? (initiallyBack
      ? new DOMMatrixReadOnly().rotate(0, 180, 0)
      : new DOMMatrixReadOnly());
    turn.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, width: event.currentTarget.clientWidth, base, moving: false };
  }

  function moveTurn(event: PointerEvent<HTMLDivElement>) {
    const current = turn.current;
    if (current?.pointer !== event.pointerId) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (!current.moving) {
      if (Math.hypot(dx, dy) < 1) return;
      current.moving = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setTurning(true);
    }
    const angle = 180 * Math.hypot(dx, dy) / Math.max(130, current.width * .47);
    const next = turnPose(current.base, dx, dy, angle);
    latestPose.current = next;
    setPose(next);
  }

  function endTurn(event: PointerEvent<HTMLDivElement>) {
    const current = turn.current;
    if (current?.pointer !== event.pointerId) return;
    if (event.type === "lostpointercapture" && event.target !== event.currentTarget) return;
    turn.current = null;
    setTurning(false);
  }

  function turnWithKeys(event: KeyboardEvent<HTMLDivElement>) {
    const directions: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const direction = directions[event.key];
    if (!direction || turn.current || closing) return;
    event.preventDefault();
    const base = latestPose.current ?? (initiallyBack
      ? new DOMMatrixReadOnly().rotate(0, 180, 0)
      : new DOMMatrixReadOnly());
    const next = turnPose(base, ...direction, event.shiftKey ? 45 : 15);
    latestPose.current = next;
    setPose(next);
  }

  const initialTransform = initiallyBack ? "rotateY(180deg)" : undefined;
  return (
    <dialog
      className="photo-focus-overlay"
      ref={dialog}
      data-closing={closing}
      aria-label={`Memory photo: ${memory.title}`}
      onCancel={(event) => { event.preventDefault(); putBack(); }}
      onClick={(event) => { if (event.target === event.currentTarget) putBack(); }}
    >
      <button className="photo-focus-return" type="button" onClick={putBack}>Put it back</button>
      <div className="photo-focus-stage">
          <div className="photo-focus-card" ref={card}>
          <div
            className="photo-focus-rotator"
            data-turning={turning}
            tabIndex={0}
            role="group"
            aria-label="Drag to turn the photo in any direction. Use the arrow keys to rotate it."
            style={{ transform: pose?.toString() ?? initialTransform }}
            onPointerDown={startTurn}
            onPointerMove={moveTurn}
            onPointerUp={endTurn}
            onPointerCancel={endTurn}
            onLostPointerCapture={endTurn}
            onKeyDown={turnWithKeys}
          >
            <div className="photo-faces">
              <span className="photo-focus-edge photo-focus-edge--top" aria-hidden="true" />
              <span className="photo-focus-edge photo-focus-edge--right" aria-hidden="true" />
              <span className="photo-focus-edge photo-focus-edge--bottom" aria-hidden="true" />
              <span className="photo-focus-edge photo-focus-edge--left" aria-hidden="true" />
              <div className="photo-front photo-focus-front">
                <span className="print-tape" aria-hidden="true" />
                <span className="photo-view">
                  {memory.photo
                    ? <Image src={memory.photo.src} alt={memory.photo.alt} width={800} height={760} unoptimized draggable={false}
                        style={{ objectPosition: memory.photo.position ?? "center 30%", transform: memory.photo.zoom ? `scale(${memory.photo.zoom})` : undefined,
                          transformOrigin: memory.photo.zoomOrigin ?? "center" }} />
                    : <Camera size={64} strokeWidth={1.25} aria-hidden="true" />}
                </span>
                <span className="photo-caption">{memory.label}</span>
              </div>
              <div className="photo-back photo-focus-back">
                <div className="photo-back-grip">{memory.label}</div>
                <div className="photo-note">
                  <h2>{memory.title}</h2>
                  <p>{memory.text}</p>
                  {memory.audio && <audio controls preload="none" src={memory.audio} onPlay={onMediaPlay} aria-label={`Audio for ${memory.title}`} />}
                  {memory.video && <video controls preload="metadata" src={memory.video} onPlay={onMediaPlay} aria-label={`Video for ${memory.title}`} />}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="photo-focus-hint">Drag the print to turn it around. Put it back when you’re done.</p>
    </dialog>
  );
}

export function MemoryWall({ memories, onMediaPlay }: Pick<Story, "memories"> & { onMediaPlay: () => void }) {
  const [positions, setPositions] = useState<Record<number, Placement>>({});
  const [turned, setTurned] = useState<Record<number, boolean>>({});
  const [dragging, setDragging] = useState<number | null>(null);
  const [focused, setFocused] = useState<FocusedMemory | null>(null);
  const wall = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef<number | null>(null);
  const nextLayer = useRef(memories.length);
  const noteId = useId();
  const packed = memories.length > printPositions.length;
  const columns = packed ? 4 : printPositions.length;
  const rows = Math.max(1, Math.ceil(memories.length / columns));
  const packedRows = rows === 1 ? [50] : rows === 2 ? [29, 71] : rows === 3 ? [19, 50, 81]
    : Array.from({ length: rows }, (_, row) => 14 + row * 72 / (rows - 1));

  function raisePrint(index: number) {
    const layer = ++nextLayer.current;
    setPositions((previous) => ({ ...previous, [index]: { ...previous[index], layer } }));
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>, index: number) {
    if (event.button !== 0 || drag.current) return;
    const card = event.currentTarget.closest<HTMLElement>(".wall-print");
    if (!card) return;
    suppressClick.current = null;
    raisePrint(index);
    drag.current = {
      pointer: event.pointerId,
      index, card,
      startX: event.clientX, startY: event.clientY,
      left: card.offsetLeft, top: card.offsetTop,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function movePrint(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current;
    if (!wall.current || !current || event.pointerId !== current.pointer) return;
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    if (!current.moved) {
      if (Math.hypot(dx, dy) < 6) return;
      current.moved = true;
      setDragging(current.index);
    }
    const position = positionOnWall(wall.current, current.card, current.left + dx, current.top + dy);
    const { index } = current;
    setPositions((previous) => ({ ...previous, [index]: { ...previous[index], ...position } }));
  }

  function stopDrag(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current;
    if (!current || event.pointerId !== current.pointer) return;
    if (current.moved) suppressClick.current = current.index;
    drag.current = null;
    setDragging(null);
  }

  function moveWithKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const direction = arrowSteps[event.key];
    const card = event.currentTarget.closest<HTMLElement>(".wall-print");
    if (!direction || !card || !wall.current) return;
    event.preventDefault();
    const distance = event.shiftKey ? 42 : 18;
    const position = positionOnWall(wall.current, card, card.offsetLeft + direction[0] * distance, card.offsetTop + direction[1] * distance);
    const layer = ++nextLayer.current;
    setPositions((previous) => ({ ...previous, [index]: { ...position, layer } }));
  }

  function focusPrint(event: MouseEvent<HTMLButtonElement>, index: number) {
    if (event.detail > 0 && suppressClick.current === index) {
      suppressClick.current = null;
      return;
    }
    raisePrint(index);
    const print = event.currentTarget.closest<HTMLElement>(".wall-print");
    if (!print) return;
    const rect = print.getBoundingClientRect();
    setFocused({
      index,
      origin: {
        x: rect.x, y: rect.y, width: rect.width, height: rect.height,
        tilt: print.style.getPropertyValue("--print-tilt") || "0deg",
      },
    });
  }

  return (
    <div className="archive-wall-frame">
      <p className="sr-only" id={noteId}>Use the arrow keys to move a print. Press Enter to turn it over.</p>
      <div className="archive-wall" data-packed={packed} ref={wall} aria-label="Memory photo wall">
        {memories.length === 0 && <p className="wall-empty">There’s room here for a photo.</p>}
        {memories.map((memory, index) => {
          const home = printPositions[index % printPositions.length];
          const row = Math.floor(index / columns);
          const column = index % columns;
          const rowLength = Math.min(columns, memories.length - row * columns);
          const packedX = rowLength === 4 ? [13, 38, 62, 87]
            : rowLength === 3 ? [24, 50, 76]
            : rowLength === 2 ? [38, 62] : [50];
          const x = packed ? packedX[column] : home.x;
          const y = packed ? packedRows[row] + (column % 2 ? 2 : -2) : (row * 100 + home.y) / rows;
          const mobileX = packed ? x : home.mobileX;
          const mobileY = packed ? y : (row * 100 + home.mobileY) / rows;
          const placed = positions[index];
          const back = Boolean(turned[index]);
          const detailId = `${noteId}-${index}`;
          const style = {
            "--wall-x": `${placed?.x ?? x}%`,
            "--wall-y": `${placed?.y ?? y}%`,
            "--wall-mobile-x": `${placed?.x ?? mobileX}%`,
            "--wall-mobile-y": `${placed?.y ?? mobileY}%`,
            "--print-tilt": `${home.tilt}deg`,
            "--tape-tilt": `${home.tape}deg`,
            zIndex: placed?.layer ?? index + 1,
          } as CSSProperties;
          const handle = {
            "aria-describedby": noteId,
            onPointerDown: (event: PointerEvent<HTMLButtonElement>) => startDrag(event, index),
            onPointerMove: movePrint,
            onPointerUp: stopDrag,
            onPointerCancel: stopDrag,
            onLostPointerCapture: stopDrag,
            onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => moveWithKeys(event, index),
          };

          return (
            <article className="wall-print" key={index} data-print={index} style={style} data-turned={back} data-dragging={dragging === index}>
              <div className="photo-faces">
                <button
                  type="button"
                  className="photo-front"
                  tabIndex={back ? -1 : 0}
                  aria-hidden={back || undefined}
                  aria-label={`Inspect photo: ${memory.title}`}
                  aria-haspopup="dialog"
                  onClick={(event) => focusPrint(event, index)}
                  {...handle}
                >
                  <span className="print-tape" aria-hidden="true" />
                  <span className="photo-view">
                    {memory.photo ? (
                      <Image src={memory.photo.src} alt={memory.photo.alt} width={640} height={560} unoptimized draggable={false}
                        style={{ objectPosition: memory.photo.position ?? "center 30%", transform: memory.photo.zoom ? `scale(${memory.photo.zoom})` : undefined,
                          transformOrigin: memory.photo.zoomOrigin ?? "center" }} />
                    ) : <Camera size={48} strokeWidth={1.25} aria-hidden="true" />}
                  </span>
                  <span className="photo-caption">{memory.label}</span>
                </button>
                <div className="photo-back" id={detailId} aria-hidden={!back} inert={!back}>
                  <button
                    type="button"
                    className="photo-back-grip"
                    aria-label={`Inspect memory photo: ${memory.title}`}
                    aria-haspopup="dialog"
                    onClick={(event) => focusPrint(event, index)}
                    {...handle}
                  >
                    <span>{memory.label}</span>
                    <RotateCcw size={15} aria-hidden="true" />
                  </button>
                  <div className="photo-note" tabIndex={back ? 0 : -1}>
                    <h2>{memory.title}</h2>
                    <p>{memory.text}</p>
                    {back && memory.audio && <audio controls preload="none" src={memory.audio} onPlay={onMediaPlay} aria-label={`Audio for ${memory.title}`} />}
                    {back && memory.video && <video controls preload="metadata" src={memory.video} onPlay={onMediaPlay} aria-label={`Video for ${memory.title}`} />}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {focused !== null && memories[focused.index] && (
        <FocusedPrint
          memory={memories[focused.index]}
          initiallyBack={Boolean(turned[focused.index])}
          origin={focused.origin}
          onMediaPlay={onMediaPlay}
          onReturn={(back) => {
            const index = focused.index;
            setTurned((previous) => ({ ...previous, [index]: back }));
            setFocused(null);
            requestAnimationFrame(() => {
              wall.current?.querySelector<HTMLButtonElement>(`[data-print="${index}"] ${back ? ".photo-back-grip" : ".photo-front"}`)?.focus({ preventScroll: true });
            });
          }}
        />
      )}
      <PressedFlower />
    </div>
  );
}
