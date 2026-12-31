(() => {
  const root = document.documentElement;
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = window.matchMedia("(max-width: 680px), (hover: none) and (pointer: coarse) and (max-width: 950px)");
  let still = false;
  try {
    still = window.localStorage.getItem("north-star-still") === "true";
  } catch {}

  const motionAllowed = () => !still && !preference.matches;
  root.dataset.still = String(still);
  if (motionAllowed()) {
    root.dataset.garden = "growing";
    if (root.dataset.intro === "yes") root.dataset.phase = "arrival";
  }

  const petalColors = ["#f0d49c", "#e7a086", "#f2e0b8", "#dbb0a9", "#d6b775", "#bdc9df"];
  const gusts = [
    { name: "upsweep", direction: 1, bend: -13, lift: -39, arc: -7, turn: -16, speed: 3970, count: 88 },
    { name: "crosswind", direction: -1, bend: 10, lift: -14, arc: 7, turn: 8, speed: 3640, count: 73 },
    { name: "low-drift", direction: 1, bend: -7, lift: -7, arc: 11, turn: 3, speed: 4740, count: 64 },
    { name: "rising-swirl", direction: -1, bend: 15, lift: -29, arc: -16, turn: 20, speed: 4350, count: 81 },
  ];
  const doorwayGust = { name: "doorway", direction: 1, bend: -22, lift: -29, arc: -12, turn: -13, speed: 2450, count: 108 };

  function fillWind(layer, gust, shed, nearPass) {
    const field = layer.getBoundingClientRect();
    const garden = layer.parentElement;
    const blooms = Array.from(garden.querySelectorAll(".bloom"));
    const mobile = field.width < 680;
    const count = mobile ? Math.round(gust.count * .7) : gust.count;
    const picked = mobile ? 9 : 14;
    // Read flower positions together, before adding or shedding any petals.
    const origins = [];
    while (origins.length < picked && blooms.length) {
      const [bloom] = blooms.splice(Math.floor(Math.random() * blooms.length), 1);
      const faces = bloom.querySelectorAll(".petal-face");
      const face = faces[Math.floor(Math.random() * faces.length)];
      const rect = face.getBoundingClientRect();
      if (rect.width < 4) continue;
      const shape = getComputedStyle(face);
      const source = face.parentElement;
      origins.push({
        x: rect.left - field.left,
        y: rect.top - field.top,
        size: Math.min(33, Math.max(7, rect.width)),
        color: shape.getPropertyValue("--petals"),
        angle: source.style.getPropertyValue("--angle"),
        radius: shape.borderRadius,
        source,
      });
    }
    const pieces = document.createDocumentFragment();

    for (let index = 0; index < count; index++) {
      const petal = document.createElement("span");
      const origin = origins[index];
      const offset = field.width * Math.random() * .3;
      const x = gust.direction === 1 ? -offset : field.width + offset;
      const y = field.height * (.06 + Math.random() * .93);
      petal.className = "wind-petal";
      petal.style.setProperty("--x", `${origin?.x ?? x}px`);
      petal.style.setProperty("--y", `${origin?.y ?? y}px`);
      petal.style.setProperty("--flight-x", `${gust.direction * (104 + Math.random() * 42)}vw`);
      petal.style.setProperty("--flight-y", `${gust.lift + (Math.random() - .4) * 37}vh`);
      petal.style.setProperty("--arc", `${gust.arc + (Math.random() - .5) * 9}vh`);
      petal.style.setProperty("--turn", `${gust.direction * (245 + Math.random() * 550)}deg`);
      petal.style.setProperty("--initial-angle", origin?.angle || `${-42 + Math.random() * 84}deg`);
      petal.style.setProperty("--size", `${origin?.size ?? (7 + Math.random() * 11)}px`);
      petal.style.setProperty("--release", `${origin ? 110 + Math.random() * 230 : Math.random() * 660}ms`);
      petal.style.setProperty("--speed", `${gust.speed + (Math.random() - .5) * 840}ms`);
      petal.style.setProperty("--color", origin?.color || petalColors[index % petalColors.length]);
      if (origin) {
        petal.style.borderRadius = origin.radius;
        petal.addEventListener("animationstart", () => {
          origin.source.dataset.shed = "";
          shed.add(origin.source);
        }, { once: true });
      }
      pieces.append(petal);
    }

    for (const [index, height] of [23, 39, 56, 73, 88].entries()) {
      const ribbon = document.createElement("span");
      ribbon.className = "wind-ribbon";
      ribbon.style.setProperty("--y", `${height}%`);
      ribbon.style.setProperty("--release", `${index * 85}ms`);
      ribbon.style.setProperty("--ribbon-start", gust.direction === 1 ? "-48%" : "98%");
      ribbon.style.setProperty("--ribbon-flight", `${gust.direction * 158}vw`);
      ribbon.style.setProperty("--ribbon-lift", `${gust.lift * .45}vh`);
      ribbon.style.setProperty("--ribbon-turn", `${gust.turn}deg`);
      ribbon.style.setProperty("--ribbon-speed", `${gust.speed * .72}ms`);
      pieces.append(ribbon);
    }

    if (nearPass) {
      const near = document.createElement("span");
      near.className = "wind-petal wind-petal--near";
      near.style.setProperty("--color", petalColors[Math.floor(Math.random() * petalColors.length)]);
      near.style.setProperty("--release", `${680 + Math.random() * 560}ms`);
      near.style.setProperty("--near-travel", `${gust.direction * 90}vw`);
      near.style.setProperty("--near-lift", `${-27 - Math.random() * 22}vh`);
      pieces.append(near);
    }
    layer.replaceChildren(pieces);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const skip = document.getElementById("show-question");
    const question = document.getElementById("question-title");
    const ink = question?.querySelector(".question-ink");
    const wind = document.querySelector(".garden-wind");
    const petal = document.querySelector(".petal-pin");
    const form = document.querySelector(".question form");
    const answer = document.getElementById("answer");
    const showPasswordButton = document.getElementById("answer-reveal");
    const peekNote = document.getElementById("password-peek-note");
    const feedback = document.getElementById("answer-message");
    const submit = form?.querySelector('button[type="submit"]');
    const handoff = document.querySelector(".garden-handoff");
    const wash = handoff?.querySelector(".handoff-wash");
    const wrongHints = JSON.parse(feedback?.dataset.hints || "[]");
    const shed = new Set();
    let remainingHints = [];
    let lastHint;
    let lastGust;
    let gustNumber = 0;
    let nextNearPass = 2 + Math.floor(Math.random() * 3);
    let submitting = false;
    let leaving = false;
    let windTimer;
    let windEnd;
    let peekTimer;
    const arriving = root.dataset.phase === "arrival";

    showPasswordButton?.addEventListener("click", () => {
      if (!answer) return;
      const showing = answer.type === "password";
      answer.type = showing ? "text" : "password";
      showPasswordButton.setAttribute("aria-pressed", String(showing));
      showPasswordButton.setAttribute("aria-label", showing ? "Hide password" : "Show password");
      showPasswordButton.dataset.showing = String(showing);
      if (peekNote) {
        window.clearTimeout(peekTimer);
        peekNote.hidden = !showing;
        if (showing) peekTimer = window.setTimeout(() => { peekNote.hidden = true; }, 3200);
      }
    });

    const revealTimer = arriving ? window.setTimeout(() => reveal(false), 2850) : undefined;
    if (question && ink) {
      let lastWidth = 0;
      function fitQuestion() {
        question.style.removeProperty("--fitted-question-size");
        const available = question.clientWidth;
        lastWidth = available;
        const natural = ink.getBoundingClientRect().width;
        if (available > 1 && natural > available - 1) {
          const size = parseFloat(getComputedStyle(question).fontSize);
          question.style.setProperty("--fitted-question-size", `${size * (available - 1) / natural}px`);
        }
      }

      if (typeof ResizeObserver === "function") {
        const fit = new ResizeObserver(() => {
          if (question.clientWidth !== lastWidth || (lastWidth > 1 && ink.offsetWidth > lastWidth)) {
            window.requestAnimationFrame(fitQuestion);
          }
        });
        fit.observe(question);
        fit.observe(ink);
      }
      fitQuestion();
      void document.fonts?.ready.then(fitQuestion);
    }
    if (root.dataset.garden === "growing") window.setTimeout(() => {
      if (root.dataset.garden === "growing") root.dataset.garden = "ready";
    }, 2500);

    function scheduleWind(delay = 4800 + Math.random() * 7500) {
      window.clearTimeout(windTimer);
      if (!leaving && motionAllowed() && !document.hidden && !root.dataset.writing && root.dataset.phase !== "arrival") {
        windTimer = window.setTimeout(blowWind, delay);
      }
    }

    function clearWind() {
      window.clearTimeout(windEnd);
      wind?.replaceChildren();
      for (const source of shed) delete source.dataset.shed;
      shed.clear();
      delete root.dataset.wind;
      delete root.dataset.gust;
      root.style.removeProperty("--wind-bend");
    }

    function blowWind() {
      if (!wind || leaving || root.dataset.wind || !motionAllowed() || document.hidden) return;
      window.clearTimeout(windTimer);
      const available = gusts.filter((gust) => gust !== lastGust);
      const gust = available[Math.floor(Math.random() * available.length)];
      lastGust = gust;
      gustNumber += 1;
      const nearPass = gustNumber === nextNearPass;
      if (nearPass) nextNearPass += 3 + Math.floor(Math.random() * 3);
      root.style.setProperty("--wind-bend", `${gust.bend}deg`);
      root.dataset.wind = "blowing";
      root.dataset.gust = gust.name;
      fillWind(wind, gust, shed, nearPass);
      windEnd = window.setTimeout(() => {
        clearWind();
        scheduleWind();
      }, gust.speed + 1400);
    }

    function reveal(focusQuestion) {
      window.clearTimeout(revealTimer);
      if (root.dataset.phase !== "arrival") return;
      root.dataset.phase = "question";
      if (motionAllowed()) root.dataset.writing = "reveal";
      if (focusQuestion || document.activeElement === skip) question?.focus({ preventScroll: true });
    }

    function onMotionChange() {
      if (petal) petal.hidden = !motionAllowed();
      if (!motionAllowed()) {
        window.clearTimeout(windTimer);
        clearWind();
        delete root.dataset.garden;
        delete root.dataset.writing;
        reveal(false);
      } else {
        scheduleWind();
      }
    }

    function openStory() {
      if (!handoff || !wind || mobile.matches || !motionAllowed() || document.hidden) {
        window.location.assign("/");
        return;
      }

      leaving = true;
      window.clearTimeout(windTimer);
      clearWind();
      root.style.setProperty("--wind-bend", `${doorwayGust.bend}deg`);
      root.dataset.wind = "blowing";
      root.dataset.gust = doorwayGust.name;
      fillWind(wind, doorwayGust, shed, false);
      handoff.dataset.sweep = "leaving";
      const animation = wash?.getAnimations?.().find((item) => item.animationName === "handoff-cover");
      if (!animation) {
        window.location.assign("/");
        return;
      }
      void animation.finished.then(
        () => window.location.assign(mobile.matches ? "/" : "/?arrival=petals"),
        () => window.location.assign("/"),
      );
    }

    function nextHint() {
      if (remainingHints.length === 0) remainingHints = wrongHints.slice();
      const choices = remainingHints.length > 1 ? remainingHints.filter((hint) => hint !== lastHint) : remainingHints;
      lastHint = choices[Math.floor(Math.random() * choices.length)];
      remainingHints = remainingHints.filter((hint) => hint !== lastHint);
      return lastHint;
    }

    function showFeedback(message, wrong = false) {
      if (!feedback || !answer) return;
      if (wrong) {
        const note = document.createElement("span");
        note.className = "hint-note";
        note.textContent = message;
        feedback.replaceChildren(note);
        answer.setAttribute("aria-invalid", "true");
      } else {
        feedback.textContent = message;
        answer.removeAttribute("aria-invalid");
      }
      feedback.hidden = !message;
      if (message) answer.setAttribute("aria-describedby", feedback.id);
      else answer.removeAttribute("aria-describedby");
    }

    function resetForm() {
      submitting = false;
      if (!submit || !form) return;
      submit.disabled = false;
      submit.textContent = "Open the door";
      form.removeAttribute("aria-busy");
    }

    form?.addEventListener("submit", async (event) => {
      if (submitting) {
        event.preventDefault();
        return;
      }
      if (!submit || !answer || typeof fetch !== "function") return;
      event.preventDefault();
      submitting = true;
      showFeedback("");
      form.setAttribute("aria-busy", "true");
      submit.disabled = true;
      submit.textContent = "Opening…";
      try {
        const response = await fetch(form.action, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new URLSearchParams(new FormData(form)),
          redirect: "error",
        });
        if (response.status === 204) {
          answer.value = "";
          openStory();
          return;
        }
        const result = await response.json();
        resetForm();
        const wrong = response.status === 401;
        showFeedback((wrong && nextHint()) || result.message || "Try opening the door again.", wrong);
        answer.select();
        answer.focus({ preventScroll: true });
      } catch {
        resetForm();
        showFeedback("The door couldn’t open just now. Try again.");
        answer.focus({ preventScroll: true });
      }
    });

    window.addEventListener("pageshow", (event) => {
      if (!event.persisted || !submitting) return;
      leaving = false;
      if (handoff) delete handoff.dataset.sweep;
      clearWind();
      resetForm();
      scheduleWind();
    });

    skip?.addEventListener("click", () => reveal(true), { once: true });
    ink?.addEventListener("animationend", (event) => {
      if (event.animationName !== "draw-question") return;
      root.dataset.written = "";
      delete root.dataset.writing;
      if (!root.dataset.wind) scheduleWind(1800 + Math.random() * 3300);
    });
    petal?.addEventListener("click", blowWind);
    preference.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        window.clearTimeout(windTimer);
        clearWind();
      } else {
        scheduleWind();
      }
    });
    if (!arriving && root.dataset.garden) root.dataset.writing = "ready";
    if (petal) petal.hidden = !motionAllowed();
    scheduleWind();
  }, { once: true });
})();
