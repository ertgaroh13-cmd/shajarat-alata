/* =========================================================
   الغصن الأول «صنبور يبكي!»
   قطرات تملأ الكوب، ونلفّ المقبض (سحب دائري أو لمسات) لين ينقفل
   ========================================================= */
Stages.define({
  num: 1,
  mount(area, api) {
    area.innerHTML = `
      <div class="g-faucet">
        <div class="faucet-art"></div>
        <div class="g-chips">
          <div class="chip chip-sci">💧 ماء مهدر: <b class="lit">٠٫٠٠</b> لتر</div>
          <div class="chip chip-meter" aria-label="مقدار قفل الصنبور"><span class="meter-label">القفل</span><span class="meter"><i></i></span></div>
        </div>
      </div>`;

    const svg = Art.mount(area.querySelector(".faucet-art"), "faucet");
    const host = area.querySelector(".faucet-art");
    const handle = svg.querySelector("#fc-handle");
    const pivot = svg.querySelector("#fc-pivot");
    const water = svg.querySelector("#fc-water");
    const wave = svg.querySelector("#fc-wave-wrap");
    const drops = svg.querySelector("#fc-drops");
    const litEl = area.querySelector(".lit");
    const meter = area.querySelector(".meter i");

    const MAX = 270;              // درجات اللف المطلوبة
    const EMPTY = 278, FULL = 206; // مستوى الماء داخل الكوب
    let turned = 0, level = 0, litres = 0, done = false, timer = null, lastTick = 0;
    const fmt = n => n.toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    function render() {
      handle.setAttribute("transform", `rotate(${turned} 120 52)`);
      meter.style.width = (turned / MAX * 100) + "%";
      const top = EMPTY - level * (EMPTY - FULL);
      water.setAttribute("y", top);
      water.setAttribute("height", 292 - top);
      wave.setAttribute("transform", `translate(0 ${top - EMPTY})`);
    }

    /* ---------- القطرات ---------- */
    function scheduleDrop() {
      clearTimeout(timer);
      if (done) return;
      timer = setTimeout(drop, 650 + (turned / MAX) * 1700);
    }
    function drop() {
      if (done || !area.isConnected) return;
      const d = document.createElementNS("http://www.w3.org/2000/svg", "path");
      d.setAttribute("d", "M207 128 q-6 9 0 12 q6 -3 0 -12Z");
      d.setAttribute("fill", "#5BC0EB");
      drops.appendChild(d);
      const top = EMPTY - level * (EMPTY - FULL);
      const a = d.animate([{ transform: "translateY(0) scaleY(.6)" }, { transform: `translateY(${top - 140}px) scaleY(1.2)` }],
        { duration: 520, easing: "cubic-bezier(.5,0,1,1)" });
      a.onfinish = () => {
        d.remove();
        if (done) return;
        Sound.play("drop", { noDuck: true });
        level = Math.min(1, level + 0.075);
        litres += 0.05;
        litEl.textContent = fmt(litres);
        litEl.parentElement.classList.remove("bump"); void litEl.offsetWidth; litEl.parentElement.classList.add("bump");
        render();
        if (level >= 1) overflow();
      };
      scheduleDrop();
    }
    function overflow() {
      host.classList.remove("is-overflow"); void host.offsetWidth; host.classList.add("is-overflow");
      api.hint("فاض الكوب! 💦 هيّا نكمل لفّ المقبض بسرعة", "bad");
      // نفرّغ الكوب بنعومة ونكمل
      const start = level, t0 = performance.now();
      const step = now => {
        const p = Math.min(1, (now - t0) / 900);
        level = start * (1 - p); render();
        if (p < 1) requestAnimationFrame(step);
      };
      setTimeout(() => requestAnimationFrame(step), 500);
    }

    /* ---------- لفّ المقبض ---------- */
    function addTurn(deg) {
      if (done) return;
      turned = Math.max(0, Math.min(MAX, turned + deg));
      host.classList.add("is-turning");
      if (Math.abs(turned - lastTick) >= 30) { Sound.play("click", { noDuck: true }); lastTick = turned; }
      render();
      if (turned >= MAX) finish();
    }
    function tweenTurn(deg) {
      const from = turned, t0 = performance.now(), dur = Fx.reduced ? 1 : 380;
      const step = now => {
        const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        addTurn(from + deg * e - turned);
        if (p < 1 && !done) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      api.instruct(turned + deg >= MAX ? "آخر لفّة…" : "ممتاز! نكمل اللف 🔄");
    }

    let pid = null, lastAng = 0, moved = 0;
    const center = () => { const r = pivot.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const angle = (x, y) => { const [cx, cy] = center(); return Math.atan2(y - cy, x - cx) * 180 / Math.PI; };

    handle.style.cursor = "grab";
    handle.style.touchAction = "none";
    svg.style.touchAction = "pan-y";
    handle.setAttribute("tabindex", "0");
    handle.setAttribute("role", "button");
    handle.setAttribute("aria-label", "مقبض الصنبور: نلفّه لنقفله");

    handle.addEventListener("pointerdown", e => {
      if (done) return;
      pid = e.pointerId; moved = 0; lastAng = angle(e.clientX, e.clientY);
      try { handle.setPointerCapture(pid); } catch (_) {}
      e.preventDefault();
    });
    handle.addEventListener("pointermove", e => {
      if (e.pointerId !== pid) return;
      const a = angle(e.clientX, e.clientY);
      let d = a - lastAng;
      if (d > 180) d -= 360; if (d < -180) d += 360;
      lastAng = a;
      moved += Math.abs(d);
      if (d > 0) addTurn(d);          // اتجاه عقارب الساعة يقفل
    });
    const up = e => {
      if (e.pointerId !== pid) return;
      pid = null;
      if (moved < 8) tweenTurn(90);   // لمسة = ربع لفّة
      else if (!done) api.instruct("ممتاز! نكمل اللف 🔄");
    };
    handle.addEventListener("pointerup", up);
    handle.addEventListener("pointercancel", up);
    handle.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tweenTurn(90); } });

    function finish() {
      if (done) return;
      done = true;
      clearTimeout(timer);
      host.classList.add("is-closed");
      handle.style.cursor = "default";
      Fx.sparkleAt(handle, { count: 22, spread: 90 });
      api.complete("أحسنّا! أقفلنا الصنبور ووفّرنا الماء 💧");
    }

    render();
    setTimeout(scheduleDrop, 600);
  }
});
