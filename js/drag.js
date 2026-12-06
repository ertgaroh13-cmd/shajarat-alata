/* =========================================================
   سحب وإفلات موحّد باللمس والماوس (Pointer Events)
   Drag.make(el, { onDrop(x,y,el) → "keep" | "wrong" | anything,
                   onMove(x,y), onTap(el), onStart(el) })
   ========================================================= */
(function () {
  const BOUNCE = "cubic-bezier(.3,1.6,.5,1)";

  window.Drag = {
    make(el, opts) {
      opts = opts || {};
      el.style.touchAction = "none";
      el.classList.add("draggable");
      let id = null, sx = 0, sy = 0, moved = false;

      el.addEventListener("pointerdown", e => {
        if (el.dataset.locked || id !== null) return;
        if (e.button !== undefined && e.button > 0) return;
        id = e.pointerId; sx = e.clientX; sy = e.clientY; moved = false;
        try { el.setPointerCapture(id); } catch (_) {}
        el.getAnimations().forEach(a => a.cancel());
        if (opts.onStart) opts.onStart(el);
      });

      el.addEventListener("pointermove", e => {
        if (e.pointerId !== id) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (!moved && Math.hypot(dx, dy) > 7) { moved = true; el.classList.add("is-dragging"); }
        if (!moved) return;
        el.style.transform = `translate(${dx}px,${dy}px) scale(1.1) rotate(${Math.max(-12, Math.min(12, dx * 0.06))}deg)`;
        if (opts.onMove) opts.onMove(e.clientX, e.clientY);
      });

      const end = e => {
        if (e.pointerId !== id) return;
        id = null;
        el.classList.remove("is-dragging");
        if (!moved) { el.style.transform = ""; if (opts.onTap) opts.onTap(el); return; }
        const res = e.type === "pointercancel" ? null : (opts.onDrop ? opts.onDrop(e.clientX, e.clientY, el) : null);
        if (res !== "keep") Drag.home(el, res === "wrong");
      };
      el.addEventListener("pointerup", end);
      el.addEventListener("pointercancel", end);
    },

    /* ترجع القطعة لمكانها بارتداد (وتهتز إذا كانت غلط) */
    home(el, wrong) {
      const from = el.style.transform || "none";
      el.style.transform = "";
      const frames = wrong
        ? [{ transform: from }, { transform: "translate(0,0) rotate(-8deg)", offset: .7 }, { transform: "translate(0,0) rotate(6deg)", offset: .82 }, { transform: "translate(0,0) rotate(-3deg)", offset: .92 }, { transform: "none" }]
        : [{ transform: from }, { transform: "none" }];
      el.animate(frames, { duration: wrong ? 750 : 450, easing: wrong ? "ease-out" : BOUNCE });
    },

    /* أي منطقة تحت النقطة؟ */
    hit(x, y, zones, pad) {
      pad = pad == null ? 12 : pad;
      return zones.find(z => {
        const r = z.getBoundingClientRect();
        return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
      }) || null;
    },

    /* تظليل المنطقة اللي تحت الإصبع أثناء السحب */
    highlight(x, y, zones) {
      const z = this.hit(x, y, zones);
      zones.forEach(o => o.classList.toggle("is-over", o === z));
      return z;
    },
    clear(zones) { zones.forEach(o => o.classList.remove("is-over")); }
  };
})();
