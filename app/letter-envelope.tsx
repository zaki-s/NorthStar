"use client";

import { Sparkle } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type RefObject } from "react";

export type LetterPhase = "sealed" | "open" | "pulled" | "unfolded" | "folding" | "tucking" | "returned";

type Turn = { pointer: number; x: number; y: number; width: number; base: DOMMatrixReadOnly; turning: boolean };
type Pull = { pointer: number; y: number; moved: boolean };

function turnPose(base: DOMMatrixReadOnly, x: number, y: number, angle: number) {
  if (!angle) return base;
  return new DOMMatrix().rotateAxisAngle(-y, x, 0, angle).multiply(base);
}

function WaxImprint({ fragment }: { fragment?: "lid" | "pocket" }) {
  return (
    <span className={fragment ? `mail-wax-imprint mail-wax-fragment mail-wax-fragment--${fragment}` : "mail-wax-imprint"} aria-hidden="true">
      <Sparkle size={28} strokeWidth={1.2} />
    </span>
  );
}

export function LetterEnvelope({ recipient, phase, onPhaseChange, onSealBreak, dropSlot, carrying, overPocket }: {
  recipient: string;
  phase: LetterPhase;
  onPhaseChange: (phase: LetterPhase) => void;
  onSealBreak: () => void;
  dropSlot: RefObject<HTMLSpanElement | null>;
  carrying: boolean;
  overPocket: boolean;
}) {
  const [pose, setPose] = useState<DOMMatrixReadOnly | null>(null);
  const [turning, setTurning] = useState(false);
  const latestPose = useRef<DOMMatrixReadOnly | null>(null);
  const turn = useRef<Turn | null>(null);
  const pull = useRef<Pull | null>(null);
  const scene = useRef<HTMLDivElement>(null);
  const envelope = useRef<HTMLDivElement>(null);
  const flap = useRef<HTMLButtonElement>(null);
  const folded = useRef<HTMLButtonElement>(null);
  const ignoreClick = useRef(false);
  const guidingPaper = carrying || phase === "folding" || phase === "tucking";
  const facing = guidingPaper && (pose?.m33 ?? 1) < .6 ? null : pose;
  const reversed = (facing?.m33 ?? 1) < 0;
  const hasPaper = phase === "open" || phase === "pulled" || phase === "tucking";
  const broken = phase !== "sealed";

  useEffect(() => {
    if (!guidingPaper) return;
    turn.current = null;
    setTurning(false);
  }, [guidingPaper]);

  useEffect(() => {
    if (phase === "open" || phase === "pulled") folded.current?.focus({ preventScroll: true });
    if (phase === "returned") {
      const target = flap.current?.closest("[inert]") ? envelope.current : flap.current;
      target?.focus({ preventScroll: true });
    }
    if (phase !== "tucking") return;
    const surface = envelope.current;
    const box = surface?.getBoundingClientRect();
    if (box && (box.top < 30 || box.bottom > window.innerHeight)) {
      scene.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }

    let active = true;
    const animation = folded.current?.getAnimations().find((item) => "animationName" in item && item.animationName === "tuck-letter");
    function finish() {
      if (!active) return;
      onPhaseChange("returned");
    }

    if (animation) void animation.finished.then(finish, finish);
    else finish();
    return () => { active = false; };
  }, [onPhaseChange, phase]);

  function startTurn(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary || turn.current || guidingPaper) return;
    ignoreClick.current = false;
    if (event.target instanceof Element && event.target.closest(".mail-folded")) return;
    turn.current = {
      pointer: event.pointerId, x: event.clientX, y: event.clientY,
      width: event.currentTarget.clientWidth, base: latestPose.current ?? new DOMMatrixReadOnly(), turning: false,
    };
  }

  function aim(next: DOMMatrixReadOnly) {
    latestPose.current = next;
    setPose(next);
  }

  function followTurn(drag: Turn, x: number, y: number) {
    const dx = x - drag.x;
    const dy = y - drag.y;
    aim(turnPose(drag.base, dx, dy, 180 * Math.hypot(dx, dy) / (drag.width * .47)));
  }

  function moveTurn(event: PointerEvent<HTMLDivElement>) {
    const drag = turn.current;
    if (drag?.pointer !== event.pointerId) return;
    if (!drag.turning) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < .75) return;
      drag.turning = true;
      ignoreClick.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setTurning(true);
    }
    followTurn(drag, event.clientX, event.clientY);
  }

  function endTurn(event: PointerEvent<HTMLDivElement>) {
    const drag = turn.current;
    if (drag?.pointer !== event.pointerId) return;
    if (event.type === "lostpointercapture" && event.target !== event.currentTarget) return;
    turn.current = null;
    if (!drag.turning) return;
    if (event.type === "pointerup") followTurn(drag, event.clientX, event.clientY);
    setTurning(false);
  }

  function turnWithKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || guidingPaper || turn.current) return;
    const directions: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    aim(turnPose(latestPose.current ?? new DOMMatrixReadOnly(), ...direction, event.shiftKey ? 45 : 15));
  }

  function startPull(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || !event.isPrimary || pull.current || (phase !== "open" && phase !== "pulled")) return;
    pull.current = { pointer: event.pointerId, y: event.clientY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset.pulling = "";
  }

  function movePaper(event: PointerEvent<HTMLButtonElement>) {
    const drag = pull.current;
    if (drag?.pointer !== event.pointerId) return;
    const distance = event.clientY - drag.y;
    if (Math.abs(distance) > 8) drag.moved = true;
    const offset = phase === "open" ? Math.max(-112, Math.min(0, distance)) : Math.max(0, Math.min(112, distance));
    event.currentTarget.style.setProperty("--pull", `${offset}px`);
  }

  function endPull(event: PointerEvent<HTMLButtonElement>) {
    const drag = pull.current;
    if (drag?.pointer !== event.pointerId) return;
    pull.current = null;
    ignoreClick.current = drag.moved;
    event.currentTarget.style.removeProperty("--pull");
    delete event.currentTarget.dataset.pulling;
    if (event.type !== "pointerup") return;
    const distance = event.clientY - drag.y;
    if (phase === "open" && distance < -40) onPhaseChange("pulled");
    if (phase === "pulled" && distance > 40) {
      event.currentTarget.style.setProperty("--tuck-start", `${Math.min(112, distance)}px`);
      onPhaseChange("tucking");
    }
  }

  function suppressDragClick(event: MouseEvent<HTMLDivElement>) {
    if (event.detail === 0 || !ignoreClick.current) return;
    ignoreClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  const hint = reversed ? "Drag to turn the envelope another way." : {
    sealed: "Drag to turn the envelope. Break the wax seal to open it.",
    open: "Pull the letter up.",
    pulled: "Unfold it, or drag it back into the envelope.",
    returned: "Lift the flap to reopen it.",
    folding: "",
    tucking: "",
    unfolded: "",
  }[phase];

  return (
    <div className="mail-scene" ref={scene} data-over-pocket={overPocket}>
      <div className="mail-envelope" ref={envelope} role="group" tabIndex={0}
        aria-label={reversed ? "Envelope, reverse side" : `Envelope for ${recipient}`}
        aria-describedby={hint ? "mail-gesture mail-keys" : "mail-keys"} data-side={reversed ? "reverse" : "address"}
        data-turning={turning} data-broken={broken}
        onPointerDown={startTurn} onPointerMove={moveTurn} onPointerUp={endTurn} onPointerCancel={endTurn}
        onLostPointerCapture={endTurn}
        onPointerLeave={() => { if (!turn.current?.turning) turn.current = null; }}
        onClickCapture={suppressDragClick} onKeyDown={turnWithKeys}
      >
        <div className="mail-turntable" style={{ transform: facing?.toString() }}>
          <i className="mail-edge mail-edge--top" aria-hidden="true" />
          <i className="mail-edge mail-edge--right" aria-hidden="true" />
          <i className="mail-edge mail-edge--bottom" aria-hidden="true" />
          <i className="mail-edge mail-edge--left" aria-hidden="true" />
          <div className="mail-face mail-address-side" inert={reversed || phase === "tucking"} aria-hidden={reversed || phase === "tucking"}>
            <div className="mail-shell" aria-hidden="true" />
            <div className="mail-lining" aria-hidden="true" />
            <span className="mail-drop-slot" ref={dropSlot} aria-hidden="true" />
            {hasPaper && (
              <button className="mail-folded" type="button" ref={folded} disabled={phase === "tucking"}
                aria-label={phase === "pulled" ? "Unfold the paper" : "Pull the letter out"}
                onPointerDown={startPull} onPointerMove={movePaper} onPointerUp={endPull}
                onPointerCancel={endPull} onLostPointerCapture={endPull}
                onClick={() => onPhaseChange(phase === "open" ? "pulled" : "unfolded")}
              >
                <span className="mail-fold-mark" aria-hidden="true" />
                <span className="mail-fold-to" aria-hidden="true">A few words for you<span>✦</span></span>
                <span className="mail-paper-grab" aria-hidden="true" />
              </button>
            )}
            <div className="mail-pocket">
              <span className="mail-side mail-side--left" aria-hidden="true" />
              <span className="mail-side mail-side--right" aria-hidden="true" />
              <span className="mail-bottom" aria-hidden="true" />
              <p className="mail-address">For <strong>{recipient}</strong></p>
            </div>
            {broken && (
              <>
                <WaxImprint fragment="pocket" />
                <span className="mail-wax-crumbs" aria-hidden="true"><i /><i /></span>
              </>
            )}
            <div className="mail-lid" aria-hidden="true">
              <div className="mail-flap" />
              {broken && <WaxImprint fragment="lid" />}
            </div>
            {(phase === "sealed" || phase === "returned") && (
              <button className="mail-wax" data-broken={broken} ref={flap} type="button"
                aria-label={broken ? "Lift the flap" : "Break the wax seal"} onClick={() => {
                  if (!broken) onSealBreak();
                  onPhaseChange("open");
                }}>
                {!broken && <WaxImprint />}
              </button>
            )}
          </div>
          <div className="mail-face mail-reverse" aria-hidden={!reversed}>
            <span className="mail-reverse-crease" aria-hidden="true" />
            <span className="mail-reverse-star" aria-hidden="true">✧</span>
          </div>
        </div>
      </div>
      <p className="sr-only" id="mail-keys">Use the arrow keys to turn the envelope. Hold Shift for a larger turn.</p>
      {hint && <p className="mail-gesture" id="mail-gesture">{hint}</p>}
      {phase === "pulled" && !reversed && (
        <button className="text-button mail-return sr-only" onClick={() => onPhaseChange("tucking")}>Slip it back in</button>
      )}
    </div>
  );
}
