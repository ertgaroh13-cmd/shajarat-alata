/* =========================================================
   محمّل الرسومات: كل رسمة SVG في ملف منفصل داخل مجلد art/
   أي عنصر فيه data-art="اسم" تنحط داخله الرسمة inline (عشان تتحرك)
   ========================================================= */
(function () {
  const cache = {};
  window.Art = {
    async load(names) {
      await Promise.all(names.map(async n => {
        if (cache[n]) return;
        try {
          // no-cache: المتصفح يتأكد من آخر نسخة، عشان أي رسمة تتبدّل تظهر على طول
          const r = await fetch("art/" + n + ".svg", { cache: "no-cache" });
          cache[n] = r.ok ? await r.text() : "";
        } catch (e) { cache[n] = ""; }
      }));
    },
    get(n) { return cache[n] || ""; },
    mount(el, n) { el.innerHTML = cache[n] || ""; el.classList.add("art-host"); return el.firstElementChild; },
    hydrate(root) {
      (root || document).querySelectorAll("[data-art]").forEach(el => {
        if (!el.dataset.artDone) { this.mount(el, el.dataset.art); el.dataset.artDone = "1"; }
      });
    }
  };
})();
