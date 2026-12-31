"use client";

import { CassetteTape, Pause, Play, Repeat, Repeat1, Shuffle, X } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { useMixtapeFade } from "./mixtape-fade";
import type { Story } from "./story";
import "./mixtape.css";

function formatTime(seconds: number) {
  const rounded = Math.floor(seconds);
  return `${Math.floor(rounded / 60)}:${String(rounded % 60).padStart(2, "0")}`;
}

type RepeatMode = "off" | "all" | "one";
const fadeFloor = .05;

function shuffledTracks(count: number, from: number, newRound: boolean) {
  const order = Array.from({ length: count }, (_, index) => index).filter(index => newRound || index !== from);
  for (let end = order.length - 1; end > 0; end--) {
    const next = Math.floor(Math.random() * (end + 1));
    [order[end], order[next]] = [order[next], order[end]];
  }
  if (order.length > 1 && order[0] === from) [order[0], order[1]] = [order[1], order[0]];
  return order;
}

function Cassette({ title, playing }: { title: string; playing: boolean }) {
  return (
    <div className="cassette" data-playing={playing} aria-hidden="true">
      <div className="cassette-label">
        <span className="cassette-side">A</span>
        <span className="cassette-title" key={title}>{title}</span>
        <div className="cassette-window">
          <i className="cassette-reel" />
          <span className="cassette-tape" />
          <i className="cassette-reel" />
        </div>
      </div>
      <div className="cassette-base"><i/><i/><i/></div>
      <i className="cassette-screw" /><i className="cassette-screw" />
      <i className="cassette-screw" /><i className="cassette-screw" />
    </div>
  );
}

