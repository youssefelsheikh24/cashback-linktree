/* ===========================================================
   CashBack — Creative Agency  ·  Link config + interactions
   -----------------------------------------------------------
   EDIT LINKS HERE. Replace the placeholder URLs below with the
   real ones. Everything on the page reads from this object.
   =========================================================== */

const CONFIG = {
  links: {
    portfolio: "https://www.cashback.marketing",
    instagram: "https://www.instagram.com/cashback.marketingagency/",
    facebook:  "https://www.facebook.com/profile.php?id=100087622567691",
    tiktok:    "https://www.tiktok.com/@cashback.9",
    whatsapp:  "WHATSAPP_URL",
  },
  // Social row (top of page) — reuses the same URLs.
  socials: {
    instagram: "https://www.instagram.com/cashback.marketingagency/",
    facebook:  "https://www.facebook.com/profile.php?id=100087622567691",
    tiktok:    "https://www.tiktok.com/@cashback.9",
    whatsapp:  "WHATSAPP_URL",
  },
};

(function () {
  "use strict";

  /* ---- Wire URLs from CONFIG into the DOM ---- */
  function applyHref(el, url) {
    if (!el) return;
    if (!url || /_URL$/.test(url)) {
      // Placeholder still in place → keep it obvious + non-navigating.
      el.setAttribute("href", "#");
      el.setAttribute("aria-disabled", "true");
      el.dataset.placeholder = "true";
      el.addEventListener("click", function (e) { e.preventDefault(); });
      return;
    }
    el.setAttribute("href", url);
    el.removeAttribute("aria-disabled");
  }

  document.querySelectorAll("[data-link]").forEach(function (el) {
    applyHref(el, CONFIG.links[el.dataset.link]);
  });
  document.querySelectorAll("[data-net]").forEach(function (el) {
    applyHref(el, CONFIG.socials[el.dataset.net]);
  });

  /* ---- Staggered reveal on load / scroll ---- */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var reveals = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var i = 0;
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = Math.min(i, 9) * 90; // premium stagger, capped
        i++;
        setTimeout(function () { el.classList.add("is-in"); }, delay);
        obs.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---- Background video: fade in when ready, pause when hidden ---- */
  var bgVideo = document.getElementById("bgVideo");
  if (bgVideo) {
    if (reduce) {
      bgVideo.pause();
      try { bgVideo.removeAttribute("autoplay"); } catch (e) {}
    } else {
      var showVideo = function () { bgVideo.classList.add("is-ready"); };
      if (bgVideo.readyState >= 2) showVideo();
      else bgVideo.addEventListener("loadeddata", showVideo, { once: true });
      // Autoplay can be blocked; nudge it.
      var p = bgVideo.play && bgVideo.play();
      if (p && p.catch) p.catch(function () {});
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) bgVideo.pause();
        else { var q = bgVideo.play(); if (q && q.catch) q.catch(function () {}); }
      });
    }
  }

  /* ---- Lightweight gold particles (canvas, GPU-friendly) ---- */
  var canvas = document.getElementById("particles");
  if (canvas && !reduce) {
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, parts = [];

    function resize() {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(46, (W * H) / 24000));
      parts = [];
      for (var k = 0; k < count; k++) {
        parts.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: Math.random() * 1.4 + 0.4,
          vy: Math.random() * 0.18 + 0.04,
          vx: (Math.random() - 0.5) * 0.12,
          a: Math.random() * 0.4 + 0.15,
          tw: Math.random() * Math.PI * 2,
        });
      }
    }

    var running = true;
    function tick() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (var k = 0; k < parts.length; k++) {
        var p = parts[k];
        p.y -= p.vy; p.x += p.vx; p.tw += 0.02;
        if (p.y < -6) { p.y = H + 6; p.x = Math.random() * W; }
        if (p.x < -6) p.x = W + 6; else if (p.x > W + 6) p.x = -6;
        var alpha = p.a * (0.6 + 0.4 * Math.sin(p.tw));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(212, 175, 55, " + alpha.toFixed(3) + ")";
        ctx.shadowColor = "rgba(212, 175, 55, 0.6)";
        ctx.shadowBlur = 6;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }

    resize();
    tick();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", function () {
      running = !document.hidden;
      if (running) tick();
    });
  }
})();
