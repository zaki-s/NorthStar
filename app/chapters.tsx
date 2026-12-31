"use client";

import {
  Check, CircleHelp, Flower2, Gift,
  Heart, Leaf, Moon, RotateCcw, Sparkle, Sun,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BraceletMaker, CrochetPocket, PaperclipNote } from "./keepsakes";
import { MemoryWall } from "./memory-wall";
import { PaperStack } from "./paper-stack";
import type { Story } from "./story";

type ContinueProps = { onContinue: () => void };
type MediaProps = { onMediaPlay: () => void };

function AnswerVideoOverlay({ src, onClose }: { src: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const popup = dialog.current;
    if (!popup) return;
    popup.showModal();
    return () => {
      if (popup.open) popup.close();
    };
  }, []);

  return (
    <dialog
      className="answer-video-overlay"
      ref={dialog}
      aria-label="A video for this answer"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <button className="answer-video-close" type="button" aria-label="Close video" onClick={onClose}>×</button>
      <video src={src} controls autoPlay playsInline preload="metadata" aria-label="A video for this answer" />
    </dialog>
  );
}

function ChapterIntro({ name, title, accent, description }: {
  name: string;
  title: string;
  accent: string;
  description: string;
}) {
  return (
    <div className="chapter-intro">
      <p className="eyebrow">{name}</p>
      <h1 id="chapter-title">{title}<br /><em>{accent}</em></h1>
      <p className="lead">{description}</p>
    </div>
  );
}

export function Gateway({ questions, onComplete, onPlayTrack }: Pick<Story, "questions"> & {
  onComplete: () => void;
  onPlayTrack: (src: string) => void;
}) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [videoOpen, setVideoOpen] = useState(false);
  const questionTitle = useRef<HTMLHeadingElement>(null);
  const item = questions[index];
  const complete = !item;
  const correct = Boolean(item && selected !== null && (item.anyAnswerCorrect || selected === item.answer));

  useEffect(() => {
    if (index > 0 && !complete) questionTitle.current?.focus({ preventScroll: true });
  }, [index, complete]);

  function questionSheet(offset: number) {
    const question = questions[offset];
    if (!question) return;
    const current = offset === index;
    return {
      id: offset,
      content: (
        <div className="question-paper">
          <PaperclipNote />
          <div className="paper-meta">
            <span>Question {offset + 1} of {questions.length}</span>
            <div className="question-progress" aria-hidden="true">
              {questions.map(({ question }, row) => <i key={question} data-filled={row <= offset} />)}
            </div>
          </div>
          <h2 ref={current ? questionTitle : undefined} tabIndex={-1}>{question.question}</h2>
          <div className="answers" role="group" aria-label="Choose your answer">
            {question.choices.map((choice, position) => {
              const chosen = current && position === selected;
              return (
                <button type="button" key={choice} className="answer" aria-disabled={current && correct}
                  data-result={chosen ? (correct ? "correct" : "wrong") : undefined}
                  onClick={() => {
                    if (!current || correct) return;
                    setSelected(position);
                    setVideoOpen(position === question.videoAnswer);
                    if ((question.anyAnswerCorrect || position === question.answer) && question.playTrack) {
                      onPlayTrack(question.playTrack);
                    }
                  }}>
                  <span className="answer-letter" aria-hidden="true">{String.fromCharCode(65 + position)}</span>
                  {choice}
                  {chosen && correct && <Check className="answer-check" size={18} aria-hidden="true" />}
                </button>
              );
            })}
          </div>
          <p className="answer-feedback" aria-live="polite">
            {current && selected !== null && (
              question.responses?.[selected] ?? (correct ? question.right : question.wrong)
            )}
          </p>
          {current && selected === question.videoAnswer && question.video && !videoOpen && (
            <button className="druski-replay" type="button" onClick={() => setVideoOpen(true)}>
              You want to watch Druski again???
            </button>
          )}
          {current && selected === question.videoAnswer && question.video && videoOpen && (
            <AnswerVideoOverlay src={question.video} onClose={() => setVideoOpen(false)} />
          )}
        </div>
      ),
    };
  }

  return (
    <section className="stage paper-chapter" aria-labelledby="chapter-title">
      <div className="paper-chapter-copy">
        <ChapterIntro name="The gateway" title="First, a few" accent="questions."
          description="Answer each question, then slide its sheet onto the clipboard. Easy peasy... Japanesey!!!" />
        <div className="gateway-continue-slot">
          {complete && <button className="primary-button chapter-continue" onClick={onComplete}>Unlock the playground</button>}
        </div>
      </div>
      <div className="paper-chapter-content">
        <PaperStack
          variant="questions"
          front={questionSheet(index)}
          underneath={questionSheet(index + 1)}
          filed={questions.slice(0, index).map((question, offset) => ({
            id: offset, title: question.question,
            lines: question.choices.map((choice, choiceIndex) => ({ text: choice, marked: choiceIndex === question.answer })),
            note: question.right,
          }))}
          canFile={correct}
          fileLabel={index === questions.length - 1 ? "File the last sheet" : "Next question"}
          continueLabel="Unlock the playground"
          continueInMenu={false}
          onFile={() => { setIndex((previous) => previous + 1); setSelected(null); setVideoOpen(false); }}
          onReplay={() => {
            setIndex(0);
            setSelected(null);
            setVideoOpen(false);
            requestAnimationFrame(() => questionTitle.current?.focus({ preventScroll: true }));
          }}
          onContinue={onComplete}
        />
      </div>
    </section>
  );
}

