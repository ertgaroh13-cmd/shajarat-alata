/* =========================================================
   «شجرة العطاء الكبيرة» + لوحة الإنفوجرافيك الملخّصة + شاشة الشهادة
   ========================================================= */
(function () {
  const cfg = window.APP_CONFIG;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const SVGNS = "http://www.w3.org/2000/svg";
  const LEAF_COLORS = ["#42A777", "#2F8F5E", "#55BC89", "#7DD3A0", "#008A89", "#10A3A2"];
  const MAX_LEAVES = 90;

  /* أماكن الأوراق داخل تاج الشجرة (توزيع حلزوني منتظم) */
  function spot(i) {
    const k = i % MAX_LEAVES;
    const a = k * 2.39996;                       // الزاوية الذهبية
    const r = Math.sqrt((k + 0.6) / MAX_LEAVES);
    return { x: 200 + Math.cos(a) * 138 * r, y: 128 + Math.sin(a) * 92 * r, rot: (k * 47) % 80 - 40 };
  }

  function addLeaf(svg, i, isNew) {
    const p = spot(i);
    const outer = document.createElementNS(SVGNS, "g");
    outer.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.rot}) scale(${isNew ? 1.5 : 0.9})`);
    const inner = document.createElementNS(SVGNS, "g");
    inner.setAttribute("class", "bt-leaf" + (isNew ? " is-new" : ""));
    const use = document.createElementNS(SVGNS, "use");
    use.setAttribute("href", "#bt-leafShape");
    use.setAttribute("fill", isNew ? "#C9A15A" : LEAF_COLORS[i % LEAF_COLORS.length]);
    if (isNew) use.setAttribute("stroke", "#FFF6D8"), use.setAttribute("stroke-width", "1.5");
    inner.appendChild(use);
    outer.appendChild(inner);
    svg.querySelector("#bt-leaves").appendChild(outer);
    return { outer, p };
  }

  function addFlower(svg, x, y, delay) {
    const outer = document.createElementNS(SVGNS, "g");
    outer.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(0.7 + Math.random() * 0.5).toFixed(2)})`);
    const inner = document.createElementNS(SVGNS, "g");
    inner.setAttribute("class", "bt-flower");
    inner.style.animationDelay = `${delay}ms, ${delay + 600}ms`;
    const use = document.createElementNS(SVGNS, "use");
    use.setAttribute("href", "#bt-flowerShape");
    inner.appendChild(use);
    outer.appendChild(inner);
    svg.querySelector("#bt-flowers").appendChild(outer);
  }

  function svgToScreen(svg, x, y) {
    const pt = svg.createSVGPoint();
    pt.x = x; pt.y = y;
    const crown = svg.querySelector(".bt-crown");
    const m = (crown && crown.getScreenCTM()) || svg.getScreenCTM();
    const s = pt.matrixTransform(m);
    return { x: s.x, y: s.y };
  }

  /* =================== شاشة الشجرة الكبيرة =================== */
  async function tree(onCert) {
    const sec = document.createElement("section");
    sec.className = "screen finale-tree";
    sec.dataset.temp = "1";
    sec.innerHTML = `
      <header class="stage-head">
        <span class="branch-badge">🌳 شجرة العطاء الكبيرة</span>
        <h2 class="stage-title shimmer-text">نعلّق وعدنا على الشجرة</h2>
        <p class="stage-instr">اكتملت الأغصان الخمسة! نكتب الاسم ووعد العطاء 🍃</p>
      </header>

      <div class="bigtree-wrap">
        <div class="bigtree"></div>
        <div class="tree-badge">🍃 <b class="leaf-count">٠</b> وعد على الشجرة</div>
      </div>

      <form class="promise-card" novalidate>
        <label class="field">
          <span class="f-label">الاسم الثلاثي <i>(يظهر في الشهادة)</i></span>
          <input name="name" type="text" maxlength="40" autocomplete="off" placeholder="الاسم الأول واسم الأب والعائلة">
          <small class="f-err" data-for="name"></small>
        </label>

        <div class="field">
          <span class="f-label">الفئة</span>
          <div class="cat-grid" role="group" aria-label="الفئة">
            ${Cert.CATEGORIES.map(c => `
              <button type="button" class="cat-btn" data-cat="${c.id}" aria-pressed="false">
                <span class="cat-ico">${c.icon}</span><span>${c.label}</span>
              </button>`).join("")}
          </div>
          <small class="f-err" data-for="category"></small>
        </div>

        <div class="field grade-field" hidden>
          <span class="f-label">الصف</span>
          <div class="grade-chips" role="group" aria-label="الصف">
            ${cfg.grades.map(g => `<button type="button" class="chip-btn" data-grade="${esc(g)}" aria-pressed="false">${esc(g)}</button>`).join("")}
            <button type="button" class="chip-btn" data-grade="__other" aria-pressed="false">غير ذلك</button>
          </div>
          <input name="gradeOther" type="text" maxlength="30" placeholder="نكتب الصف" hidden>
          <small class="f-err" data-for="grade"></small>
        </div>

        <label class="field">
          <span class="f-label">وعد العطاء 🍃</span>
          <textarea name="promise" maxlength="110" rows="3" placeholder="مثال: أسقي نباتات الفصل كل أحد"></textarea>
          <span class="f-count"><b>٠</b> / ١١٠</span>
          <small class="f-err" data-for="promise"></small>
        </label>

        <button type="submit" class="btn btn-primary btn-promise">نعلّق الوعد على الشجرة 🍃</button>
      </form>

      <section class="summary" hidden aria-label="ملخص الرحلة">
        <h3 class="sum-title"><span class="shimmer-text">رحلتنا في أرقام</span> ✨</h3>
        <svg class="sum-line" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true"><path d="M10 20 C110 0 190 40 300 20 S490 0 590 20" pathLength="1"/></svg>
        <div class="sum-grid">
          ${[
            { art: "faucet", n: 20, unit: "لتر", label: "وفّرنا ماء" },
            { art: "bin-organic", n: 6, unit: "نفايات", label: "فرزنا ٦ نفايات" },
            { art: "energy-meter", n: 5, unit: "أجهزة", label: "أطفأنا ٥ أجهزة" },
            { art: "bird", n: 1, unit: "عصفورة", label: "سقينا عصفورة" },
            { art: "sapling", n: 1, unit: "شتلة", label: "زرعنا شتلة" }
          ].map((s, i) => `
            <div class="sum-item" style="--d:${i * 140}ms">
              <span class="sum-ico g4">${Art.get(s.art)}</span>
              <b class="sum-num" data-n="${s.n}">٠</b>
              <span class="sum-unit">${s.unit}</span>
              <span class="sum-label">${s.label}</span>
            </div>`).join("")}
        </div>
        <button class="btn btn-primary btn-cert">استلام الشهادة 🏅</button>
      </section>`;

    App.go(sec);

    const svg = Art.mount(sec.querySelector(".bigtree"), "big-tree");
    const countEl = sec.querySelector(".leaf-count");
    const all = await Store.listParticipants();
    all.slice(-MAX_LEAVES).forEach((_, i) => addLeaf(svg, i, false));
    Fx.countUp(countEl, all.length, { duration: 900 });

    /* ---------- النموذج ---------- */
    const form = sec.querySelector(".promise-card");
    const nameI = form.elements.name, promiseI = form.elements.promise, otherI = form.elements.gradeOther;
    const gradeField = form.querySelector(".grade-field");
    let category = null, grade = null;

    const err = (k, msg) => {
      const e = form.querySelector(`.f-err[data-for="${k}"]`);
      e.textContent = msg || "";
      e.classList.toggle("is-on", !!msg);
    };

    form.querySelectorAll(".cat-btn").forEach(b => b.addEventListener("click", () => {
      category = b.dataset.cat;
      form.querySelectorAll(".cat-btn").forEach(x => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
      const isStudent = Cert.cat(category).grade;
      gradeField.hidden = !isStudent;
      if (!isStudent) grade = null;
      err("category");
      Sound.play("pop", { noDuck: true });
    }));
    form.querySelectorAll(".chip-btn").forEach(b => b.addEventListener("click", () => {
      grade = b.dataset.grade;
      form.querySelectorAll(".chip-btn").forEach(x => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
      otherI.hidden = grade !== "__other";
      if (!otherI.hidden) otherI.focus();
      err("grade");
      Sound.play("pop", { noDuck: true });
    }));
    promiseI.addEventListener("input", () => {
      form.querySelector(".f-count b").textContent = Fx.toAr(promiseI.value.length);
      err("promise");
    });
    nameI.addEventListener("input", () => err("name"));

    function validate() {
      let ok = true, first = null;
      const name = nameI.value.trim().replace(/\s+/g, " ");
      if (name.split(" ").filter(Boolean).length < 2) { err("name", "نكتب الاسم الثلاثي عشان يظهر في الشهادة"); ok = false; first = first || nameI; }
      if (!category) { err("category", "نختار الفئة"); ok = false; first = first || form.querySelector(".cat-btn"); }
      let g = "";
      if (category && Cert.cat(category).grade) {
        if (!grade) { err("grade", "نختار الصف"); ok = false; first = first || form.querySelector(".chip-btn"); }
        else if (grade === "__other") {
          g = otherI.value.trim();
          if (!g) { err("grade", "نكتب الصف"); ok = false; first = first || otherI; }
        } else g = grade;
      }
      const promise = promiseI.value.trim().replace(/\s+/g, " ");
      if (promise.length < 4) { err("promise", "نكتب وعد العطاء، مثل: أسقي نباتات الفصل كل أحد"); ok = false; first = first || promiseI; }
      if (!ok) {
        Sound.play("wrong");
        first.focus({ preventScroll: true });
        first.scrollIntoView({ behavior: Fx.reduced ? "auto" : "smooth", block: "center" });
        return null;
      }
      return { name, category, grade: g, promise };
    }

    form.addEventListener("submit", async e => {
      e.preventDefault();
      const data = validate();
      if (!data) return;
      form.querySelector(".btn-promise").disabled = true;
      const rec = await Store.addParticipant(data);
      App.state.participant = rec;
      await flyLeaf(sec, svg, promiseI, all.length, form);
      Fx.countUp(countEl, all.length + 1, { from: all.length, duration: 600 });
      showSummary(sec, () => onCert(rec));
    });
  }

  /* الوعد يتحول لورقة شجر تطير وتتعلق على الشجرة */
  async function flyLeaf(sec, svg, fromEl, index, form) {
    const r = fromEl.getBoundingClientRect();
    const fly = document.createElement("div");
    fly.className = "flying-leaf";
    fly.textContent = fromEl.value;
    fly.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    document.body.appendChild(fly);
    Sound.play("leaf");

    form.classList.add("is-leaving");
    sec.scrollTo({ top: 0, behavior: Fx.reduced ? "auto" : "smooth" });
    await new Promise(res => setTimeout(res, Fx.reduced ? 50 : 650));

    const p = spot(index);
    const t = svgToScreen(svg, p.x, p.y - 14);
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const tx = t.x - cx, ty = t.y - cy;
    const s = Math.max(0.08, 34 / r.width);
    const anim = fly.animate([
      { transform: "translate(0,0) scale(1) rotate(0)", borderRadius: "16px", background: "#FFFDF7", color: "#1E4659" },
      { transform: "translate(0,-30px) scale(.4,.55) rotate(-12deg)", borderRadius: "0 80% 0 80%", background: "#42A777", color: "rgba(255,255,255,0)", offset: .3 },
      { transform: `translate(${tx * 0.55}px,${ty * 0.55 - 90}px) scale(${s * 1.6}) rotate(20deg)`, borderRadius: "0 80% 0 80%", background: "#55BC89", color: "rgba(255,255,255,0)", offset: .7 },
      { transform: `translate(${tx}px,${ty}px) scale(${s}) rotate(35deg)`, borderRadius: "0 80% 0 80%", background: "#C9A15A", color: "rgba(255,255,255,0)" }
    ], { duration: Fx.reduced ? 10 : 1500, easing: "cubic-bezier(.45,.05,.4,1)", fill: "forwards" });
    await new Promise(res => { anim.onfinish = res; setTimeout(res, 1700); });
    fly.remove();
    form.remove();

    // الورقة تتعلق، والأزهار تطلع وتلمع
    const { outer } = addLeaf(svg, index, true);
    Fx.sparkleAt(outer, { count: 22, spread: 90 });
    Sound.play("sparkle");
    for (let k = 0; k < 7; k++) {
      const q = spot(Math.floor(Math.random() * MAX_LEAVES));
      addFlower(svg, q.x + (Math.random() * 20 - 10), q.y, 200 + k * 160);
      setTimeout(() => {
        const sc = svgToScreen(svg, q.x, q.y);
        Fx.sparkle(sc.x, sc.y, { count: 6, spread: 34, colors: ["#E0457B", "#F7A8C4", "#FBE3A0"] });
      }, 300 + k * 160);
    }
    setTimeout(() => Sound.play("success"), 600);
    await new Promise(res => setTimeout(res, Fx.reduced ? 50 : 1500));
  }

  function showSummary(sec, onCert) {
    const sum = sec.querySelector(".summary");
    sec.querySelector(".stage-instr").textContent = "تعلّق وعدنا على شجرة العطاء! 🌸";
    sum.hidden = false;
    requestAnimationFrame(() => sum.classList.add("is-in"));
    sum.querySelectorAll(".sum-num").forEach((n, i) => setTimeout(() => Fx.countUp(n, +n.dataset.n, { duration: 1300 }), 500 + i * 140));
    setTimeout(() => sum.scrollIntoView({ behavior: Fx.reduced ? "auto" : "smooth", block: "start" }), 300);
    sum.querySelector(".btn-cert").addEventListener("click", () => { Sound.play("sparkle"); onCert(); });
  }

  /* =================== شاشة الشهادة =================== */
  function certificate(rec) {
    const sec = document.createElement("section");
    sec.className = "screen finale-cert";
    sec.dataset.temp = "1";
    sec.innerHTML = `
      <header class="stage-head">
        <span class="branch-badge">🏅 الشهادة</span>
        <h2 class="stage-title"><span class="shimmer-text">مبروك!</span> 🎉</h2>
        <p class="stage-instr">شهادة الشكر والتقدير جاهزة</p>
      </header>
      <div class="cert-host"></div>
      <div class="cert-actions">
        <button class="btn btn-primary" data-act="pdf">📄 تحميل PDF</button>
        <button class="btn btn-ghost" data-act="png">🖼️ تحميل صورة PNG</button>
        <button class="btn btn-ghost" data-act="print">🖨️ طباعة</button>
        <button class="btn btn-gold" data-act="new">🌱 ابدأ رحلة جديدة</button>
      </div>
      <p class="cert-status" role="status" aria-live="polite"></p>
      <a class="dash-link" href="#dashboard">📊 لوحة النتائج</a>`;
    App.go(sec);
    Progress.show(false);

    const host = sec.querySelector(".cert-host");
    Cert.mount(host, rec);
    requestAnimationFrame(() => host.classList.add("is-in"));
    Cert.ensureLibs().catch(() => {});   // نجهّز مكتبات التحميل من الحين

    // تصفيق واحتفال
    setTimeout(() => {
      Sound.play("clap");
      const w = innerWidth;
      [0.2, 0.5, 0.8].forEach((x, i) => setTimeout(() => Fx.sparkle(w * x, innerHeight * 0.3, { count: 26, spread: 140, size: 12 }), i * 250));
    }, 700);

    const status = sec.querySelector(".cert-status");
    const btns = [...sec.querySelectorAll(".cert-actions .btn")];
    sec.querySelector(".cert-actions").addEventListener("click", async e => {
      const b = e.target.closest("[data-act]");
      if (!b) return;
      const act = b.dataset.act;
      if (act === "new") { Sound.play("leaf"); App.restart(); return; }
      const label = b.innerHTML;
      btns.forEach(x => x.disabled = true);
      b.innerHTML = "⏳ جاري التحضير…";
      status.textContent = "";
      try {
        if (act === "pdf") await Cert.pdf(rec);
        if (act === "png") await Cert.png(rec);
        if (act === "print") await Cert.print(rec);
        if (act !== "print") { status.textContent = "تم التحميل ✅"; Sound.play("success"); }
      } catch (err) {
        console.error(err);
        status.textContent = "تعذّر التحميل، نتأكد من الاتصال بالإنترنت ونحاول مرة ثانية";
        Sound.play("wrong");
      } finally {
        b.innerHTML = label;
        btns.forEach(x => x.disabled = false);
      }
    });
  }

  window.Finale = { tree, certificate };
})();
