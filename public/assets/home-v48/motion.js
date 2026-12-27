// Startseite P – Animationen aus dem HTML-Export.
(() => {
  // One read phase per scroll frame, followed by all DOM writes. Section
  // boundaries only change on layout shifts (fonts, media, FAQ, viewport).
  const sections = [...document.querySelectorAll("section")];
  const bounds = new Map();
  const effects = [];
  let measure = true;
  let frame = 0;

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function invalidate() {
    measure = true;
    schedule();
  }

  function update() {
    frame = 0;
    const y = window.scrollY;
    const height = window.innerHeight;
    if (measure || !window.ResizeObserver) {
      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        bounds.set(section, { top: y + rect.top, bottom: y + rect.bottom });
      }
      measure = false;
    }
    const writes = effects.map((read) => read(y, height));
    for (const write of writes) write?.();
  }

  function startMotion() {
    if (window.ResizeObserver) {
      const resize = new ResizeObserver(invalidate);
      sections.forEach((section) => resize.observe(section));
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", invalidate);
    update();

    if (!window.IntersectionObserver) return;
    // Keep a buffer on both sides so even fast scrolls reveal moving content.
    const filters = new Map([
      [
        document.getElementById("top"),
        document.getElementById("hpHair").ownerSVGElement,
      ],
      [
        document.getElementById("leistungen"),
        document.getElementById("rcHair").ownerSVGElement,
      ],
      [
        document.getElementById("ueber-uns"),
        document.getElementById("prHair").ownerSVGElement,
      ],
    ]);
    const visible = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          target.classList.toggle("motion-away", !isIntersecting);
          if (target.id !== "top")
            target.classList.toggle("pr-idle", !isIntersecting);
          const svg = filters.get(target);
          if (isIntersecting) svg?.unpauseAnimations();
          else svg?.pauseAnimations();
        }
      },
      { rootMargin: "480px 0px" },
    );
    sections.forEach((section) => visible.observe(section));
    visible.observe(document.querySelector("footer"));
  }

  function prCount(el) {
    if (!el) return;
    var to = +el.getAttribute("data-to"),
      delay = +(el.getAttribute("data-delay") || 0),
      timer = null;
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      el.classList.add("cnt-done");
      return;
    }
    var set = function (n) {
      el.textContent = n;
      el.classList.remove("cnt-tick");
      void el.offsetWidth;
      el.classList.add("cnt-tick");
    };
    var run = function () {
      clearTimeout(timer);
      el.classList.remove("cnt-done");
      var n = 1;
      set(n);
      var step = function () {
        if (n >= to) {
          el.classList.add("cnt-done");
          return;
        }
        n++;
        set(n);
        timer = setTimeout(step, n >= to ? 520 : 500);
      };
      timer = setTimeout(step, 500);
    };
    if (!("IntersectionObserver" in window)) {
      run();
      return;
    }
    var seen = false;
    new IntersectionObserver(
      function (es) {
        var e = es[0];
        if (e.isIntersecting && e.intersectionRatio >= 0.99 && !seen) {
          seen = true;
          clearTimeout(timer);
          el.classList.remove("cnt-done");
          el.textContent = 1;
          timer = setTimeout(run, delay);
        } else if (!e.isIntersecting && seen) {
          seen = false;
          clearTimeout(timer);
          el.classList.remove("cnt-done");
          el.textContent = to;
        }
      },
      { threshold: [0, 1], rootMargin: "0px 0px -28% 0px" },
    ).observe(el);
  }

  function prHero() {
    var sec = document.getElementById("top");
    if (!sec || sec.dataset.hero) return;
    sec.dataset.hero = "1";
    var a = sec.querySelector("[data-px]"),
      bs = sec.querySelectorAll("[data-dx]"),
      tc = sec.querySelector(".hero-tc");
    var p = function (n) {
        return String(n).padStart(2, "0");
      },
      d = new Date();
    var base =
        (d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds()) * 25,
      t0 = Date.now(),
      vis = true;
    if ("IntersectionObserver" in window)
      new IntersectionObserver(function (es) {
        vis = es[0].isIntersecting;
      }).observe(sec);
    if (tc)
      setInterval(function () {
        if (!vis) return;
        var f = base + Math.floor((Date.now() - t0) / 40);
        tc.textContent =
          p(Math.floor(f / 90000) % 24) +
          ":" +
          p(Math.floor(f / 1500) % 60) +
          ":" +
          p(Math.floor(f / 25) % 60) +
          ":" +
          p(f % 25);
      }, 40);
    if (window.matchMedia && !window.matchMedia("(hover: hover)").matches)
      return;
    var raf = 0,
      x = 0,
      y = 0;
    function apply() {
      raf = 0;
      sec.classList.toggle("hp-lit", x > 0);
      if (a)
        a.style.transform =
          "translate(" +
          Math.round(-x * 14) +
          "px," +
          Math.round(-y * 10) +
          "px)";
      for (var i = 0; i < bs.length; i++)
        bs[i].style.transform =
          "translate(" +
          Math.round(-x * 34) +
          "px," +
          Math.round(-y * 24) +
          "px)";
    }
    sec.addEventListener("mousemove", function (e) {
      var r = sec.getBoundingClientRect();
      x = (e.clientX - r.left) / r.width - 0.5;
      y = (e.clientY - r.top) / r.height - 0.5;
      if (!raf) raf = requestAnimationFrame(apply);
    });
    sec.addEventListener("mouseleave", function () {
      x = 0;
      y = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    });
  }

  function prSet() {
    const banner = document.querySelector(".set-bn");
    const stage = banner.querySelector(".set-stage");
    const slides = [...banner.querySelectorAll(".set-sl")];
    const progress = banner.querySelector(".set-prog i");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let active = 0;
    let visible = false;
    progress?.classList.add("run");
    effects.push((y, height) => {
      const { top, bottom } = bounds.get(banner);
      visible = bottom >= y - 200 && top <= y + height + 200;
      if (reduced || bottom < y || top > y + height) return;
      const p = (top + bottom - 2 * y - height) / (height + bottom - top);
      return () => stage.style.setProperty("--py", (-6 * p).toFixed(2) + "%");
    });
    setInterval(() => {
      if (!visible || document.hidden) return;
      slides[active].classList.remove("on");
      active = (active + 1) % slides.length;
      slides[active].classList.add("on");
      slides[(active + 1) % slides.length].loading = "eager";
      if (progress) {
        progress.classList.remove("run");
        void progress.offsetWidth;
        progress.classList.add("run");
      }
    }, 4000);
  }

  function prWy() {
    var list = document.querySelector(".wy-list");
    if (!list || list.dataset.wy) return;
    list.dataset.wy = "1";
    (function () {
      var ws = [].slice.call(list.querySelectorAll(".wy-n"));
      if (!ws.length) return;
      function go() {
        ws.forEach(function (n, i) {
          setTimeout(
            function () {
              n.classList.add("hit");
            },
            250 + i * 450,
          );
        });
      }
      if (!("IntersectionObserver" in window)) {
        go();
        return;
      }
      var o = new IntersectionObserver(
        function (es) {
          if (es[0].isIntersecting) {
            o.disconnect();
            go();
          }
        },
        { threshold: 0.35 },
      );
      o.observe(ws[0]);
    })();

    const steps = document.querySelector(".steps");
    const numbers = [...steps.querySelectorAll(".st-num")];
    const section = steps.closest("section");
    const previous = numbers.map(() => false);
    effects.push((y, height) => {
      const { top, bottom } = bounds.get(section);
      if (steps.classList.contains("stv-go") || y + height < top || y > bottom)
        return;
      const rect = steps.getBoundingClientRect();
      if (rect.top < height * 0.8 && rect.bottom > height * 0.1)
        return () => steps.classList.add("stv-go");
    });
    effects.push((y, height) => {
      const line = height > 1400 ? Infinity : height * 0.82;
      const { top, bottom } = bounds.get(section);
      const hits = numbers.map((number) => {
        if (y + line >= bottom) return true;
        if (y + line <= top) return false;
        const rect = number.getBoundingClientRect();
        return rect.top + rect.height / 2 < line;
      });
      if (hits.every((hit, i) => hit === previous[i])) return;
      return () =>
        numbers.forEach((number, i) => {
          number.classList.toggle("hit", hits[i]);
          previous[i] = hits[i];
        });
    });
  }

  function prBag() {
    var el = document.querySelector("#projekte .pv-slide");
    if (!el || el.dataset.bag) return;
    el.dataset.bag = "1";
    var pr = [
      el.querySelector(".pt-pr:not(.pt-pr2)"),
      el.querySelector(".pt-pr2:not(.pt-pr3)"),
      el.querySelector(".pt-pr3"),
    ];
    var pa = [
      el.querySelector(".pt-paper1"),
      el.querySelector(".pt-paper2"),
      el.querySelector(".pt-paper3"),
    ];
    var st = 0,
      busy = false,
      ctx = null;
    function anim(n, cls) {
      n.classList.remove("pt-rip", "pt-in");
      void n.offsetWidth;
      n.classList.add(cls);
    }
    function write(paper) {
      var sp = paper.querySelectorAll("span"),
        d = [0.62, 0.9];
      for (var i = 0; i < sp.length; i++) {
        sp[i].style.animation = "none";
        sp[i].style.clipPath = "inset(-20% 100% -20% 0)";
        sp[i].style.display = "inline-block";
        void sp[i].offsetWidth;
        sp[i].style.animation =
          "ptWrite " +
          (i ? ".75s" : ".4s") +
          " cubic-bezier(.45,.1,.6,.95) " +
          (d[i] || 1) +
          "s forwards";
      }
    }
    function sound() {
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === "suspended") ctx.resume();
        var now = ctx.currentTime,
          sr = ctx.sampleRate,
          len = Math.floor(sr * 0.22),
          buf = ctx.createBuffer(1, len, sr),
          d = buf.getChannelData(0);
        for (var i = 0; i < len; i++) {
          var t = i / len;
          d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * t) * 0.6;
        }
        var src = ctx.createBufferSource();
        src.buffer = buf;
        var lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(900, now);
        lp.frequency.exponentialRampToValueAtTime(2400, now + 0.2);
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.09, now + 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        src.connect(lp);
        lp.connect(g);
        g.connect(ctx.destination);
        src.start(now);
        [
          [660, 0.42],
          [990, 0.5],
        ].forEach(function (n) {
          var o = ctx.createOscillator(),
            og = ctx.createGain();
          o.type = "sine";
          o.frequency.value = n[0];
          og.gain.setValueAtTime(0.0001, now + n[1]);
          og.gain.exponentialRampToValueAtTime(0.06, now + n[1] + 0.015);
          og.gain.exponentialRampToValueAtTime(0.0008, now + n[1] + 0.45);
          o.connect(og);
          og.connect(ctx.destination);
          o.start(now + n[1]);
          o.stop(now + n[1] + 0.5);
        });
      } catch {}
    }
    function tog() {
      if (busy) return;
      busy = true;
      setTimeout(function () {
        busy = false;
      }, 950);
      var nx = (st + 1) % 3;
      sound();
      anim(pr[st], "pt-rip");
      anim(pr[nx], "pt-in");
      var out = pa[st],
        inn = pa[nx];
      out.classList.remove("on");
      out.classList.add("off");
      inn.style.transition = "none";
      inn.classList.remove("off", "on");
      void inn.offsetWidth;
      inn.style.transition = "";
      inn.classList.add("on");
      write(inn);
      el.classList.remove("st0", "st1", "st2");
      el.classList.add("st" + nx);
      st = nx;
    }
    el.addEventListener("click", tog);
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        tog();
      }
    });
  }

  function playVideo(video) {
    video.play()?.catch(() => {});
  }

  function prTimecode(video) {
    const counter = video.closest(".ph")?.querySelector(".pj-tc");
    video.muted = true;
    video.addEventListener("playing", () => video.classList.add("on"), {
      once: true,
    });
    if (!counter) return;
    let pending = false;
    function scheduleTick() {
      if (pending || video.paused) return;
      pending = true;
      if (video.requestVideoFrameCallback)
        video.requestVideoFrameCallback(tick);
      else requestAnimationFrame(tick);
    }
    function tick() {
      pending = false;
      const time = video.currentTime;
      const parts = [time / 3600, (time / 60) % 60, time % 60, (time % 1) * 24];
      const text = parts
        .map((n) => String(Math.floor(n)).padStart(2, "0"))
        .join(":");
      if (counter.textContent !== text) counter.textContent = text;
      scheduleTick();
    }
    video.addEventListener("playing", scheduleTick);
  }

  function prLazyVid() {
    const hover = matchMedia("(hover: hover)").matches;
    const videos = [...document.querySelectorAll("video[data-src]")].filter(
      (video) => !video.dataset.hover || hover,
    );
    videos.filter((v) => v.classList.contains("pj-vid")).forEach(prTimecode);
    function load(video) {
      if (video.hasAttribute("src")) return;
      video.preload = "auto";
      video.src = video.dataset.src;
    }
    if (!window.IntersectionObserver) {
      videos.forEach((video) => {
        load(video);
        playVideo(video);
      });
      return;
    }
    // Buffer the files ahead of time, but only decode the videos
    // while the card is approaching or inside the viewport.
    const preload = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          load(entry.target);
          preload.unobserve(entry.target);
        }
      },
      { rootMargin: "600px 0px" },
    );
    const playback = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) {
            load(target);
            playVideo(target);
          } else target.pause();
        }
      },
      { rootMargin: "200px 0px" },
    );
    videos.forEach((video) => {
      preload.observe(video);
      playback.observe(video);
    });
  }

  function prFilm() {
    var sec = document.getElementById("film");
    if (!sec || sec.dataset.fm) return;
    sec.dataset.fm = "1";
    var v = sec.querySelector(".fms-vid"),
      sh = sec.querySelector(".fms-shade");
    var mob = (window.innerWidth || 1200) < 700;
    var vsrc = mob && v.dataset.mob ? v.dataset.mob : v.dataset.film,
      loaded = false;
    sec.classList.add("fms-auto");
    if (sh) sh.style.opacity = ".7";
    function load() {
      if (loaded) return;
      loaded = true;
      v.preload = "auto";
      v.src = vsrc;
    }
    function sync() {
      var t = v.currentTime || 0;
      sec.classList.add("s1");
      sec.classList.toggle("s2", t >= 4.7);
      sec.classList.toggle("s3", t >= 9.3);
      sec.classList.toggle("fms-end", t > 14);
    }
    v.addEventListener("timeupdate", function () {
      if (sec.dataset.run) sync();
    });
    function start() {
      if (sec.dataset.run) return;
      sec.dataset.run = "1";
      load();
      v.currentTime = 0;
      sec.classList.remove("s2", "s3", "fms-end");
      sec.classList.add("s1");
      playVideo(v);
    }
    function stop() {
      if (!sec.dataset.run) return;
      delete sec.dataset.run;
      v.pause();
      sec.classList.remove("s1", "s2", "s3", "fms-end");
    }
    if (!("IntersectionObserver" in window)) {
      start();
      return;
    }
    var pre = new IntersectionObserver(
      function (es) {
        if (es[0].isIntersecting) {
          load();
          pre.disconnect();
        }
      },
      { rootMargin: "1200px 0px" },
    );
    pre.observe(sec);
    var io = new IntersectionObserver(
      function (es) {
        var e = es[0];
        if (e.intersectionRatio >= 0.6) start();
        else if (e.intersectionRatio < 0.15) stop();
      },
      { threshold: [0, 0.15, 0.6] },
    );
    io.observe(sec);
  }

  function prParallax(box, selector, interactive) {
    if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const section = box.closest("section");
    const layers = [...box.querySelectorAll(selector)].map((el) => ({
      el,
      depth: Number(el.dataset.depth),
    }));
    let mx = 0,
      my = 0;
    effects.push((y, height) => {
      const { top, bottom } = bounds.get(section);
      if (bottom < y - height || top > y + height * 2) return;
      const rect = box.getBoundingClientRect();
      const center = rect.top + rect.height / 2 - height / 2;
      return () => {
        for (const { el, depth } of layers) {
          const x = mx * depth * 300;
          const dy = interactive
            ? -center * depth * 1.6 + my * depth * 200
            : center * depth;
          el.style.transform =
            "translate3d(" + x.toFixed(1) + "px," + dy.toFixed(1) + "px,0)";
        }
      };
    });
    if (!interactive) return;
    box.addEventListener("mousemove", (e) => {
      const rect = box.getBoundingClientRect();
      mx = (e.clientX - rect.left) / rect.width - 0.5;
      my = (e.clientY - rect.top) / rect.height - 0.5;
      schedule();
    });
    box.addEventListener("mouseleave", () => {
      mx = my = 0;
      schedule();
    });
  }

  function prNav() {
    if (document.querySelector(".pr-nav")) return;
    const secs = sections.filter(
      (s) =>
        s.id === "top" ||
        (s.hasAttribute("aria-label") &&
          s.getAttribute("aria-label") !== "Bewertungen und Nachweise"),
    );
    if (!secs.length) return;
    var nav = document.createElement("nav");
    nav.className = "pr-nav";
    nav.setAttribute("aria-label", "Abschnitte");
    var bars = secs.map(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "pr-bar";
      var name = s.id === "top" ? "Start" : s.getAttribute("aria-label");
      b.setAttribute("aria-label", name);
      b.addEventListener("click", function () {
        s.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      nav.appendChild(b);
      return b;
    });
    document.body.appendChild(nav);
    let current = -1;
    effects.push((y, height) => {
      const line = y + height * 0.45;
      let index = 0;
      for (let i = 1; i < secs.length && bounds.get(secs[i]).top <= line; i++)
        index = i;
      if (current === index) return;
      return () => {
        bars[current]?.classList.remove("on");
        bars[index].classList.add("on");
        current = index;
      };
    });
  }

  function prSlate(root) {
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";
    var arm = root.querySelector(".kl-arm"),
      body = root.querySelector(".kl-body"),
      flash = root.querySelector(".kl-flash"),
      tcEl = root.querySelector(".kl-tc"),
      take = root.querySelector(".kl-take"),
      dateEl = root.querySelector(".kl-date"),
      btn = root.querySelector(".kl-btn");
    var p = function (n) {
        return String(n).padStart(2, "0");
      },
      d = new Date();
    if (dateEl)
      dateEl.textContent =
        p(d.getDate()) +
        "." +
        p(d.getMonth() + 1) +
        "." +
        String(d.getFullYear()).slice(2);
    var base =
        (d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds()) * 25,
      t0 = Date.now(),
      frozen = null,
      busy = true,
      nTake = 8,
      alt = false,
      ctx = null;
    var frames = function () {
      return base + Math.floor((Date.now() - t0) / 40);
    };
    if (tcEl)
      setInterval(function () {
        if (!shown) return;
        var f = frozen !== null ? frozen : frames();
        tcEl.textContent =
          p(Math.floor(f / 90000) % 24) +
          ":" +
          p(Math.floor(f / 1500) % 60) +
          ":" +
          p(Math.floor(f / 25) % 60) +
          ":" +
          p(f % 25);
        tcEl.style.opacity =
          frozen !== null && Math.floor(Date.now() / 250) % 2 ? 0.35 : 1;
      }, 40);
    function clack() {
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        var now = ctx.currentTime,
          len = Math.floor(ctx.sampleRate * 0.09),
          buf = ctx.createBuffer(1, len, ctx.sampleRate),
          ch = buf.getChannelData(0);
        for (var i = 0; i < len; i++)
          ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
        var src = ctx.createBufferSource();
        src.buffer = buf;
        var bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = 2300;
        bp.Q.value = 0.9;
        var g = ctx.createGain();
        g.gain.setValueAtTime(1.4, now);
        src.connect(bp);
        bp.connect(g);
        g.connect(ctx.destination);
        src.start(now);
        var o = ctx.createOscillator(),
          og = ctx.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(190, now);
        o.frequency.exponentialRampToValueAtTime(70, now + 0.08);
        og.gain.setValueAtTime(0.55, now);
        og.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        o.connect(og);
        og.connect(ctx.destination);
        o.start(now);
        o.stop(now + 0.12);
      } catch {}
    }
    function snap(sound) {
      arm.style.transition = "transform .085s cubic-bezier(.7,0,1,.6)";
      arm.style.transform = "rotate(0deg)";
      if (sound) clack();
      setTimeout(function () {
        alt = !alt;
        body.style.animation =
          (alt ? "clPunchA" : "clPunchB") + " .42s cubic-bezier(.2,.8,.3,1)";
        if (flash)
          flash.style.animation =
            (alt ? "clFlashA" : "clFlashB") + " .38s ease-out";
        frozen = frames();
        tOpen = setTimeout(function () {
          arm.style.transition = "transform .45s cubic-bezier(.2,1.4,.4,1)";
          arm.style.transform = "rotate(-21deg)";
          setTimeout(function () {
            busy = false;
          }, 380);
        }, 260);
        setTimeout(function () {
          frozen = null;
        }, 1600);
      }, 85);
    }
    function clap() {
      if (busy) return;
      busy = true;
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === "suspended") ctx.resume();
      } catch {}
      nTake++;
      take.textContent = (nTake < 10 ? "0" : "") + nTake;
      take.style.animation = "none";
      void take.offsetWidth;
      take.style.animation = "clWrite .3s cubic-bezier(.45,.1,.6,.95) forwards";
      snap(true);
    }
    btn.addEventListener("click", clap);
    btn.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        clap();
      }
    });
    var reduce =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var tGo = null,
      tOpen = null,
      shown = false;
    function go() {
      shown = true;
      root.classList.add("kl-go");
      tGo = setTimeout(
        function () {
          snap(false);
        },
        reduce ? 0 : 680,
      );
    }
    function reset() {
      shown = false;
      clearTimeout(tGo);
      clearTimeout(tOpen);
      busy = true;
      root.classList.remove("kl-go");
      root.classList.add("kl-reset");
      arm.style.transition = "none";
      arm.style.transform = "rotate(-21deg)";
      body.style.animation = "";
      if (flash) flash.style.animation = "";
      take.style.animation = "";
      void root.offsetWidth;
      root.classList.remove("kl-reset");
    }
    if (!("IntersectionObserver" in window)) go();
    else
      new IntersectionObserver(
        function (es) {
          var e = es[0];
          if (e.isIntersecting && e.intersectionRatio >= 0.6 && !shown) go();
          else if (!e.isIntersecting && shown) reset();
        },
        { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
      ).observe(root);
  }
  function prMap(root) {
    if (!root || root.dataset.dm) return;
    root.dataset.dm = "1";
    if (!("IntersectionObserver" in window)) {
      root.classList.add("dm-go");
      return;
    }
    new IntersectionObserver(
      function (es) {
        var e = es[0];
        if (e.isIntersecting && e.intersectionRatio >= 0.15)
          root.classList.add("dm-go");
        else if (!e.isIntersecting && root.classList.contains("dm-go")) {
          root.classList.remove("dm-go");
          root.classList.add("dm-reset");
          void root.offsetWidth;
          root.classList.remove("dm-reset");
        }
      },
      { threshold: [0, 0.15, 0.35] },
    ).observe(root);
  }
  function prReveal(root, cls) {
    if (!root) return;
    if (!("IntersectionObserver" in window)) {
      root.classList.add(cls);
      return;
    }
    new IntersectionObserver(
      function (es) {
        var e = es[0];
        if (
          e.isIntersecting &&
          e.intersectionRatio >=
            Math.max(
              0.05,
              Math.min(
                0.4,
                (window.innerHeight * 0.5) / Math.max(1, root.offsetHeight),
              ) - 0.02,
            )
        )
          root.classList.add(cls);
        else if (!e.isIntersecting && root.classList.contains(cls)) {
          root.classList.remove(cls);
          root.classList.add("kl-reset");
          void root.offsetWidth;
          root.classList.remove("kl-reset");
        }
      },
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
    ).observe(root);
  }
  const el = document.querySelector(".kl"),
    tp = document.querySelector(".tp");
  prSlate(el);
  prReveal(tp, "tp-go");
  prNav();
  prReveal(document.querySelector(".pr-corner"), "pc-go");
  prParallax(document.querySelector(".pr-photo"), ".pr-layer", true);
  prReveal(document.querySelector(".desk"), "desk-go");
  prReveal(document.querySelector(".steps"), "st-go");
  prMap(document.querySelector(".dm"));
  (function () {
    var st = document.querySelector(".steps");
    if (!st || st.dataset.sj) return;
    st.dataset.sj = "1";
    var fill = st.querySelector(".track-fill"),
      track = st.querySelector(".track"),
      nums = st.querySelectorAll(".st-num"),
      raf = 0,
      fr = [],
      D = 2600;
    function measure() {
      var tr = track.getBoundingClientRect(),
        vis = tr.width > 0 && getComputedStyle(track).display !== "none";
      fr = [].map.call(nums, function (n, i) {
        if (!vis) return (i + 0.15) / nums.length;
        var r = n.getBoundingClientRect();
        return Math.max(
          0,
          Math.min(1, (r.left + r.width / 2 - tr.left) / tr.width),
        );
      });
    }
    function set(p) {
      fill.style.transform = "scaleX(" + p.toFixed(4) + ")";
      for (var i = 0; i < nums.length; i++)
        nums[i].classList.toggle("on", p > 0 && p >= fr[i] - 0.003);
    }
    function ease(t) {
      return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    }
    function run() {
      cancelAnimationFrame(raf);
      measure();
      var t0 = performance.now();
      (function f(now) {
        var t = Math.min(1, (now - t0) / D);
        set(Math.max(0.0001, ease(t)));
        if (t < 1) raf = requestAnimationFrame(f);
      })(t0);
    }
    function reset() {
      cancelAnimationFrame(raf);
      set(0);
    }
    if (
      window.matchMedia &&
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      measure();
      set(1);
      return;
    }
    reset();
    if (!("IntersectionObserver" in window)) {
      run();
      return;
    }
    new IntersectionObserver(
      function (es) {
        if (es[0].isIntersecting) run();
        else reset();
      },
      { threshold: 0, rootMargin: "0px 0px -30% 0px" },
    ).observe(st);
  })();
  (function () {
    var t = document.getElementById("mnav");
    if (!t || t.dataset.mj) return;
    t.dataset.mj = "1";
    [].forEach.call(
      document.querySelectorAll("#top header nav a"),
      function (a) {
        a.addEventListener("click", function () {
          t.checked = false;
        });
      },
    );
  })();
  prParallax(document.querySelector(".desk"), ".desk-move", false);
  prFilm();
  prLazyVid();
  prBag();
  prWy();
  prHero();
  prSet();
  startMotion();
  document.querySelectorAll(".cnt").forEach(prCount);
  prReveal(document.querySelector(".lg-grid"), "lg-go");
  prReveal(document.querySelector(".kb-scope"), "kb-go");
  prReveal(document.querySelector(".sd-scope"), "sd-go");
})();
