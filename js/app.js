/* =========================================================
   التطبيق: التشغيل، التنقل بين الشاشات، وشاشة البداية
   ========================================================= */
(function () {
  const cfg = window.APP_CONFIG;
  const $ = (s, r) => (r || document).querySelector(s);
  const ART = ["seed", "flask", "hand-heart", "leaf", "flower", "progress-tree",
    "faucet",
    "item-bottle", "item-paper", "item-banana", "item-juice", "item-newspaper", "item-apple",
    "bin-plastic", "bin-paper", "bin-organic",
    "classroom", "energy-meter",
    "bird-scene", "bird", "water-dish",
    "soil-column", "layer-rock", "layer-subsoil", "layer-topsoil", "layer-humus", "sapling", "watering-can",
    "big-tree"];

  const state = { stage: 0 };
  let current = null;

  /* ---------- التنقل بين الشاشات ---------- */
  function go(next) {
    const stage = $("#stage-root");
    const prev = current;
    if (!next.parentNode) stage.appendChild(next);
    Art.hydrate(next);
    next.classList.add("is-entering");
    void next.offsetWidth;            // نثبّت حالة البداية عشان الانتقال يشتغل
    next.classList.remove("is-entering");
    next.classList.add("is-active");
    if (prev && prev !== next) {
      prev.classList.remove("is-active");
      prev.classList.add("is-leaving");
      setTimeout(() => { prev.classList.remove("is-leaving"); if (prev.dataset.temp) prev.remove(); }, 650);
    }
    current = next;
    next.scrollTop = 0;
    if (next._mount) next._mount();
  }

  function goStage(num) {
    state.stage = num;
    const def = Stages.get(num);
    if (!def) return goFinale();
    Progress.show(true);
    Progress.set(num - 1, num);
    const sec = Stages.render(def, () => goStage(num + 1));
    sec.dataset.temp = "1";
    go(sec);
  }

  function goFinale() {
    state.stage = 6;
    Progress.show(true);
    Progress.set(5, 6);
    Finale.tree(rec => Finale.certificate(rec));
  }

  function restart() {
    state.stage = 0;
    state.participant = null;
    if (location.hash) history.replaceState(null, "", location.pathname);
    Progress.show(false);
    Progress.set(0, 1);
    resetSeed();
    go($("#screen-start"));
  }

  /* ---------- شاشة البداية ---------- */
  let seedBusy = false;
  function resetSeed() {
    seedBusy = false;
    const s = $("#seed");
    s.classList.remove("is-shaking", "is-open", "is-sprouting");
    $("#screen-start").classList.remove("seed-touched");
  }

  function onSeed() {
    if (seedBusy) return;
    seedBusy = true;
    const seed = $("#seed");
    const scr = $("#screen-start");
    const slow = Fx.reduced ? 0.2 : 1;

    Sound.startMusic();          // النشيد يبدأ مع لمسة البذرة
    Sound.play("pop");
    scr.classList.add("seed-touched");
    seed.classList.add("is-shaking");

    setTimeout(() => {
      seed.classList.remove("is-shaking");
      seed.classList.add("is-open");
      Sound.play("crack");
    }, 520 * slow);

    setTimeout(() => {
      seed.classList.add("is-sprouting");
      Sound.play("sparkle");
      const r = seed.getBoundingClientRect();
      Fx.sparkle(r.left + r.width / 2, r.top + r.height * 0.32, { count: 26, spread: 120, size: 12 });
    }, 900 * slow);

    setTimeout(() => goStage(1), 2600 * slow);
  }

  function buildStart() {
    const scr = $("#screen-start");
    const seed = $("#seed");
    seed.addEventListener("click", onSeed);
    seed.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSeed(); } });
    Fx.periodicTwinkle($(".logo", scr), 5000);
    Fx.periodicTwinkle($(".app-title-wrap", scr), 6000);
  }

  /* ---------- الشعار اللامع ---------- */
  function setupLogos() {
    document.querySelectorAll(".logo").forEach(l => {
      $("img", l).src = cfg.logo;
      const shine = $(".logo-shine", l);
      // اللمعة مقصوصة على حدود الشعار نفسه (mask)
      shine.style.webkitMaskImage = shine.style.maskImage = `url("${cfg.logo}")`;
    });
  }

  /* ---------- زر الكتم ---------- */
  function setupMute() {
    const b = $("#mute-btn");
    b.addEventListener("click", () => { Sound.toggleMute(); });
    Sound.onChange(m => {
      b.classList.toggle("is-muted", m);
      b.setAttribute("aria-pressed", m ? "true" : "false");
      b.setAttribute("aria-label", m ? "تشغيل الصوت" : "كتم الصوت");
      b.title = m ? "تشغيل الصوت" : "كتم الصوت";
    });
  }

  /* ---------- لوحة النتائج (الخطوة الرابعة) ---------- */
  function route() {
    // اختصار للتجربة: index.html#stage=3 يفتح الغصن الثالث مباشرة
    const m = /^#stage=([1-6])$/.exec(location.hash);
    if (m) { goStage(+m[1]); return true; }
    if (location.hash === "#dashboard") {
      Progress.show(false);
      Dashboard.show();
      return true;
    }
    return false;
  }
  window.addEventListener("hashchange", () => { if (!route()) restart(); });

  /* ---------- التشغيل ---------- */
  async function boot() {
    document.title = cfg.appName + " 🌱 " + cfg.tagline;
    await Art.load(ART);
    Art.hydrate(document);
    setupLogos();
    setupMute();
    Fx.floatingBackground($("#floaters"));
    Fx.installTapGlow();
    Progress.mount($("#progress"));
    Progress.set(0, 1);
    buildStart();
    document.body.classList.add("is-ready");
    if (!route()) go($("#screen-start"));
  }

  window.App = { go, goStage, restart, state };
  document.addEventListener("DOMContentLoaded", boot);
})();
