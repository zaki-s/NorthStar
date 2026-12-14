"use client";

import { useEffect, useRef, type RefObject } from "react";

const normalVolume = .47;
type Output = { context: AudioContext; gain: AudioParam; volume: number };

export function useMixtapeFade(audio: RefObject<HTMLAudioElement | null>) {
  const output = useRef<Output | null>(null);
  const attempted = useRef(false);
  const timer = useRef(0);

  useEffect(() => {
    if (audio.current) audio.current.volume = normalVolume;
    return () => {
      window.clearTimeout(timer.current);
      void output.current?.context.close().catch(() => {});
      output.current = null;
      attempted.current = false;
    };
  }, [audio]);

  function prepare(player: HTMLAudioElement) {
    if (!attempted.current && typeof AudioContext === "function") {
      attempted.current = true;
      let context: AudioContext | undefined;
      try {
        context = new AudioContext();
        const gain = context.createGain();
        // Some mobile browsers keep the media element's volume at full.
        const volume = player.volume > 0 ? Math.min(1, normalVolume / player.volume) : 1;
        gain.gain.value = volume;
        context.createMediaElementSource(player).connect(gain).connect(context.destination);
        output.current = { context, gain: gain.gain, volume };
      } catch {
        void context?.close().catch(() => {});
      }
    }

    const context = output.current?.context;
    if (context && context.state !== "running") void context.resume().catch(() => {});
  }

  function fade(player: HTMLAudioElement, fraction: number, seconds = 0) {
    const graph = output.current;
    if (graph) {
      const now = graph.context.currentTime;
      const level = graph.gain.value;
      const target = graph.volume * fraction;
      graph.gain.cancelScheduledValues(now);
      graph.gain.setValueAtTime(seconds > 0 ? level : target, now);
      if (seconds > 0) graph.gain.linearRampToValueAtTime(target, now + seconds);
      return;
    }

    window.clearTimeout(timer.current);
    const target = normalVolume * fraction;
    if (!seconds || document.hidden) {
      player.volume = target;
      return;
    }
    const start = performance.now();
    const from = player.volume;
    function step() {
      const progress = document.hidden ? 1 : Math.min(1, (performance.now() - start) / (seconds * 1000));
      player.volume = from + (target - from) * progress;
      if (progress < 1) timer.current = window.setTimeout(step, 20);
    }
    step();
  }

  return { prepare, fade };
}
