"use client";

import { Compass, Heart, Sparkle } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { WaxSeal } from "./keepsakes";
import { LetterEnvelope, type LetterPhase } from "./letter-envelope";
import { LetterFold } from "./letter-fold";
import type { Story } from "./story";
import "./letter.css";

type PaperDrag = { pointer: number; x: number; y: number; scroll: number; moved: boolean };

function handwrittenDraft(text: string, strokeOffset = 0) {
  return text.split(/(~~[^~]+~~)/).map((piece, index) => index % 2 === 0 ? piece : (
    <del className="letter-strike" data-stroke={(strokeOffset + (index - 1) / 2) % 3} aria-hidden="true" key={index}>
      {piece.slice(2, -2)}
    </del>
  ));
}

export default function Letter({ letter, narration, bracelet, sealBroken, onSealBreak, onReturn, onMediaPlay }: Pick<Story, "letter" | "narration"> & {
  bracelet: number[];
  sealBroken: boolean;
  onSealBreak: () => void;
  onReturn: () => void;
  onMediaPlay: () => void;
}) {
  const [phase, setPhase] = useState<LetterPhase>(sealBroken ? "returned" : "sealed");
  const [finished, setFinished] = useState(false);
  const [carrying, setCarrying] = useState(false);
  const [overPocket, setOverPocket] = useState(false);
  const [returning, setReturning] = useState(false);
  const paper = useRef<HTMLElement>(null);
  const pocket = useRef<HTMLSpanElement>(null);
  const drag = useRef<PaperDrag | null>(null);
  const reading = phase === "unfolded" || phase === "folding";

  useEffect(() => {
    if (phase === "unfolded") paper.current?.focus({ preventScroll: true });
    if (phase === "returned") setReturning(false);
  }, [phase]);

  function putLetterBack() {
    setFinished(false);
    setReturning(true);
    setPhase("folding");
  }

  const tuckFoldedLetter = useCallback(() => setPhase("tucking"), []);

  function takePaper(event: PointerEvent<HTMLDivElement>) {
    if (phase !== "unfolded" || event.button !== 0 || !event.isPrimary || drag.current) return;
    if (event.target instanceof Element && event.target.closest("button, audio, a")) return;
    drag.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, scroll: window.scrollY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPocket(x: number, y: number) {
    const slot = pocket.current?.getBoundingClientRect();
    return Boolean(slot && x > slot.left - 34 && x < slot.right + 34 && y > slot.top - 25 && y < slot.bottom + 23);
  }

  function carryPaper(event: PointerEvent<HTMLDivElement>) {
    const grip = drag.current;
    if (grip?.pointer !== event.pointerId) return;
    const x = event.clientX - grip.x;
    const y = event.clientY - grip.y;
    if (!grip.moved) {
      if (Math.hypot(x, y) < 9) return;
      grip.moved = true;
      setCarrying(true);
    }
    const surface = paper.current;
    surface?.style.setProperty("--paper-x", `${x}px`);
    surface?.style.setProperty("--paper-y", `${y + window.scrollY - grip.scroll}px`);
    surface?.style.setProperty("--paper-tilt", `${Math.min(5, Math.max(-5, x / 27))}deg`);
    setOverPocket(Math.hypot(x, y) > 24 && onPocket(event.clientX, event.clientY));
  }

  function releasePaper(event: PointerEvent<HTMLDivElement>) {
    const grip = drag.current;
    if (grip?.pointer !== event.pointerId) return;
    drag.current = null;
    setCarrying(false);
    setOverPocket(false);
    const traveled = Math.hypot(event.clientX - grip.x, event.clientY - grip.y);
    if (event.type === "pointerup" && grip.moved && traveled > 24 && onPocket(event.clientX, event.clientY)) {
      putLetterBack();
      return;
    }
    paper.current?.style.removeProperty("--paper-x");
    paper.current?.style.removeProperty("--paper-y");
    paper.current?.style.removeProperty("--paper-tilt");
  }

  return (
    <section className="letter-stage" aria-labelledby="chapter-title">
      <div className="letter-heading">
        <p className="eyebrow"><Sparkle size={15} aria-hidden="true" /> A letter for you</p>
        <h1 id="chapter-title">North <em>Star.</em></h1>
      </div>

      <div className="letter-desk" data-phase={phase} data-returning={returning}>
        <LetterEnvelope recipient={letter.recipient} phase={phase} onPhaseChange={setPhase} onSealBreak={onSealBreak}
          dropSlot={pocket} carrying={carrying} overPocket={overPocket} />
        {reading && (
          <article className="letter-paper" ref={paper} tabIndex={-1} aria-label="The North Star letter" data-carrying={carrying}>
            <div className="letter-paper-head" onPointerDown={takePaper} onPointerMove={carryPaper}
              onPointerUp={releasePaper} onPointerCancel={releasePaper} onLostPointerCapture={releasePaper}>
              <div className="letter-stock" aria-hidden="true" />
              <p className="letter-tuck-hint">{overPocket ? "Let go to tuck it in." : "Drag this edge into the envelope."}</p>
              <button className="text-button mail-return sr-only" type="button" onClick={putLetterBack}>Put the letter back</button>
              <WaxSeal pattern={bracelet} />
              {narration && <audio controls preload="none" src={narration} onPlay={onMediaPlay} aria-label="Listen to the letter" />}
              <p className="greeting">{handwrittenDraft(letter.greeting)}</p>
            </div>
            <LetterFold onEndChange={setFinished} closing={phase === "folding"} onFolded={tuckFoldedLetter}>
              {letter.parts.map((part, index) => (
                <div className="letter-part" key={index}>
                  {index > 0 && <span className="letter-divider" aria-hidden="true">✦</span>}
                  {part.map((paragraph, line) => <p key={paragraph}>{handwrittenDraft(paragraph, line)}</p>)}
                </div>
              ))}
              <div className="letter-ending">
                <p className="letter-question">{handwrittenDraft(letter.question)}</p>
                <p className="letter-signoff">{letter.signoff} <Heart size={20} strokeWidth={1.3} aria-hidden="true" /></p>
              </div>
            </LetterFold>
          </article>
        )}
      </div>
      {phase === "unfolded" && finished && <button className="text-button back-to-welcome" onClick={onReturn}><Compass size={18} aria-hidden="true" /> Back to the beginning</button>}
    </section>
  );
}
