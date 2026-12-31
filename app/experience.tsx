"use client";

import Image from "next/image";
import {
  Check, CirclePause, Compass, Feather, Flower2, Gamepad2, Heart,
  Images, KeyRound, Moon, Sparkle, Wind,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import { Appreciation, Archive, Gateway, Interlude, Playground } from "./chapters";
import { FlowerTrail } from "./flower-trail";
import { GardenArrival } from "./garden-arrival";
import { PostcardBracelet, readBracelet, saveBracelet, starterBracelet } from "./keepsakes";
import Letter from "./letter";
import { Mixtape } from "./mixtape";
import type { Story } from "./story";
import "./chapter-motion.css";

const chapters = [
  { id: "welcome", label: "Welcome", icon: Compass },
  { id: "gateway", label: "Gateway", icon: KeyRound },
  { id: "playground", label: "Playground", icon: Gamepad2 },
  { id: "appreciation", label: "Appreciation", icon: Heart },
  { id: "memories", label: "Memories", icon: Images },
  { id: "interlude", label: "Interlude", icon: Moon },
  { id: "north-star", label: "North Star", icon: Feather },
] as const;

const progressKey = "north-star-progress";
const motionKey = "north-star-still";
const chapterEase = "cubic-bezier(.22,.72,.29,1)";

type ChapterChange = { index: number; cancel: () => void; finish?: () => void };

function readProgress() {
  try {
    const saved = Number(localStorage.getItem(progressKey));
    return Number.isInteger(saved) ? Math.max(0, Math.min(saved, chapters.length - 1)) : 0;
  } catch {
    return 0;
  }
}

function readChapter(unlocked: number) {
  const index = chapters.findIndex(({ id }) => `#${id}` === window.location.hash);
  return Math.max(0, Math.min(index, unlocked));
}

function Welcome({ welcome, bracelet, onStart }: Pick<Story, "welcome"> & { bracelet: number[]; onStart: () => void }) {
  const [secret, setSecret] = useState(-1);

  function tiltPostcard(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const art = event.currentTarget;
    const bounds = art.getBoundingClientRect();
    art.style.setProperty("--look-x", `${((event.clientX - bounds.left) / bounds.width - .5) * 13}deg`);
    art.style.setProperty("--look-y", `${((event.clientY - bounds.top) / bounds.height - .5) * -11}deg`);
  }

  return (
    <section className="welcome stage" aria-labelledby="chapter-title">
      <div className="welcome-copy">
        <p className="welcome-hello">Hey, you.</p>
        <h1 id="chapter-title">A little world<br /><em>for you.</em></h1>
        <p className="lead">{welcome.introduction}</p>
        <button className="primary-button welcome-button" onClick={onStart}>
          Start exploring
        </button>
        <p className="welcome-aside"><Heart size={14} aria-hidden="true" /> Take it at your own pace.</p>
      </div>

      <div className="welcome-art" onPointerMove={tiltPostcard} onPointerLeave={(event) => {
        event.currentTarget.style.removeProperty("--look-x");
        event.currentTarget.style.removeProperty("--look-y");
      }}>
        <div className="postcard-orbit" aria-hidden="true" />
        <span className="art-diamond" aria-hidden="true">✧</span>
        <span className="art-cross" aria-hidden="true">✦</span>
        <span className="art-dot" aria-hidden="true" />
        <div className="postcard-backing" aria-hidden="true" />
        <figure className="postcard">
          <span className="paper-tape" aria-hidden="true" />
          <Image
            src="/media/takethelongway-memory.jpg"
            width={800}
            height={1000}
            preload
            unoptimized
            alt="Terry walking through a shop with a bag"
          />
          <figcaption>take the long way <span aria-hidden="true">♡</span></figcaption>
        </figure>
        <PostcardBracelet pattern={bracelet} />
        <div className="flower-sticker" aria-hidden="true"><Flower2 size={38} strokeWidth={1.35} /></div>
        <button
          className="secret-star"
          aria-label="Find a little note"
          onClick={() => setSecret((previous) => (previous + 1) % welcome.secretNotes.length)}
        ><Sparkle fill="currentColor" size={43} strokeWidth={1.15} /></button>
        <div className="secret-message" aria-live="polite">
          {secret >= 0 && <p key={secret}>{welcome.secretNotes[secret]}</p>}
        </div>
      </div>
    </section>
  );
}

export default function Experience({ story, fromGarden }: { story: Story; fromGarden: boolean }) {
  const [active, setActive] = useState(0);
  const [unlocked, setUnlocked] = useState(0);
  const [still, setStill] = useState(false);
  const [bracelet, setBracelet] = useState(starterBracelet);
  const [sealBroken, setSealBroken] = useState(false);
  const [ready, setReady] = useState(false);
  const [hasNavigated, setHasNavigated] = useState(fromGarden);
  const audio = useRef<HTMLAudioElement>(null);
  const trackPlayer = useRef<((src: string, loopOne?: boolean) => void) | null>(null);
  const experience = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLElement>(null);
  const highestUnlocked = useRef(0);
  const visibleChapter = useRef(0);
  const chapterChange = useRef<ChapterChange | null>(null);
  const registerTrackPlayer = useCallback((player: ((src: string, loopOne?: boolean) => void) | null) => {
    trackPlayer.current = player;
  }, []);

  const showChapter = useCallback((index: number) => {
    const previous = chapterChange.current;
    if (index === (previous?.index ?? visibleChapter.current)) return;
    const change: ChapterChange = { index, cancel: () => {} };
    chapterChange.current = change;
    previous?.cancel();

    const page = document.documentElement;
    const stage = main.current;
    const distance = index > visibleChapter.current ? 12 : -12;

    function commit() {
      if (chapterChange.current !== change || visibleChapter.current === index) return false;
      flushSync(() => {
        visibleChapter.current = index;
        setActive(index);
        setHasNavigated(true);
      });
      stage?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      return true;
    }

    function finish() {
      if (chapterChange.current !== change) return;
      chapterChange.current = null;
      delete page.dataset.journeyTransition;
    }

    change.finish = () => {
      change.cancel();
      commit();
      finish();
    };

    if (index === visibleChapter.current || !stage?.animate || experience.current?.dataset.still === "true" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches || document.visibilityState !== "visible") {
      change.finish();
      return;
    }

    if (typeof document.startViewTransition === "function") {
      page.dataset.journeyTransition = "blend";
      let arriving: Animation | undefined;
      const transition = document.startViewTransition(() => {
        if (!commit()) return;
        arriving = stage.animate([{ translate: `${distance}px 0` }, { translate: "0 0" }], {
          duration: 490, easing: chapterEase,
        });
      });
      change.cancel = () => { transition.skipTransition(); arriving?.cancel(); };
      void transition.ready.catch(() => {});
      void transition.finished.then(finish, finish);
      return;
    }

    page.dataset.journeyTransition = "fade";
    let animation = stage.animate(
      [{ opacity: 1, translate: "0 0" }, { opacity: .08, translate: `${-distance / 2}px 0` }],
      { duration: 135, easing: "ease-in", fill: "forwards" },
    );
    change.cancel = () => animation.cancel();
    void animation.finished.then(() => {
      if (!commit()) return;
      animation.cancel();
      animation = stage.animate(
        [{ opacity: .08, translate: `${distance}px 0` }, { opacity: 1, translate: "0 0" }],
        { duration: 340, easing: chapterEase },
      );
      void animation.finished.then(finish, finish);
    }, finish);
  }, []);

  useEffect(() => {
    highestUnlocked.current = readProgress();
    visibleChapter.current = readChapter(highestUnlocked.current);
    setUnlocked(highestUnlocked.current);
    setActive(visibleChapter.current);
    setBracelet(readBracelet());
    try {
      setStill(localStorage.getItem(motionKey) === "true");
    } catch {}
    setReady(true);

    const scrollRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    function onHistory() {
      showChapter(readChapter(highestUnlocked.current));
    }

    function onStorage(event: StorageEvent) {
      if (event.key !== progressKey) return;
      const progress = readProgress();
      if (progress > highestUnlocked.current) {
        highestUnlocked.current = progress;
        setUnlocked(progress);
      }
    }

    window.addEventListener("popstate", onHistory);
    window.addEventListener("hashchange", onHistory);
    window.addEventListener("storage", onStorage);
    return () => {
      const moving = chapterChange.current;
      chapterChange.current = null;
      moving?.cancel();
      delete document.documentElement.dataset.journeyTransition;
      window.history.scrollRestoration = scrollRestoration;
      window.removeEventListener("popstate", onHistory);
      window.removeEventListener("hashchange", onHistory);
      window.removeEventListener("storage", onStorage);
    };
  }, [showChapter]);

  function goTo(index: number, advanceFrom?: number) {
    if (advanceFrom === active && index === active + 1 && index > highestUnlocked.current) {
      const progress = Math.max(index, readProgress());
      highestUnlocked.current = progress;
      setUnlocked(progress);
      try {
        localStorage.setItem(progressKey, String(progress));
      } catch {}
    }
    if (index > highestUnlocked.current || index === (chapterChange.current?.index ?? visibleChapter.current)) return;
    window.history.pushState(null, "", `#${chapters[index].id}`);
    showChapter(index);
  }

  function toggleMotion() {
    const next = !still;
    if (next) chapterChange.current?.finish?.();
    setStill(next);
    try {
      localStorage.setItem(motionKey, String(next));
    } catch {}
  }

  function changeBracelet(pattern: number[]) {
    setBracelet(pattern);
    saveBracelet(pattern);
  }

  const content = [
    <Welcome key="welcome" welcome={story.welcome} bracelet={bracelet} onStart={() => goTo(1, 0)} />,
    <Gateway key="gateway" questions={story.questions} onComplete={() => goTo(2, 1)}
      onPlayTrack={(src) => trackPlayer.current?.(src)} />,
    <Playground key="playground" thisOrThat={story.thisOrThat} mysteryNotes={story.mysteryNotes} bracelet={bracelet} onBraceletChange={changeBracelet} onContinue={() => goTo(3, 2)} />,
    <Appreciation key="appreciation" appreciation={story.appreciation} teddyNotes={story.teddyNotes} onContinue={() => goTo(4, 3)} />,
    <Archive key="memories" memories={story.memories} onContinue={() => goTo(5, 4)} onMediaPlay={() => audio.current?.pause()} />,
    <Interlude key="interlude" onContinue={() => goTo(6, 5)} />,
    <Letter key="north-star" letter={story.letter} narration={story.narration} bracelet={bracelet}
      sealBroken={sealBroken} onSealBreak={() => {
        setSealBroken(true);
        const happyTrack = story.mixtapeTracks.find(({ title }) => title.toLowerCase() === "happy");
        if (happyTrack) trackPlayer.current?.(happyTrack.src, true);
      }} onReturn={() => goTo(0)} onMediaPlay={() => audio.current?.pause()} />,
  ];

  return (
    <div className="experience" ref={experience} data-chapter={chapters[active].id} data-still={still} data-navigated={hasNavigated}>
      <div className="chapter-light" aria-hidden="true" />
      {fromGarden && <GardenArrival stage={main} />}
      <FlowerTrail still={still} />
      <header className="site-header">
        <div className="header-inner">
          <div className="site-controls">
            <Mixtape mixtapeTracks={story.mixtapeTracks} audio={audio} registerTrackPlayer={registerTrackPlayer} />
            <button
              className="motion-control"
              aria-label="Reduce motion"
              aria-pressed={still}
              title={still ? "Restore motion preferences" : "Reduce motion"}
              onClick={toggleMotion}
            >
              {still ? <CirclePause size={17} aria-hidden="true" /> : <Wind size={17} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <main id="main" className="main-content" ref={main} tabIndex={-1} aria-labelledby="chapter-title">
        {content[active]}
      </main>

      <div className="journey">
        <div className="journey-heading">
          <span><Sparkle size={14} aria-hidden="true" /> The journey</span>
          <span className="journey-count">{String(active + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}</span>
        </div>
        <nav aria-label="Story chapters">
          <ol className="chapter-list">
            {chapters.map(({ id, label, icon: Icon }, index) => (
              <li key={id}>
                <button
                  className="chapter-link"
                  aria-current={active === index ? "step" : undefined}
                  aria-label={label}
                  disabled={index > unlocked}
                  onClick={() => goTo(index)}
                >
                  <span className="chapter-dot" aria-hidden="true">
                    {index < unlocked && active !== index ? <Check size={15} /> : <Icon size={15} />}
                  </span>
                  <span>{label}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
      <footer className="site-footer">
        <p>Designed &amp; built by the1</p>
      </footer>
      <div className="sr-only" role="status">
        {ready && `Chapter ${active + 1} of ${chapters.length}, ${chapters[active].label}`}
      </div>
    </div>
  );
}