export function Mixtape({ mixtapeTracks, audio, registerTrackPlayer }: Pick<Story, "mixtapeTracks"> & {
  audio: RefObject<HTMLAudioElement | null>;
  registerTrackPlayer: (player: ((src: string, loopOne?: boolean) => void) | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const [duration, setDuration] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>("off");
  const shuffleOrder = useRef<number[] | null>(null);
  const fadingIn = useRef(false);
  const fadingOut = useRef(false);
  const currentTrack = useRef(0);
  const playRequest = useRef(0);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const track = mixtapeTracks[selected];
  const { prepare, fade } = useMixtapeFade(audio);

  useEffect(() => {
    if (!open) return;
    playButton.current?.focus({ preventScroll: true });

    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }

    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  async function play(index: number) {
    const player = audio.current;
    if (!player) return;
    const request = ++playRequest.current;
    setError(false);
    prepare(player);

    if (currentTrack.current !== index) {
      currentTrack.current = index;
      player.pause();
      fadingOut.current = false;
      fadingIn.current = true;
      fade(player, fadeFloor);
      player.src = mixtapeTracks[index].src;
      setSelected(index);
      setDuration(0);
      setElapsed(0);
    } else if (player.error) {
      player.load();
    }

    try {
      await player.play();
      if (request === playRequest.current && fadingIn.current) {
        fadingIn.current = false;
        fade(player, 1, .32);
      }
    } catch (failure) {
      const aborted = failure instanceof DOMException && failure.name === "AbortError";
      if (request === playRequest.current && !aborted) setError(true);
    }
  }

  useEffect(() => {
    registerTrackPlayer((src, loopOne) => {
      if (loopOne !== undefined) {
        setRepeat(loopOne ? "one" : "off");
        if (audio.current) audio.current.loop = loopOne;
      }
      const index = mixtapeTracks.findIndex((item) => item.src === src);
      if (index >= 0) void play(index);
    });
    return () => registerTrackPlayer(null);
  }, [mixtapeTracks, registerTrackPlayer]);

  function selectTrack(index: number) {
    if (index !== currentTrack.current || audio.current?.ended) shuffleOrder.current = null;
    void play(index);
  }

  function togglePlayback() {
    const player = audio.current;
    if (!player) return;
    if (player.paused) {
      if (player.ended) shuffleOrder.current = null;
      void play(currentTrack.current);
    } else {
      playRequest.current += 1;
      player.pause();
    }
  }

  function clearFadeOut(player: HTMLAudioElement) {
    if (!fadingOut.current) return;
    fadingOut.current = false;
    fade(player, 1);
  }

  function toggleShuffle() {
    shuffleOrder.current = null;
    if (audio.current) clearFadeOut(audio.current);
    setShuffle(!shuffle);
  }

  function toggleRepeat(mode: Exclude<RepeatMode, "off">) {
    if (audio.current) clearFadeOut(audio.current);
    setRepeat(repeat === mode ? "off" : mode);
  }

  function finishTrack(player: HTMLAudioElement) {
    if (!player.ended) return;
    setPlaying(false);
    const current = currentTrack.current;
    let next: number | undefined;
    if (repeat !== "one" && shuffle) {
      shuffleOrder.current ??= shuffledTracks(mixtapeTracks.length, current, false);
      if (!shuffleOrder.current.length && repeat === "all") {
        shuffleOrder.current = shuffledTracks(mixtapeTracks.length, current, true);
      }
      next = shuffleOrder.current.shift();
    } else if (repeat === "all") {
      next = (current + 1) % mixtapeTracks.length;
    }
    if (next === undefined || next === current) clearFadeOut(player);
    if (next !== undefined) void play(next);
  }

  function syncTime(player: HTMLAudioElement) {
    setElapsed(player.currentTime);
    setDuration(Number.isFinite(player.duration) ? player.duration : 0);
    const queued = shuffleOrder.current?.length ?? mixtapeTracks.length - 1;
    const willChange = repeat !== "one" && mixtapeTracks.length > 1 &&
      (repeat === "all" || (shuffle && queued > 0));
    const remaining = (player.duration - player.currentTime) / player.playbackRate;
    if (willChange && !player.paused && remaining > 0 && remaining <= .42) {
      if (!fadingOut.current && !fadingIn.current) {
        fadingOut.current = true;
        fade(player, fadeFloor, remaining);
      }
    } else if (!player.ended) {
      clearFadeOut(player);
    }
  }

  return (
    <div className="mixtape" ref={root}>
      <button
        className="sound-control"
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="mixtape-panel"
        aria-label="Music"
        ref={trigger}
      >
        <CassetteTape size={18} aria-hidden="true" />
        <span>Music</span>
        {playing && <span className="music-light" title="Music is playing" />}
      </button>

      {open && (
        <section id="mixtape-panel" className="mixtape-panel" role="region" aria-labelledby="mixtape-title">
          <div className="mixtape-heading">
            <h2 id="mixtape-title">The mixtape</h2>
            <button className="mixtape-close" type="button" aria-label="Close mixtape" onClick={() => {
              setOpen(false);
              trigger.current?.focus();
            }}><X size={19} aria-hidden="true" /></button>
          </div>

          <Cassette title={track.title} playing={playing} />

          <div className="mixtape-transport">
            <button
              className="tape-play"
              type="button"
              aria-label={`${playing ? "Pause" : "Play"} ${track.title}`}
              onClick={togglePlayback}
              ref={playButton}
            >{playing ? <Pause size={19} fill="currentColor" aria-hidden="true" /> : <Play size={19} fill="currentColor" aria-hidden="true" />}</button>
            <div className="tape-position">
              <input
                type="range"
                aria-label="Playback position"
                aria-valuetext={`${formatTime(elapsed)} of ${formatTime(duration)}`}
                min={0}
                max={duration || 1}
                step="any"
                value={Math.min(elapsed, duration)}
                disabled={duration === 0}
                onChange={(event) => {
                  const player = audio.current;
                  if (!player) return;
                  player.currentTime = event.currentTarget.valueAsNumber;
                  syncTime(player);
                }}
              />
              <div className="tape-times" aria-hidden="true"><span>{formatTime(elapsed)}</span><span>{formatTime(duration)}</span></div>
            </div>
          </div>

          <div className="tape-modes" role="group" aria-label="Playback options">
            <button type="button" aria-pressed={shuffle} onClick={toggleShuffle}>
              <Shuffle size={15} aria-hidden="true" /> Shuffle
            </button>
            <button type="button" aria-pressed={repeat === "all"} onClick={() => toggleRepeat("all")}>
              <Repeat size={15} aria-hidden="true" /> Loop all
            </button>
            <button type="button" aria-pressed={repeat === "one"} onClick={() => toggleRepeat("one")}>
              <Repeat1 size={15} aria-hidden="true" /> Loop one
            </button>
          </div>
          {error && <p className="tape-error" role="status">That track couldn’t play. Try it again.</p>}

          <ol className="tape-tracks" aria-label="Track list">
            {mixtapeTracks.map(({ title, artist, src }, index) => (
              <li key={src}>
                <button type="button" aria-pressed={selected === index} onClick={() => selectTrack(index)}>
                  <span className="track-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <span className="track-name">{title}{artist && <small>{artist}</small>}</span>
                  {selected === index && playing && <span className="track-meter" aria-hidden="true"><i/><i/><i/></span>}
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}

      <audio
        ref={audio}
        src={mixtapeTracks[0].src}
        loop={repeat === "one"}
        preload="none"
        onPlaying={() => setPlaying(true)}
        onPause={(event) => {
          const player = event.currentTarget;
          if (!player.paused) return;
          setPlaying(false);
          if (!player.ended) clearFadeOut(player);
        }}
        onEnded={(event) => finishTrack(event.currentTarget)}
        onError={() => { setPlaying(false); setError(true); }}
        onTimeUpdate={(event) => syncTime(event.currentTarget)}
        onSeeked={(event) => syncTime(event.currentTarget)}
        onDurationChange={(event) => syncTime(event.currentTarget)}
      />
    </div>
  );
}