const patterns = [
  { name: "flower", Icon: Flower2 },
  { name: "moon", Icon: Moon },
  { name: "leaf", Icon: Leaf },
  { name: "sun", Icon: Sun },
];

function shuffledDeck() {
  const cards = [...patterns, ...patterns].map((pattern, id) => ({ ...pattern, id }));
  for (let index = cards.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [cards[index], cards[other]] = [cards[other], cards[index]];
  }
  return cards;
}

function MatchingGame() {
  const [deck, setDeck] = useState(shuffledDeck);
  const [revealed, setRevealed] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [turns, setTurns] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function flip(index: number) {
    if (revealed.length >= 2 || revealed.includes(index) || matched.includes(deck[index].name)) return;
    if (revealed.length === 0) {
      setRevealed([index]);
      return;
    }

    const first = revealed[0];
    setTurns(turns + 1);
    if (deck[first].name === deck[index].name) {
      setMatched([...matched, deck[index].name]);
      setRevealed([]);
    } else {
      setRevealed([first, index]);
      timer.current = setTimeout(() => {
        setRevealed([]);
        timer.current = null;
      }, 850);
    }
  }

  function reset() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setDeck(shuffledDeck());
    setRevealed([]);
    setMatched([]);
    setTurns(0);
  }

  return (
    <>
      <p className="activity-instructions">Turn over two tiles to find a pair.</p>
      <div className="match-grid" role="group" aria-label="Matching tiles">
        {deck.map(({ name, Icon, id }, index) => {
          const found = matched.includes(name);
          const visible = found || revealed.includes(index);
          return (
            <button
              key={id}
              className="match-tile"
              data-visible={visible}
              data-matched={found}
              aria-label={visible ? `Tile ${index + 1}, ${name}${found ? ", matched" : ""}` : `Turn over tile ${index + 1}`}
              aria-disabled={visible || revealed.length >= 2}
              onClick={() => flip(index)}
            >
              <span className="match-card" aria-hidden="true">
                <span className="match-face match-cover"><Sparkle size={24} strokeWidth={1.3} /></span>
                <span className="match-face match-reveal"><Icon size={32} strokeWidth={1.45} /></span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="match-summary">
        <p aria-live="polite">{matched.length === patterns.length ? `All pairs found in ${turns} turns!` : `${matched.length} of ${patterns.length} pairs found`}</p>
        <button className="text-button" onClick={reset}><RotateCcw size={15} aria-hidden="true" /> Shuffle</button>
      </div>
    </>
  );
}

function ThisOrThatGame({ thisOrThat }: Pick<Story, "thisOrThat">) {
  const [round, setRound] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const entry = thisOrThat[round];
  const qRef = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);

  useEffect(() => {
    if (moveFocus.current) qRef.current?.focus();
  }, [round]);

  function next() {
    moveFocus.current = true;
    setRound((round + 1) % thisOrThat.length);
    setChoice(null);
  }

  return (
    <div className="this-or-that">
      <h2 ref={qRef} tabIndex={-1}>{entry.question}</h2>
      <div className="either-choices">
        {entry.choices.map((label, index) => (
          <button className="either-choice" key={label} aria-pressed={choice === index} onClick={() => setChoice(index)}>
            {index === 0 ? <Leaf size={25} aria-hidden="true" /> : <Sun size={25} aria-hidden="true" />}
            {label}
          </button>
        ))}
      </div>
      <p aria-live="polite">{choice !== null && entry.replies[choice]}</p>
      {choice !== null && <button className="text-button" onClick={next}>
        {round === thisOrThat.length - 1 ? "Play again" : "Another one"}
      </button>}
    </div>
  );
}

function MysteryDrawer({ mysteryNotes }: Pick<Story, "mysteryNotes">) {
  const [open, setOpen] = useState(-1);
  return (
    <div className="mystery-drawer">
      <p className="activity-instructions">Pick a drawer and see what’s tucked inside.</p>
      <div className="drawers">
        {mysteryNotes.map((note, index) => (
          <div className="drawer" key={note} data-open={open === index}>
            <button
              aria-expanded={open === index}
              aria-controls={`drawer-${index}`}
              onClick={() => setOpen(open === index ? -1 : index)}
            ><Gift size={19} aria-hidden="true" /> Drawer {index + 1}</button>
            <div className="drawer-reveal" id={`drawer-${index}`} aria-hidden={open !== index}>
              <div><p>{note}</p></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const activities = [
  { label: "Matching pairs", Icon: Flower2 },
  { label: "This or that", Icon: CircleHelp },
  { label: "Mystery drawer", Icon: Gift },
];

export function Playground({ thisOrThat, mysteryNotes, bracelet, onBraceletChange, onContinue }: ContinueProps & Pick<Story, "thisOrThat" | "mysteryNotes"> & {
  bracelet: number[];
  onBraceletChange: (pattern: number[]) => void;
}) {
  const [selected, setSelected] = useState(0);
  const panels = [<MatchingGame key="match" />, <ThisOrThatGame key="choices" thisOrThat={thisOrThat} />, <MysteryDrawer key="drawers" mysteryNotes={mysteryNotes} />];

  return (
    <section className="stage split-stage" aria-labelledby="chapter-title">
      <div>
        <ChapterIntro name="The playground" title="Room to" accent="play." description="Flip a tile, pick a side, or open a drawer. Stay as long as you like." />
        <button className="primary-button chapter-continue" onClick={onContinue}>Visit the appreciation room</button>
      </div>
      <div className="activity-paper">
        <div className="activity-picker" role="group" aria-label="Choose an activity">
          {activities.map(({ label, Icon }, index) => (
            <button key={label} aria-pressed={index === selected} onClick={() => setSelected(index)}>
              <Icon size={17} aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
        {activities.map(({ label }, index) => (
          <div key={label} className="activity-panel" hidden={index !== selected}>{panels[index]}</div>
        ))}
        <BraceletMaker pattern={bracelet} onChange={onBraceletChange} />
      </div>
    </section>
  );
}

function NotePage({ note }: { note: Story["appreciation"][number] }) {
  return (
    <div className="note-paper">
      <Heart size={25} strokeWidth={1.35} aria-hidden="true" />
      <h2>{note.title}</h2>
      <p>{note.text}</p>
    </div>
  );
}

export function Appreciation({ appreciation, teddyNotes, onContinue }: ContinueProps & Pick<Story, "appreciation" | "teddyNotes">) {
  const [selected, setSelected] = useState(0);
  const [queued, setQueued] = useState<number | null>(null);
  const [filed, setFiled] = useState<number[]>([]);
  const remaining = appreciation.map((_, index) => index).filter((index) => !filed.includes(index));
  const current = remaining.includes(selected) ? selected : remaining[0];
  const other = remaining.filter((index) => index !== current);
  const next = queued !== null && other.includes(queued) ? queued : other.find((index) => index > current) ?? other[0];
  const complete = current === undefined;

  function noteSheet(index?: number) {
    if (index === undefined || !appreciation[index]) return;
    return { id: index, content: <div aria-live="polite" aria-atomic="true"><NotePage note={appreciation[index]} /></div> };
  }

  function fileNote() {
    if (complete) return;
    setFiled((previous) => [...previous, current]);
    setSelected(next ?? 0);
    setQueued(null);
  }

  return (
    <section className="stage paper-chapter appreciation-stage" aria-labelledby="chapter-title">
      {complete ? <h1 id="chapter-title" className="sr-only">The appreciation room</h1> : (
        <div className="paper-chapter-copy">
          <ChapterIntro name="The appreciation room" title="Things I" accent="appreciate."
            description="A few notes about you. Leave each one on the clipboard when you’re done." />
          <button className="primary-button chapter-continue" onClick={onContinue}>
            Open the memory archive
          </button>
        </div>
      )}
      <div className="paper-chapter-content note-stack">
        <PaperStack
          variant="notes"
          front={noteSheet(current)}
          underneath={noteSheet(next)}
          filed={filed.map((id) => ({ id, title: appreciation[id].title, note: appreciation[id].text }))}
          canFile={!complete}
          fileLabel={next === undefined ? "File the last note" : queued === null ? "Next note" : `Move on to ${appreciation[next].title}`}
          continueLabel="Open the memory archive"
          onFile={fileNote}
          onReplay={() => { setFiled([]); setSelected(0); setQueued(null); }}
          onContinue={onContinue}
          indexTabs={remaining.length > 1 && (
            <div className="note-picker" role="group" aria-label="Choose the next appreciation note">
              {remaining.map((index) => (
                <button key={index} type="button" aria-current={current === index ? "true" : undefined}
                  aria-pressed={queued === index} onClick={() => setQueued(index === current ? null : index)}>
                  {appreciation[index].title}
                </button>
              ))}
            </div>
          )}
        />
        <div hidden={complete}><CrochetPocket notes={teddyNotes} /></div>
      </div>
    </section>
  );
}

export function Archive({ memories, onContinue, onMediaPlay }: ContinueProps & MediaProps & Pick<Story, "memories">) {
  return (
    <section className="stage archive-stage" aria-labelledby="chapter-title">
      <div className="archive-intro">
        <ChapterIntro name="The memory archive" title="Small things" accent="worth keeping." description="Turn a photo over to read the story behind it. Drag the photos around or stack them in a pile, whichever fits you Terry
        " />
      </div>
      <MemoryWall memories={memories} onMediaPlay={onMediaPlay} />
      <button className="primary-button archive-continue" onClick={onContinue}>Take a quiet moment</button>
    </section>
  );
}

export function Interlude({ onContinue }: ContinueProps) {
  const [lit, setLit] = useState(false);

  return (
    <section className="stage interlude-stage" aria-labelledby="chapter-title">
      <div className="constellation" data-lit={lit}>
        <i aria-hidden="true"/><i aria-hidden="true"/><i aria-hidden="true"/><i aria-hidden="true"/>
        <i aria-hidden="true"/><i aria-hidden="true"/><i aria-hidden="true"/>
        <button className="constellation-star" type="button" aria-label="Light the constellation" aria-pressed={lit} onClick={() => setLit(!lit)}>
          <Sparkle size={78} strokeWidth={0.8} aria-hidden="true" />
        </button>
      </div>
      <p className="eyebrow"><Moon size={15} aria-hidden="true" /> The interlude</p>
      {lit && <p className="constellation-note" role="status">You can stay here a little longer.</p>}
      <h1 id="chapter-title">A quiet <em>moment.</em></h1>
      <p className="lead">Take a breath. There’s a little more I wanted to say, and it’s here whenever you’re ready.</p>
      <button className="primary-button" onClick={onContinue}>Open the letter</button>
    </section>
  );
}

