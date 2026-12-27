(() => {
  var top = document.getElementById("top");
  if (!top) return;
  top.setAttribute("data-anim", "1");
  var hex = "0123456789abcdef";
  function rnd(n) {
    var s = "";
    for (var i = 0; i < n; i++) s += hex[(Math.random() * 16) | 0];
    return s;
  }
  var code = top.querySelector(".an1 .code");
  if (code) {
    var h = "";
    for (var r = 0; r < 70; r++) {
      var line = "";
      for (var k = 0; k < 70; k++) line += rnd(4) + " ";
      h += "<div>" + line + line + "</div>";
    }
    code.innerHTML = h;
  }
  (function () {
    var lay = document.createElement("div");
    lay.className = "ds-words";
    var an = top.querySelector(".ds-anim");
    if (!an) return;
    an.appendChild(lay);
    var W2 = [
      "Ihre Daten",
      "privat",
      "sicher",
      "verschlüsselt",
      "geschützt",
      "SSL",
      "vertraulich",
      "Datenschutz",
      "HTTPS",
      "anonym",
      "IP geschützt",
      "Ihr OK zählt",
    ];
    function spawn(x, y, cls) {
      var s = document.createElement("span");
      s.textContent = W2[(Math.random() * W2.length) | 0];
      if (cls) s.className = cls;
      s.style.left = x + "px";
      s.style.top = y + "px";
      lay.appendChild(s);
      setTimeout(function () {
        s.remove();
      }, 5100);
    }
    function blocked(x, y, w, h, r) {
      var els = top.querySelectorAll(
        ".ds-photo,.ds-sign,.ds-copy > *,header,.ds-words span",
      );
      for (var i = 0; i < els.length; i++) {
        var q = els[i].getBoundingClientRect();
        if (!q.width) continue;
        var pad = els[i].classList.contains("ds-photo") ? 36 : 14;
        var L = q.left - r.left - pad,
          T = q.top - r.top - pad,
          R = q.right - r.left + pad,
          B = q.bottom - r.top + pad;
        if (x < R && x + w > L && y < B && y + h > T) return true;
      }
      return false;
    }
    function auto() {
      if (document.hidden) return;
      var r = top.getBoundingClientRect();
      if (r.bottom < 0) return;
      for (var k = 0; k < 40; k++) {
        var w = 170,
          h = 24,
          x = 20 + Math.random() * (r.width - w - 40),
          y = 90 + Math.random() * (r.height - h - 120);
        if (!blocked(x, y, w, h, r)) {
          spawn(x, y);
          return;
        }
      }
    }
    setInterval(function () {
      if (lay.childElementCount < 7) auto();
    }, 700);
    var lt = 0;
    top.addEventListener("mousemove", function (e) {
      var n = Date.now();
      if (n - lt < 380 || lay.childElementCount > 11) return;
      var r = top.getBoundingClientRect(),
        x = e.clientX - r.left + 14,
        y = e.clientY - r.top - 24;
      if (blocked(x, y, 150, 22, r)) return;
      lt = n;
      spawn(x, y, "hv");
    });
  })();

  (function () {
    var el = document.querySelector(".ds-vault-code span");
    if (!el) return;
    var hx = "0123456789abcdef",
      W = ["geschützt", "verschlüsselt", "sicher", "privat"],
      w = 0;
    function rnd() {
      var s = "";
      for (var i = 0; i < 12; i++) {
        s += hx[(Math.random() * 16) | 0];
        if (i % 4 == 3 && i < 11) s += " ";
      }
      return s;
    }
    function cycle() {
      var n = 0;
      el.classList.remove("ok");
      var iv = setInterval(function () {
        el.textContent = rnd();
        if (++n > 14) {
          clearInterval(iv);
          el.textContent = "✓ " + W[w++ % W.length];
          el.classList.add("ok");
          setTimeout(cycle, 2200);
        }
      }, 90);
    }
    cycle();
  })();

  (function () {
    var t = document.querySelector(".ds-tog");
    if (t)
      setInterval(function () {
        t.classList.toggle("on");
      }, 1800);
    var ip = document.querySelector("[data-ip]");
    if (ip) {
      var step = 0;
      setInterval(function () {
        step = (step + 1) % 4;
        var a = 84,
          b = 150 + ((Math.random() * 9) | 0),
          c = (Math.random() * 250) | 0,
          d = (Math.random() * 250) | 0;
        if (step < 2) {
          ip.classList.remove("ok");
          ip.textContent = a + "." + b + "." + c + "." + d;
        } else {
          ip.classList.add("ok");
          ip.textContent = a + "." + b + ".•••.•••";
        }
      }, 1300);
    }
  })();

  (function () {
    var s = document.querySelector(".ds-srv");
    if (!s) return;
    var st = s.querySelector(".sv-status span"),
      dp = s.querySelector("[data-sv-pct]"),
      busy = false;
    function backup() {
      if (busy) return;
      busy = true;
      s.classList.add("backup");
      var p = 0;
      st.textContent = "Backup läuft …";
      var iv = setInterval(function () {
        p += 4;
        dp.textContent = "BACKUP " + Math.min(p, 100) + "%";
        if (p >= 100) {
          clearInterval(iv);
          dp.textContent = "SSL · ON";
          st.textContent = "✓ Gesichert · Daten verschlüsselt";
          s.classList.remove("backup");
          setTimeout(function () {
            st.textContent = "Server online · Daten verschlüsselt";
            busy = false;
          }, 2600);
        }
      }, 120);
    }
    s.addEventListener("click", backup);
    s.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        backup();
      }
    });
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (es) {
          es.forEach(function (e) {
            if (e.isIntersecting) {
              s.classList.add("in");
              io.disconnect();
            }
          });
        },
        { threshold: 0.3 },
      );
      io.observe(s);
    } else s.classList.add("in");
  })();

  (function () {
    var sec = document.getElementById("datenschutz"),
      btn = document.querySelector(".ds-more");
    if (!sec || !btn) return;
    var lab = btn.querySelector("span");
    function set(o) {
      sec.classList.toggle("more-open", o);
      lab.textContent = o ? "Weniger anzeigen" : "Weitere Fragen anzeigen";
      btn.setAttribute("aria-expanded", o ? "true" : "false");
    }
    btn.addEventListener("click", function () {
      set(!sec.classList.contains("more-open"));
    });

    function openDetail(hash) {
      const detail = document.getElementById(hash.slice(1));
      if (detail?.tagName !== "DETAILS") return;
      if (detail.classList.contains("ds-extra")) set(true);
      detail.open = true;
      return detail;
    }
    document
      .querySelectorAll('.ds-index a,.ds-chip[href^="#"]')
      .forEach((a) => {
        a.addEventListener("click", () => openDetail(a.hash));
      });
    openDetail(location.hash);
    window.addEventListener("hashchange", () =>
      openDetail(location.hash)?.scrollIntoView(),
    );
  })();

  (function () {
    var s = document.querySelector(".ds-srv"),
      b = document.querySelector(".ds-more"),
      sec = document.getElementById("datenschutz");
    if (!s || !b) return;
    function fit() {
      sec.style.removeProperty("padding-bottom");
      s.style.removeProperty("margin-bottom");
      if (sec.classList.contains("more-open")) return;
      if (window.innerWidth < 761) return;
      var g = s.querySelector(".sv-svg"),
        H = g.getBoundingClientRect().height;
      s.style.setProperty("margin-top", "40px", "important");
      var feet = s.getBoundingClientRect().top + (H * 332) / 362,
        d = b.getBoundingClientRect().bottom - feet;
      s.style.setProperty(
        "margin-top",
        Math.max(40, 40 + d) + "px",
        "important",
      );
    }
    window.addEventListener("resize", fit);
    window.addEventListener("load", fit);
    setTimeout(fit, 300);
    setTimeout(fit, 1200);
    setTimeout(fit, 3000);
    document.querySelectorAll(".ds-acc details").forEach(function (d) {
      d.addEventListener("toggle", function () {
        setTimeout(fit, 30);
      });
    });
    b.addEventListener("click", function () {
      setTimeout(fit, 40);
    });
  })();

  (function () {
    var s = document.querySelector(".ds-kx-sec");
    if (!s) return;
    if (!("IntersectionObserver" in window)) {
      s.classList.add("in");
      return;
    }
    var io = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            s.classList.add("in");
            io.disconnect();
          }
        });
      },
      { threshold: 0.15 },
    );
    io.observe(s);
    setTimeout(function () {
      if (s.getBoundingClientRect().top < innerHeight) s.classList.add("in");
    }, 800);
  })();

  (function () {
    var s = document.querySelector(".ds-srv"),
      idx = document.querySelector(".ds-index"),
      acc = document.querySelector(".ds-acc");
    if (!s || !idx || !acc) return;
    function place() {
      if (window.innerWidth < 761) {
        if (s.nextElementSibling !== acc) acc.parentNode.insertBefore(s, acc);
        s.style.removeProperty("margin-top");
        s.style.removeProperty("margin-bottom");
      } else if (s.parentNode !== idx) {
        idx.appendChild(s);
      }
    }
    place();
    window.addEventListener("resize", place);
    setTimeout(place, 300);
  })();
  var c = document.querySelector(".ds-credits");
  if (c && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            c.classList.add("go");
            io.disconnect();
          }
        });
      },
      { threshold: 0.3 },
    );
    io.observe(c);
  }

  const menu = document.getElementById("mnav");
  top.querySelectorAll("header nav a").forEach((a) => {
    a.addEventListener("click", () => {
      menu.checked = false;
    });
  });
})();
