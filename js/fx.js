/* =========================================================
   مؤثرات: بريق، عدّ أرقام، خلفية طافية، توهّج عند اللمس
   ========================================================= */
(function () {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COLORS = ["#C9A15A", "#FBE3A0", "#E0457B", "#42A777", "#008A89", "#FFFFFF"];
  let layer;

  function getLayer() {
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "fx-layer";
      layer.setAttribute("aria-hidden", "true");
      document.body.appendChild(layer);
    }
    return layer;
  }

  const toAr = n => Number(n).toLocaleString("ar-SA");

  window.Fx = {
    reduced,
    toAr,

    /* بريق ينطلق من نقطة */
    sparkle(x, y, opts) {
      opts = opts || {};
      const count = reduced ? 0 : (opts.count || 12);
      const spread = opts.spread || 70;
      const L = getLayer();
      for (let i = 0; i < count; i++) {
        const s = document.createElement("span");
        const star = Math.random() < 0.55;
        s.className = "spark" + (star ? " star" : "");
        const size = (opts.size || 10) * (0.6 + Math.random() * 0.8);
        s.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;--c:${(opts.colors || COLORS)[i % (opts.colors || COLORS).length]}`;
        L.appendChild(s);
        const a = Math.random() * Math.PI * 2, d = spread * (0.4 + Math.random() * 0.8);
        const anim = s.animate([
          { transform: "translate(-50%,-50%) scale(0) rotate(0deg)", opacity: 1 },
          { transform: `translate(calc(-50% + ${Math.cos(a) * d * 0.6}px), calc(-50% + ${Math.sin(a) * d * 0.6}px)) scale(1.2) rotate(90deg)`, opacity: 1, offset: 0.4 },
          { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 20}px)) scale(0) rotate(180deg)`, opacity: 0 }
        ], { duration: 700 + Math.random() * 500, easing: "cubic-bezier(.2,.7,.3,1)" });
        anim.onfinish = () => s.remove();
      }
    },
    sparkleAt(el, opts) {
      const r = el.getBoundingClientRect();
      this.sparkle(r.left + r.width / 2, r.top + r.height / 2, opts);
    },

    /* عدّ رقم من الصفر */
    countUp(el, to, opts) {
      opts = opts || {};
      const dur = reduced ? 0 : (opts.duration || 1400);
      const from = opts.from || 0;
      const fmt = opts.format || toAr;
      if (!dur) { el.textContent = fmt(to); return; }
      const t0 = performance.now();
      const step = now => {
        const p = Math.min(1, (now - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(Math.round(from + (to - from) * e));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },

    /* أوراق وأزهار تطفو في الخلفية */
    floatingBackground(host) {
      const small = window.innerWidth < 700;
      const items = reduced ? 4 : (small ? 9 : 14);
      for (let i = 0; i < items; i++) {
        const d = document.createElement("div");
        const isFlower = i % 3 === 2;
        d.className = "floater " + (isFlower ? "is-flower" : "is-leaf");
        d.innerHTML = Art.get(isFlower ? "flower" : "leaf");
        const size = (isFlower ? 16 : 20) + Math.random() * 18;
        d.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;` +
          `--dur:${14 + Math.random() * 14}s;--delay:${-Math.random() * 28}s;--drift:${(Math.random() * 80 - 40).toFixed(0)}px;--spin:${Math.random() < .5 ? -1 : 1};opacity:${(0.35 + Math.random() * 0.35).toFixed(2)}`;
        host.appendChild(d);
      }
    },

    /* بريق ✨ صغير يطلع بين فترة وفترة فوق عنصر */
    periodicTwinkle(el, every) {
      if (reduced) return;
      const tick = () => {
        const t = document.createElement("span");
        t.className = "twinkle";
        t.textContent = "✨";
        t.style.left = (10 + Math.random() * 80) + "%";
        t.style.top = (Math.random() * 70) + "%";
        el.appendChild(t);
        setTimeout(() => t.remove(), 1600);
      };
      setTimeout(tick, 1200);
      return setInterval(tick, every || 4500);
    },

    /* توهّج وبريق خفيف عند لمس أي زر أو عنصر تفاعلي */
    installTapGlow() {
      document.addEventListener("pointerdown", e => {
        const t = e.target.closest("button, .tappable");
        if (!t || t.disabled) return;
        t.classList.remove("tap-glow");
        void t.offsetWidth;
        t.classList.add("tap-glow");
        setTimeout(() => t.classList.remove("tap-glow"), 500);
        this.sparkle(e.clientX, e.clientY, { count: 5, spread: 34, size: 7 });
      }, { passive: true });
    }
  };
})();
