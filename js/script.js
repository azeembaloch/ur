/* =========================================================
   Win Htoo Thaw — 16th Birthday
   Vanilla JavaScript · frontend-only · no dependencies
   ========================================================= */
(function () {
  "use strict";

  /* =====================================================
     1. CINEMATIC OPENING — stars, golden particles, reveal
     ===================================================== */
  var intro = document.getElementById("intro");
  var canvas = document.getElementById("intro-canvas");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var INTRO_DURATION = reduceMotion ? 120 : 1700; // ~1s cinematic reveal + transition

  function runIntroParticles() {
    if (!canvas || reduceMotion) return;

    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0;
    var h = 0;

    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    var GOLD = ["#f7e08a", "#f0d06a", "#d4af37", "#b8912b", "#fff6d0"];
    var BLUE = ["#ffffff", "#cfe0ff", "#9fb8ff", "#e9efff"];

    function rand(min, max) {
      return min + Math.random() * (max - min);
    }

    // Static twinkling stars
    var stars = [];
    for (var i = 0; i < 140; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random(),
        r: rand(0.4, 1.5),
        c: BLUE[(Math.random() * BLUE.length) | 0],
        p: rand(0, Math.PI * 2),
        s: rand(0.6, 2.2)
      });
    }

    // Drifting golden particles
    var particles = [];
    for (var j = 0; j < 55; j++) {
      particles.push(newParticle(true));
    }

    function newParticle(initial) {
      return {
        x: Math.random(),
        y: initial ? Math.random() : rand(1.02, 1.18),
        r: rand(0.8, 2.8),
        c: GOLD[(Math.random() * GOLD.length) | 0],
        vy: rand(0.0006, 0.0022),
        vx: rand(-0.0004, 0.0004),
        a: rand(0.35, 0.95),
        glow: rand(4, 12)
      };
    }

    var start = performance.now();
    var raf = null;

    function frame(now) {
      var t = (now - start) / 1000;

      ctx.clearRect(0, 0, w, h);

      // Stars
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var tw = 0.5 + 0.5 * Math.sin(t * s.s + s.p);
        ctx.globalAlpha = 0.25 + tw * 0.75;
        ctx.fillStyle = s.c;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Golden particles
      for (var k = 0; k < particles.length; k++) {
        var p = particles[k];
        p.y -= p.vy;
        p.x += p.vx + Math.sin(t + p.y * 8) * 0.0002;

        if (p.y < -0.05 || p.x < -0.05 || p.x > 1.05) {
          particles[k] = newParticle(false);
          continue;
        }

        var px = p.x * w;
        var py = p.y * h;

        ctx.globalAlpha = p.a * 0.35;
        ctx.fillStyle = p.c;
        ctx.shadowBlur = p.glow;
        ctx.shadowColor = p.c;
        ctx.beginPath();
        ctx.arc(px, py, p.r * 2.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = p.a;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      ctx.globalAlpha = 1;

      if (t < INTRO_DURATION / 1000 + 0.2) {
        raf = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    }

    raf = requestAnimationFrame(frame);

    // Safety: never leave the canvas blocking after the intro ends.
    setTimeout(function () {
      if (raf) cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, w, h);
    }, INTRO_DURATION + 1200);
  }

  runIntroParticles();

  // Reveal the experience, then tear down the intro overlay.
  function endIntro() {
    if (!intro) return;
    intro.classList.add("is-done");
    document.body.style.overflow = "";
    setTimeout(function () {
      if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
    }, 1100);
  }

  // Lock scroll during the cinematic opening.
  document.body.style.overflow = "hidden";
  setTimeout(endIntro, INTRO_DURATION);

  /* =====================================================
     2. SCROLL REVEAL
     ===================================================== */
  var revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* =====================================================
     3. LETTER — envelope opening
     ===================================================== */
  var envelope = document.getElementById("envelope");
  var letterCard = document.getElementById("letter-card");
  var openBtn = document.getElementById("open-letter");

  if (envelope && letterCard && openBtn) {
    openBtn.addEventListener("click", function () {
      if (envelope.classList.contains("is-open")) return;

      envelope.classList.add("is-open");
      openBtn.disabled = true;
      openBtn.setAttribute("aria-disabled", "true");

      // Let the flap/letter animation play before swapping to the full letter.
      setTimeout(function () {
        envelope.classList.add("is-hidden");
        letterCard.classList.add("is-visible");
        letterCard.setAttribute("aria-hidden", "false");

        setTimeout(function () {
          letterCard.scrollIntoView({
            behavior: reduceMotion ? "auto" : "smooth",
            block: "start"
          });
        }, 250);
      }, 950);
    });
  }

  /* =====================================================
     4. MUSIC — connect the existing local MP3
     ===================================================== */
  var audio = document.getElementById("bg-music");
  var toggle = document.getElementById("music-toggle");
  var autoplayBlocked = false;
  var audioUnavailable = false;

  function setToggleState(playing) {
    if (!toggle) return;
    toggle.classList.toggle("is-playing", playing);
    toggle.classList.toggle("is-muted", !playing);
    toggle.setAttribute("aria-pressed", playing ? "true" : "false");
    toggle.setAttribute(
      "aria-label",
      playing ? "Turn music off" : "Turn music on"
    );
  }

  function markUnavailable() {
    audioUnavailable = true;
    if (toggle) {
      toggle.classList.add("is-unavailable");
      toggle.setAttribute("aria-label", "Music unavailable");
      toggle.title = "Audio unavailable";
    }
  }

  function startMusic() {
    if (!audio || audioUnavailable) return;
    var p = audio.play();
    if (p && typeof p.then === "function") {
      p.then(function () {
        autoplayBlocked = false;
      }).catch(function (err) {
        if (err && (err.name === "NotAllowedError" || err.name === "SecurityError")) {
          autoplayBlocked = true;
        } else {
          // Source/decode failure — handle gracefully.
          markUnavailable();
        }
      });
    }
  }

  function pauseMusic() {
    if (!audio) return;
    audio.pause();
  }

  if (audio) {
    audio.addEventListener("playing", function () { setToggleState(true); });
    audio.addEventListener("pause", function () { setToggleState(false); });
    audio.addEventListener("ended", function () { setToggleState(false); });
    audio.addEventListener("error", function () {
      // Missing/corrupt audio file: fail gracefully.
      markUnavailable();
    });

    // 1) Attempt autoplay immediately.
    startMusic();

    // 2) If the browser blocked autoplay, start on the first interaction.
    //    (Never restart: only act when the audio is actually stopped.)
    var unlock = function (e) {
      if (e && e.target && toggle && toggle.contains(e.target)) return;
      if (!audio.paused && !audio.ended) return;
      startMusic();
    };
    ["pointerdown", "touchstart", "keydown", "click"].forEach(function (evt) {
      window.addEventListener(evt, unlock, { passive: true, once: true });
    });
  }

  if (toggle) {
    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      if (!audio || audioUnavailable) return;
      if (audio.paused || audio.ended) {
        startMusic();
      } else {
        pauseMusic(); // resume/pause in place — never restart
      }
    });
  }
})();
