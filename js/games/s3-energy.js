/* =========================================================
   الغصن الثالث «الفصل فاضي… والأنوار شغالة!»
   نلمس كل جهاز لنطفئه، ومؤشر الطاقة ينزل مع كل جهاز
   ========================================================= */
Stages.define({
  num: 3,
  mount(area, api) {
    area.innerHTML = `
      <div class="g-energy">
        <div class="class-art"></div>
        <div class="energy-panel">
          <div class="meter-art"></div>
          <div class="energy-read">
            <span class="er-label">استهلاك الطاقة</span>
            <b class="er-num">١٠٠٪</b>
            <span class="er-off">أطفأنا <b class="off-cnt">٠</b> من ٥ أجهزة</span>
          </div>
        </div>
      </div>`;

    const svg = Art.mount(area.querySelector(".class-art"), "classroom");
    const meter = Art.mount(area.querySelector(".meter-art"), "energy-meter");
    const needle = meter.querySelector(".em-needle");
    const warm = svg.querySelector(".cl-warm");
    const numEl = area.querySelector(".er-num");
    const cntEl = area.querySelector(".off-cnt");
    const devices = [...svg.querySelectorAll(".cl-dev")];
    const TOTAL = devices.length;
    let off = 0, level = 100;

    function turnOff(dev) {
      if (dev.classList.contains("is-off") || api.finished) return;
      dev.classList.add("is-off");
      dev.setAttribute("aria-pressed", "true");
      off++;
      Sound.play(dev.dataset.device === "fan" || dev.dataset.device === "ac" ? "click" : "pop");
      Fx.sparkleAt(dev.querySelector(".cl-hit"), { count: 10, spread: 50 });

      // مؤشر الطاقة ينزل
      const prev = level;
      level = Math.round(100 * (TOTAL - off) / TOTAL);
      needle.style.transform = `rotate(${-80 + 160 * level / 100}deg)`;
      Fx.countUp(numEl, level, { from: prev, duration: 700, format: n => Fx.toAr(n) + "٪" });
      cntEl.textContent = Fx.toAr(off);

      // الإضاءة الدافئة تخف مع كل نور ينطفئ
      const lightsOn = devices.filter(d => d.dataset.device.startsWith("l") && !d.classList.contains("is-off")).length;
      warm.style.opacity = (0.16 * lightsOn / 3).toFixed(3);

      if (off < TOTAL) api.hint(`أطفأنا ${dev.dataset.name} 👍 بقي ${Fx.toAr(TOTAL - off)}`, "good");
      else setTimeout(() => api.complete("أطفأنا كل الأجهزة! وفّرنا الطاقة لوطننا ⚡"), 500);
    }

    devices.forEach(dev => {
      dev.addEventListener("click", () => turnOff(dev));
      dev.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); turnOff(dev); } });
      dev.setAttribute("aria-pressed", "false");
    });
  }
});
