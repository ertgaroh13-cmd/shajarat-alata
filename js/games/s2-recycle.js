/* =========================================================
   الغصن الثاني «وين بيت كل نفاية؟»
   ٦ قطع تنسحب للحاوية الصح (أو نلمس القطعة ثم الحاوية)
   ========================================================= */
Stages.define({
  num: 2,
  mount(area, api) {
    const BINS = [
      { id: "plastic", name: "بلاستيك", hint: "مصنوعة من البلاستيك، مكانها حاوية البلاستيك 🧴" },
      { id: "paper", name: "ورق", hint: "مصنوعة من الورق، مكانها حاوية الورق 📄" },
      { id: "organic", name: "عضوي", hint: "بقايا طعام تتحلل، مكانها حاوية العضوي 🍃" }
    ];
    const ITEMS = [
      { art: "item-bottle", name: "علبة البلاستيك", bin: "plastic" },
      { art: "item-paper", name: "الورقة", bin: "paper" },
      { art: "item-banana", name: "قشر الموز", bin: "organic" },
      { art: "item-juice", name: "علبة العصير", bin: "plastic" },
      { art: "item-newspaper", name: "الجريدة", bin: "paper" },
      { art: "item-apple", name: "بقايا التفاحة", bin: "organic" }
    ];

    area.innerHTML = `
      <div class="g-sort">
        <div class="chip chip-count">♻️ فرزنا <b class="cnt">٠</b> من ٦</div>
        <div class="sort-items">
          ${ITEMS.map((it, i) => `
            <button class="sort-item" data-i="${i}" aria-label="${it.name}" style="--d:${i * 70}ms">
              <span class="si-art" data-art="${it.art}"></span>
            </button>`).join("")}
        </div>
        <div class="sort-bins">
          ${BINS.map(b => `
            <button class="sort-bin bin-${b.id}" data-bin="${b.id}" aria-label="حاوية ${b.name}">
              <span class="sb-art" data-art="bin-${b.id}"></span>
              <span class="sb-name">${b.name}</span>
            </button>`).join("")}
        </div>
      </div>`;
    Art.hydrate(area);

    const items = [...area.querySelectorAll(".sort-item")];
    const bins = [...area.querySelectorAll(".sort-bin")];
    const cntEl = area.querySelector(".cnt");
    let sorted = 0, selected = null;

    function accept(itemEl, binEl) {
      const it = ITEMS[+itemEl.dataset.i];
      if (it.bin !== binEl.dataset.bin) {
        const b = BINS.find(x => x.id === it.bin);
        api.hint(`${it.name} ${b.hint}`, "bad");
        binEl.classList.add("is-no");
        setTimeout(() => binEl.classList.remove("is-no"), 500);
        return false;
      }
      // صح: القطعة تطير داخل الحاوية والحاوية تلمع
      itemEl.dataset.locked = "1";
      itemEl.disabled = true;
      const ir = itemEl.getBoundingClientRect(), br = binEl.getBoundingClientRect();
      const cur = itemEl.style.transform || "translate(0px,0px)";
      const m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(cur) || [0, 0, 0];
      const baseX = ir.left - (+m[1]), baseY = ir.top - (+m[2]);
      const tx = br.left + br.width / 2 - ir.width / 2 - baseX;
      const ty = br.top + br.height * 0.25 - ir.height / 2 - baseY;
      itemEl.style.transform = "";
      itemEl.animate([
        { transform: cur },
        { transform: `translate(${tx}px,${ty - 30}px) scale(.8)`, offset: .5 },
        { transform: `translate(${tx}px,${ty + 10}px) scale(.1)`, opacity: 0 }
      ], { duration: 550, easing: "ease-in", fill: "forwards" });
      binEl.classList.remove("is-eat"); void binEl.offsetWidth; binEl.classList.add("is-eat");
      setTimeout(() => {
        binEl.classList.remove("is-eat");
        Fx.sparkleAt(binEl, { count: 16, spread: 70 });
        Sound.play("sparkle");
      }, 380);
      sorted++;
      Fx.countUp(cntEl, sorted, { from: sorted - 1, duration: 400 });
      if (sorted < ITEMS.length) api.hint(["أحسنّا! 🌟", "صح! ✨", "رائع! 💚"][sorted % 3], "good");
      else setTimeout(() => api.complete("فرزنا كل النفايات! مدرستنا أنظف 🌿"), 600);
      return true;
    }

    function select(itemEl) {
      items.forEach(x => x.classList.toggle("is-selected", x === itemEl && selected !== itemEl));
      selected = selected === itemEl ? null : itemEl;
      bins.forEach(b => b.classList.toggle("is-ready", !!selected));
      if (selected) Sound.play("pop", { noDuck: true });
    }

    items.forEach(el => Drag.make(el, {
      onStart() { if (selected && selected !== el) select(selected); },
      onMove(x, y) { Drag.highlight(x, y, bins); },
      onDrop(x, y) {
        Drag.clear(bins);
        const bin = Drag.hit(x, y, bins, 6);
        if (!bin) return null;
        return accept(el, bin) ? "keep" : "wrong";
      },
      onTap() { select(el); }
    }));

    // بديل السحب: نلمس القطعة ثم نلمس الحاوية
    bins.forEach(b => b.addEventListener("click", () => {
      if (!selected) { api.hint("نختار قطعة أولًا، ثم نسحبها للحاوية 👆", "info"); return; }
      const it = selected;
      select(it);
      if (!accept(it, b)) Drag.home(it, true);
    }));
  }
});
