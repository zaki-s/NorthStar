"use client";

import Image from "next/image";
import { Camera, RotateCcw } from "lucide-react";
import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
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

function positionOnWall(wall: HTMLElement, card: HTMLElement, x: number, y: number) {
  const edgeX = Math.min(wall.clientWidth / 2, card.offsetWidth / 2 + 8);
  const edgeY = Math.min(wall.clientHeight / 2, card.offsetHeight / 2 + 10);
  return {
    x: Math.max(edgeX, Math.min(wall.clientWidth - edgeX, x)) / wall.clientWidth * 100,
    y: Math.max(edgeY, Math.min(wall.clientHeight - edgeY, y)) / wall.clientHeight * 100,
  };
}

export function MemoryWall({ memories, onMediaPlay }: Pick<Story, "memories"> & { onMediaPlay: () => void }) {
  const [positions, setPositions] = useState<Record<number, Placement>>({});
  const [turned, setTurned] = useState<Record<number, boolean>>({});
  const [dragging, setDragging] = useState<number | null>(null);
  const wall = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef<number | null>(null);
  const nextLayer = useRef(memories.length);
  const noteId = useId();
  const rows = Math.max(1, Math.ceil(memories.length / printPositions.length));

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

  function flipPrint(event: MouseEvent<HTMLButtonElement>, index: number, back: boolean) {
    if (event.detail > 0 && suppressClick.current === index) {
      suppressClick.current = null;
      return;
    }
    raisePrint(index);
    if (back) {
      event.currentTarget.closest(".photo-back")?.querySelectorAll("audio, video")
        .forEach((media) => (media as HTMLMediaElement).pause());
    }
    setTurned((previous) => ({ ...previous, [index]: !back }));
    const nextControl = event.currentTarget.closest(".wall-print")?.querySelector<HTMLButtonElement>(back ? ".photo-front" : ".photo-back-grip");
    requestAnimationFrame(() => nextControl?.focus({ preventScroll: true }));
  }

  return (
    <div className="archive-wall-frame">
      <p className="sr-only" id={noteId}>Use the arrow keys to move a print. Press Enter to turn it over.</p>
      <div className="archive-wall" style={{ "--rows": rows } as CSSProperties} ref={wall} aria-label="Memory photo wall">
        {memories.length === 0 && <p className="wall-empty">There’s room here for a photo.</p>}
        {memories.map((memory, index) => {
          const home = printPositions[index % printPositions.length];
          const row = Math.floor(index / printPositions.length);
          const placed = positions[index];
          const back = Boolean(turned[index]);
          const detailId = `${noteId}-${index}`;
          const style = {
            "--wall-x": `${placed?.x ?? home.x}%`,
            "--wall-y": `${placed?.y ?? (row * 100 + home.y) / rows}%`,
            "--wall-mobile-x": `${placed?.x ?? home.mobileX}%`,
            "--wall-mobile-y": `${placed?.y ?? (row * 100 + home.mobileY) / rows}%`,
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
            <article className="wall-print" key={index} style={style} data-turned={back} data-dragging={dragging === index}>
              <div className="photo-faces">
                <button
                  type="button"
                  className="photo-front"
                  tabIndex={back ? -1 : 0}
                  aria-hidden={back || undefined}
                  aria-label={`Read memory: ${memory.title}`}
                  aria-expanded={back}
                  aria-controls={detailId}
                  onClick={(event) => flipPrint(event, index, back)}
                  {...handle}
                >
                  <span className="print-tape" aria-hidden="true" />
                  <span className="photo-view">
                    {memory.photo ? (
                      <Image src={memory.photo.src} alt={memory.photo.alt} width={640} height={560} unoptimized draggable={false} />
                    ) : <Camera size={48} strokeWidth={1.25} aria-hidden="true" />}
                  </span>
                  <span className="photo-caption">{memory.label}</span>
                </button>
                <div className="photo-back" id={detailId} aria-hidden={!back} inert={!back}>
                  <button
                    type="button"
                    className="photo-back-grip"
                    aria-label={`Turn the print back: ${memory.title}`}
                    onClick={(event) => flipPrint(event, index, back)}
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
      <PressedFlower />
    </div>
  );
}
