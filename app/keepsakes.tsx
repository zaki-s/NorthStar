"use client";

import { Flower2, Paperclip, Sparkle } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { YarnDoll, yarnDollPoster } from "./yarn-doll";
import type { Story } from "./story";
import "./keepsakes.css";

const beadColors = [
  { name: "cream", color: "#e8d2a4" },
  { name: "moss green", color: "#829469" },
  { name: "rose", color: "#c88a8a" },
  { name: "honey", color: "#d8a353" },
  { name: "terracotta", color: "#b76c50" },
  { name: "plum", color: "#92728c" },
];

export const starterBracelet = [0, 1, 3, 1, 2, 0, 4, 2, 1, 3, 1, 5];
const braceletKey = "north-star-bracelet";

export function readBracelet(): number[] {
  try {
    const saved = JSON.parse(localStorage.getItem(braceletKey) ?? "null");
    if (Array.isArray(saved) && saved.length === starterBracelet.length &&
        saved.every((bead) => Number.isInteger(bead) && bead >= 0 && bead < beadColors.length)) return saved;
  } catch {}
  return starterBracelet;
}

export function saveBracelet(pattern: number[]) {
  try {
    localStorage.setItem(braceletKey, JSON.stringify(pattern));
  } catch {}
}

export function BraceletLoop({ pattern, changeBead }: {
  pattern: number[];
  changeBead?: (position: number) => void;
}) {
  return (
    <span
      className="bracelet-loop"
      data-editable={Boolean(changeBead)}
      role={changeBead ? "group" : undefined}
      aria-label={changeBead ? "Bracelet beads" : undefined}
      aria-hidden={changeBead ? undefined : true}
    >
      {pattern.map((index, position) => {
        const bead = beadColors[index];
        const style = { "--angle": `${position * 360 / pattern.length}deg`, "--bead": bead.color } as CSSProperties;
        if (changeBead) {
          return (
            <button
              key={position}
              type="button"
              className="bead-spot"
              style={style}
              aria-label={`Bead ${position + 1}, ${bead.name}. Change colour.`}
              onClick={() => changeBead(position)}
            ><span className="bead-shape" key={index} /></button>
          );
        }

        return <span key={position} className="bead-spot" style={style}><span className="bead-shape" /></span>;
      })}
    </span>
  );
}

type KeepsakeProps = {
  variant: "bracelet" | "clip" | "beadbox" | "yarn" | "flower" | "seal";
  label: string;
  object: ReactNode;
  children: ReactNode;
};

function Keepsake({ variant, label, object, children }: KeepsakeProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={`keepsake keepsake--${variant}`} data-open={open}>
      <button className="keepsake-trigger" type="button" aria-label={label} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {object}
      </button>
      <div className="keepsake-content" id={id} hidden={!open}>{children}</div>
    </div>
  );
}

export function PostcardBracelet({ pattern }: { pattern: number[] }) {
  return (
    <Keepsake variant="bracelet" label="Look at the beaded bracelet" object={<BraceletLoop pattern={pattern} />}>
      <p>You found the bracelet. There’s a little box of beads in the playground if you want to make your own.</p>
    </Keepsake>
  );
}

export function PaperclipNote() {
  return (
    <Keepsake variant="clip" label="Lift the paperclip" object={<Paperclip size={27} strokeWidth={1.55} aria-hidden="true" />}>
      <p>A note in the margin. If you get stuck, I’d start by looking up.</p>
    </Keepsake>
  );
}

export function BraceletMaker({ pattern, onChange }: { pattern: number[]; onChange: (pattern: number[]) => void }) {
  function changeBead(position: number) {
    const next = pattern.map((color, index) => index === position ? (color + 1) % beadColors.length : color);
    onChange(next);
  }

  return (
    <Keepsake
      variant="beadbox"
      label="Open the bead box"
      object={<><span className="beadbox-grains" aria-hidden="true"><i/><i/><i/></span><span>Bead box</span></>}
    >
      <h2>Make a bracelet</h2>
      <p>Tap a bead to change its colour. Your bracelet will be waiting at the end.</p>
      <BraceletLoop pattern={pattern} changeBead={changeBead} />
      <button className="text-button" type="button" onClick={() => onChange(starterBracelet)}>Reset the beads</button>
    </Keepsake>
  );
}

const stitchCount = 7;

export function CrochetPocket({ notes }: { notes: Story["teddyNotes"] }) {
  const [stitches, setStitches] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const finished = stitches === stitchCount;

  useEffect(() => {
    if (finished) heading.current?.focus({ preventScroll: true });
  }, [finished]);

  return (
    <Keepsake
      variant="yarn"
      label={finished ? "Look at your teddy bear" : "Pick up the yarn"}
      object={finished
        ? <span className="yarn-keepsake-object"><span className="yarn-ball" aria-hidden="true"><i/><i/><i/></span><Image className="yarn-doll-token" src={yarnDollPoster} width={48} height={48} alt="" unoptimized /></span>
        : <span className="yarn-ball" aria-hidden="true"><i/><i/><i/></span>
      }
    >
      <h2 ref={heading} tabIndex={-1}>{finished ? "Your little teddy" : "A little crochet"}</h2>
      {!finished && <p>Pull another loop onto the hook to make a chain.</p>}
      <div className="crochet-work" data-finished={finished}>
        <div className="stitch-piece" aria-hidden="true">
          <span className="stitch-tail" />
          {Array.from({ length: stitches }, (_, index) => <span className="chain-stitch" key={index} />)}
          <span className="crochet-hook" />
        </div>
        {finished && <YarnDoll notes={notes} />}
      </div>
      {!finished && <>
        <div className="stitch-actions">
          <button className="text-button" type="button" onClick={() => setStitches((count) => Math.min(stitchCount, count + 1))}>Make a stitch</button>
          <button className="text-button" type="button" onClick={() => setStitches((count) => Math.max(0, count - 1))} disabled={!stitches}>Undo a stitch</button>
        </div>
        <p className="stitch-count" aria-live="polite">{stitches} of {stitchCount} stitches</p>
      </>}
    </Keepsake>
  );
}

export function PressedFlower() {
  return (
    <Keepsake variant="flower" label="Pick up the pressed flower" object={<Flower2 size={30} strokeWidth={1.45} aria-hidden="true" />}>
      <p>I’d have tucked an actual flower in here if a screen could hold one.</p>
    </Keepsake>
  );
}

export function WaxSeal({ pattern }: { pattern: number[] }) {
  return (
    <Keepsake variant="seal" label="Lift the wax seal" object={<Sparkle size={24} strokeWidth={1.4} aria-hidden="true" />}>
      <BraceletLoop pattern={pattern} />
      <p>A little bracelet to take with you.</p>
    </Keepsake>
  );
}
