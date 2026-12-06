/* =========================================================
   الغصن الخامس «نزرع شتلة للشرق الأوسط الأخضر»
   ١) نرتّب ٤ طبقات تربة من الأسفل للأعلى  ٢) نزرع الشتلة  ٣) نسقيها بالرشاش
   ========================================================= */
Stages.define({
  num: 5,
  mount(area, api) {
    const LAYERS = [
      { k: "rock", name: "صخور", art: "layer-rock", hint: "نبدأ من الأسفل: الصخور الكبيرة تكون في القاع 🪨" },
      { k: "subsoil", name: "تربة تحتية", art: "layer-subsoil", hint: "فوق الصخور تأتي التربة التحتية: لونها فاتح وفيها حصى صغيرة" },
      { k: "topsoil", name: "تربة سطحية", art: "layer-topsoil", hint: "بعدها التربة السطحية: بنية وفيها جذور النباتات 🌱" },
      { k: "humus", name: "دبال", art: "layer-humus", hint: "في الأعلى الدبال: داكن وغني بالمواد العضوية 🍂" }
    ];
    const WATERINGS = 3;
    // ترتيب عشوائي للبطاقات (مو بالترتيب الصحيح)
    let order;
    do { order = LAYERS.map((_, i) => i).sort(() => Math.random() - 0.5); } while (order.every((v, i) => v === i));

    area.innerHTML = `
      <div class="g-soil">
        <div class="soil-stage">
          <div class="tube-wrap">
            <div class="tube-inner">
              ${LAYERS.map((_, i) => `<div class="slot" data-i="${i}"></div>`).join("")}
            </div>
            <div class="tube-art"></div>
            <div class="plant" hidden></div>
            <div class="rain" aria-hidden="true"></div>
          </div>
          <div class="soil-side">
            <p class="side-label">طبقات التربة</p>
            <div class="layer-chips">
              ${order.map(i => `
                <button class="layer-chip" data-i="${i}" aria-label="طبقة ${LAYERS[i].name}">
                  <span class="lc-art" data-art="${LAYERS[i].art}"></span>
                </button>`).join("")}
            </div>
            <div class="tools" hidden>
              <button class="tool tool-sapling" aria-label="الشتلة: نزرعها في التربة"><span data-art="sapling" class="g1"></span><b>الشتلة</b></button>
              <button class="tool tool-can" aria-label="الرشاش: نسقي الشتلة" hidden><span data-art="watering-can"></span><b>الرشاش <i class="can-left"></i></b></button>
            </div>
          </div>
        </div>
        <div class="tree-counter" hidden>
          <span class="tc-ico">🌳</span>
          <span class="tc-text">أشجار زرعناها</span>
          <b class="tc-num">٠</b>
        </div>
      </div>`;

    Art.hydrate(area);
    const wrap = area.querySelector(".tube-wrap");
    Art.mount(area.querySelector(".tube-art"), "soil-column");
    const slots = [...area.querySelectorAll(".slot")];
    const chips = [...area.querySelectorAll(".layer-chip")];
    const tools = area.querySelector(".tools");
    const sapBtn = area.querySelector(".tool-sapling");
    const canBtn = area.querySelector(".tool-can");
    const canLeft = area.querySelector(".can-left");
    const plant = area.querySelector(".plant");
    const rain = area.querySelector(".rain");
    const sideLabel = area.querySelector(".side-label");
    let next = 0, watered = 0, planted = false, pouring = false;

    /* ---------- ١) طبقات التربة ---------- */
    function tryLayer(chip) {
      const i = +chip.dataset.i;
      if (i !== next) {
        api.hint(LAYERS[next].hint, "bad");
        return false;
      }
      chip.dataset.locked = "1";
      chip.disabled = true;
      chip.classList.add("is-used");
      const slot = slots[i];
      slot.innerHTML = Art.get(LAYERS[i].art) + `<span class="slot-name">${LAYERS[i].name}</span>`;
      slot.classList.add("is-filled");
      Sound.play("pop");
      setTimeout(() => { Fx.sparkleAt(slot, { count: 12, spread: 60 }); Sound.play("sparkle"); }, 450);
      next++;
      if (next < LAYERS.length) api.hint(`صح! ${LAYERS[i].name} ✨`, "good");
      else setTimeout(layersDone, 800);
      return true;
    }

    chips.forEach(chip => Drag.make(chip, {
      onMove(x, y) { Drag.highlight(x, y, [wrap]); },
      onDrop(x, y) {
        Drag.clear([wrap]);
        if (!Drag.hit(x, y, [wrap], 20)) return null;
        if (tryLayer(chip)) { chip.style.transform = ""; return "keep"; }
        return "wrong";
      },
      onTap() { if (!tryLayer(chip)) Drag.home(chip, true); }
    }));

    function layersDone() {
      Fx.sparkleAt(wrap, { count: 26, spread: 110 });
      Sound.play("success");
      api.hint("ترتيب صحيح! الدبال أغنى طبقة بالمواد العضوية 🎉", "good");
      api.instruct("هيّا نزرع الشتلة في التربة 🌱");
      area.querySelector(".layer-chips").remove();
      sideLabel.textContent = "أدوات الزراعة";
      tools.hidden = false;
      wrap.classList.add("is-ready");
    }

    /* ---------- ٢) زراعة الشتلة ---------- */
    function doPlant() {
      if (planted) return;
      planted = true;
      sapBtn.dataset.locked = "1";
      sapBtn.style.transform = "";
      sapBtn.hidden = true;
      plant.hidden = false;
      const svg = Art.mount(plant, "sapling");
      plant.classList.add("is-planted");
      requestAnimationFrame(() => plant.classList.add("g1"));
      Sound.play("leaf");
      Fx.sparkleAt(plant, { count: 14, spread: 60 });
      wrap.classList.remove("is-ready");
      canBtn.hidden = false;
      canLeft.textContent = "(" + Fx.toAr(WATERINGS) + ")";
      api.instruct("نسقي الشتلة بالرشاش 💧");
      return svg;
    }
    Drag.make(sapBtn, {
      onMove(x, y) { Drag.highlight(x, y, [wrap]); },
      onDrop(x, y) {
        Drag.clear([wrap]);
        if (!Drag.hit(x, y, [wrap], 20)) return null;
        doPlant(); return "keep";
      },
      onTap() { doPlant(); }
    });

    /* ---------- ٣) السقي بالرشاش ---------- */
    function water() {
      if (!planted || pouring || watered >= WATERINGS) return;
      pouring = true;
      canBtn.style.transform = "";
      const cr = canBtn.getBoundingClientRect(), pr = plant.getBoundingClientRect();
      const tx = pr.right - cr.left - cr.width * 0.2;
      const ty = pr.top - cr.top - cr.height * 0.9;
      const moveTo = `translate(${tx}px,${ty}px) rotate(-28deg)`;
      canBtn.animate([{ transform: "none" }, { transform: moveTo, offset: .35 }, { transform: moveTo, offset: .8 }, { transform: "none" }],
        { duration: Fx.reduced ? 10 : 2000, easing: "ease-in-out" });
      setTimeout(rainDrops, Fx.reduced ? 0 : 650);
      setTimeout(() => { pouring = false; }, Fx.reduced ? 800 : 2000);
    }
    function rainDrops() {
      Sound.play("drop");
      const n = Fx.reduced ? 0 : 14;
      for (let k = 0; k < n; k++) {
        const d = document.createElement("span");
        d.className = "rain-drop";
        d.style.left = (30 + Math.random() * 40) + "%";
        rain.appendChild(d);
        const an = d.animate([{ transform: "translateY(0)", opacity: 0 }, { opacity: 1, offset: .2 }, { transform: "translateY(110px)", opacity: 0 }],
          { duration: 600, delay: k * 50, easing: "ease-in" });
        an.onfinish = () => d.remove();
      }
      setTimeout(() => {
        watered++;
        plant.classList.remove("g1", "g2", "g3");
        plant.classList.add("g" + Math.min(4, watered + 1));
        canLeft.textContent = watered < WATERINGS ? "(" + Fx.toAr(WATERINGS - watered) + ")" : "";
        Fx.sparkleAt(plant, { count: 12, spread: 60 });
        Sound.play("sparkle");
        if (watered < WATERINGS) api.hint(["الشتلة تكبر! 🌿", "كمان شوي… 💧"][watered - 1] || "رائع!", "good");
        else grown();
      }, 700);
    }
    Drag.make(canBtn, {
      onDrop(x, y) { if (Drag.hit(x, y, [wrap], 30)) { canBtn.style.transform = ""; water(); return "keep"; } return null; },
      onTap() { water(); }
    });

    async function grown() {
      canBtn.disabled = true;
      canBtn.dataset.locked = "1";
      setTimeout(() => { tools.hidden = true; sideLabel.textContent = "كبرت الشتلة! 🌳"; }, 600);
      const n = (await Store.treeCount()) + 1;
      const box = area.querySelector(".tree-counter");
      box.hidden = false;
      requestAnimationFrame(() => box.classList.add("is-in"));
      Fx.countUp(box.querySelector(".tc-num"), n, { duration: 1600 });
      setTimeout(() => { Fx.sparkleAt(box, { count: 20, spread: 90 }); }, 900);
      setTimeout(() => api.complete("زرعنا شتلة للشرق الأوسط الأخضر! 🌳💚"), 1000);
    }
  }
});
