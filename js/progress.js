/* =========================================================
   شريط التقدّم على شكل شجرة صغيرة بـ ٥ أغصان
   ========================================================= */
(function () {
  let svg, label, host;
  const AR = ["٠", "١", "٢", "٣", "٤", "٥"];

  window.Progress = {
    mount(el) {
      host = el;
      svg = Art.mount(el.querySelector(".pt-art"), "progress-tree");
      label = el.querySelector(".pt-label");
    },
    show(on) { document.body.classList.toggle("journey-on", !!on); },
    /* done = عدد الأغصان المكتملة، current = رقم الغصن الحالي */
    set(done, current) {
      if (!svg) return;
      const grow = svg.querySelector(".pt-grow");
      // نسبة الغصن الرئيسي: كل غصن يكتمل يمد الغصن لنقطته
      const stops = [0, 14, 30, 47, 66, 88];
      grow.style.strokeDashoffset = 100 - stops[Math.min(done, 5)];
      svg.querySelectorAll(".pt-node").forEach(n => {
        const k = +n.dataset.n;
        const wasDone = n.classList.contains("done");
        n.classList.toggle("done", k <= done);
        n.classList.toggle("current", k === current && k > done);
        if (k <= done && !wasDone) {
          setTimeout(() => {
            const leaves = n.querySelector(".pt-leaves");
            Fx.sparkleAt(leaves, { count: 14, spread: 50 });
            Sound.play("sparkle");
          }, 1300);
        }
      });
      if (label) label.textContent = AR[Math.min(done, 5)] + " / ٥";
      host.setAttribute("aria-label", "اكتمل " + AR[Math.min(done, 5)] + " من ٥ أغصان");
    }
  };
})();
