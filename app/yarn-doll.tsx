"use client";

import { Maximize, Minimize, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import Image from "next/image";
import { createElement, useEffect, useRef, useState, type PointerEvent } from "react";
import type { ModelViewerElement } from "@google/model-viewer";
import type { Story } from "./story";
import { TeddyNote, type NoteOrigin, type NoteSide } from "./teddy-note";

export const yarnDollPoster = "/media/yarn-teddy.webp";
const startingOrbit = "18deg 77deg 132%";
const startingFieldOfView = "40deg";

const noteSides = ["left", "right"] as const;
const materialName = (side: NoteSide) => `paper-note-${side}`;
const pawSlot = (side: NoteSide) => `hotspot-paw-${side}`;
// The centers of the folded meshes in yarn-teddy.glb.
const pawAnchors = noteSides.map((side) => (
  <span key={side} slot={pawSlot(side)} data-position={`${side === "left" ? -.618 : .618}m -.364m .137m`} hidden />
));

export function YarnDoll({ notes }: { notes: Story["teddyNotes"] }) {
  const viewer = useRef<ModelViewerElement>(null);
  const poster = useRef<HTMLImageElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const expandButton = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const press = useRef<{ pointer: number; side: NoteSide; origin: NoteOrigin } | null>(null);
  const [picked, setPicked] = useState<{ side: NoteSide; origin: NoteOrigin } | null>(null);
  const [expandedHeight, setExpandedHeight] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const expanded = expandedHeight > 0;

  useEffect(() => {
    const model = viewer.current;
    if (!model) return;

    let active = true;
    const ready = () => setStatus("ready");
    const failed = () => setStatus("error");
    model.addEventListener("load", ready);
    model.addEventListener("error", failed);
    if (model.loaded) ready();

    import("@google/model-viewer").catch(() => {
      if (active) failed();
    });

    return () => {
      active = false;
      model.removeEventListener("load", ready);
      model.removeEventListener("error", failed);
    };
  }, []);

  function enlarge() {
    const panel = dialog.current;
    if (!panel) return;
    const height = panel.offsetHeight;
    panel.removeAttribute("open");
    panel.showModal();
    setExpandedHeight(height);
    expandButton.current?.focus({ preventScroll: true });
  }

  function collapse() {
    const panel = dialog.current;
    if (!panel) return;
    panel.close();
    panel.setAttribute("open", "");
    setExpandedHeight(0);
    expandButton.current?.focus({ preventScroll: true });
  }

  function resetView() {
    const model = viewer.current;
    if (!model) return;
    // Dragging changes the rendered camera while leaving its configured starting values intact.
    model.requestUpdate("cameraOrbit");
    model.requestUpdate("fieldOfView");
    model.requestUpdate("cameraTarget");
    model.jumpCameraToGoal();
  }

  function setPaperInPaw(side: NoteSide, held: boolean) {
    const material = viewer.current?.model?.getMaterialByName(materialName(side));
    if (!material) return;
    const color = material.pbrMetallicRoughness.baseColorFactor;
    material.setAlphaMode(held ? "OPAQUE" : "BLEND");
    material.pbrMetallicRoughness.setBaseColorFactor([color[0], color[1], color[2], Number(held)]);
  }

  function takeNote(side: NoteSide, origin: NoteOrigin) {
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setPaperInPaw(side, false);
    setPicked({ side, origin });
  }

  function returnNote() {
    if (!picked) return;
    setPaperInPaw(picked.side, true);
    setPicked(null);
    requestAnimationFrame(() => returnFocus.current?.focus({ preventScroll: true }));
  }

  function pawPosition(side: NoteSide): NoteOrigin | null {
    const model = viewer.current;
    const anchor = model?.queryHotspot?.(pawSlot(side))?.canvasPosition;
    if (model && anchor) {
      const bounds = model.getBoundingClientRect();
      return { x: bounds.x + anchor.x, y: bounds.y + anchor.y };
    }
    const bounds = poster.current?.getBoundingClientRect();
    if (!bounds) return null;
    const size = Math.min(bounds.width, bounds.height);
    return {
      x: bounds.x + bounds.width / 2 + (side === "left" ? -.26 : .24) * size,
      y: bounds.y + bounds.height / 2 + (side === "left" ? .14 : .18) * size,
    };
  }

  function findPaper(event: PointerEvent<ModelViewerElement>) {
    const material = event.currentTarget.materialFromPoint(event.clientX, event.clientY);
    return noteSides.find((side) => material?.name === materialName(side));
  }

  function startPress(event: PointerEvent<ModelViewerElement>) {
    if (!event.isPrimary) {
      press.current = null;
      return;
    }
    if (status !== "ready" || event.button !== 0) return;
    const side = findPaper(event);
    press.current = side ? { pointer: event.pointerId, side, origin: { x: event.clientX, y: event.clientY } } : null;
  }

  function movePress(event: PointerEvent<ModelViewerElement>) {
    const start = press.current;
    if (start && Math.hypot(event.clientX - start.origin.x, event.clientY - start.origin.y) > 8) press.current = null;
  }

  function finishPress(event: PointerEvent<ModelViewerElement>) {
    const start = press.current;
    press.current = null;
    if (start?.pointer === event.pointerId && findPaper(event) === start.side) takeNote(start.side, start.origin);
  }

  const modelProps = {
    ref: viewer,
    src: "/media/yarn-teddy.glb",
    poster: yarnDollPoster,
    alt: "A brown yarn teddy bear holding two folded green notes",
    loading: "eager",
    "camera-controls": true,
    "disable-tap": true,
    "touch-action": "none",
    "interaction-prompt": "none",
    "camera-orbit": startingOrbit,
    "min-camera-orbit": "auto 0deg 22%",
    "max-camera-orbit": "auto 180deg 160%",
    "field-of-view": startingFieldOfView,
    "min-field-of-view": "17deg",
    "shadow-intensity": "0.65",
    onPointerDown: startPress,
    onPointerMove: movePress,
    onPointerUp: finishPress,
    onPointerCancel: () => { press.current = null; },
  };

  return (
    <div className="yarn-doll-reward" style={{ minHeight: expandedHeight || undefined }}>
      <dialog
        ref={dialog}
        className="yarn-doll-viewer"
        aria-label="Your teddy bear"
        open
        onCancel={(event) => {
          if (event.currentTarget !== event.target) return;
          event.preventDefault();
          collapse();
        }}
      >
        <div className="yarn-doll-frame" data-ready={status === "ready"}>
          {status === "error" ? (
            <Image ref={poster} className="yarn-doll-poster" src={yarnDollPoster} alt={modelProps.alt} width={600} height={600} unoptimized />
          ) : createElement("model-viewer", modelProps, pawAnchors)}
          <div className="yarn-doll-tools">
            {status === "ready" && <>
              <button type="button" aria-label="Zoom in" onClick={() => viewer.current?.zoom(2)}><ZoomIn size={18} aria-hidden="true" /></button>
              <button type="button" aria-label="Zoom out" onClick={() => viewer.current?.zoom(-2)}><ZoomOut size={18} aria-hidden="true" /></button>
              <button type="button" aria-label="Reset teddy bear view" onClick={resetView}><RotateCcw size={17} aria-hidden="true" /></button>
            </>}
            <button
              type="button"
              ref={expandButton}
              aria-label={expanded ? "Close larger view" : "Enlarge the teddy bear"}
              onClick={expanded ? collapse : enlarge}
            >
              {expanded ? <Minimize size={18} aria-hidden="true" /> : <Maximize size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>
        <p className="yarn-doll-help" role="status">
          {status === "loading" && "Getting your teddy ready…"}
          {status === "ready" && "Drag to turn it around. Scroll or pinch to zoom."}
          {status === "error" && "The 3D view couldn’t load. Here’s your teddy."}
        </p>
        {status !== "loading" && (
          <div className="teddy-note-shortcuts" data-fallback={status === "error"}>
            {noteSides.map((side) => (
              <button className="text-button teddy-note-shortcut" type="button" key={side} onClick={(event) => {
                const bounds = event.currentTarget.getBoundingClientRect();
                takeNote(side, { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 });
              }}>
                {side === "left" ? "Take the left note" : "Take the right note"}
              </button>
            ))}
          </div>
        )}
        {picked && (
          <TeddyNote side={picked.side} origin={picked.origin} note={notes[picked.side]}
            getPawPosition={pawPosition} onReturn={returnNote} />
        )}
      </dialog>
    </div>
  );
}
