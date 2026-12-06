/* =========================================================
   إطار المراحل: كل مرحلة «غصن» فيها
   عنوان + تعليمات + مساحة لعب + بطاقتين (معلومة علمية / قيمة تطوعية)
   كل مرحلة تُعرّف بـ Stages.define({...}) وفيها mount(area, api)
   وتنادي api.complete() لما تخلص.
   ========================================================= */
(function () {
  const ORD = ["", "الأول", "الثاني", "الثالث", "الرابع", "الخامس"];
  const defs = [];

  const ARROW_SVG = `
    <svg class="link-svg" viewBox="0 0 300 50" preserveAspectRatio="none" aria-hidden="true">
      <path class="link-path" d="M262 46 C240 6 60 6 38 46" pathLength="1"/>
      <path class="link-head" d="M30 34 L38 47 L50 38" pathLength="1"/>
    </svg>`;

  function cardHTML(kind, text, counter) {
    const sci = kind === "sci";
    return `
      <article class="info-card ${sci ? "is-sci" : "is-vol"}">
        <div class="ic-head">
          <span class="ic-icon" data-art="${sci ? "flask" : "hand-heart"}"></span>
          <span class="ic-title">${sci ? "🔬 معلومة علمية" : "🤝 قيمة تطوعية"}</span>
        </div>
        ${counter ? `<div class="ic-counter"><b class="ic-num">٠</b> <span>${counter.unit}</span></div>` : ""}
        <p class="ic-text">${text}</p>
      </article>`;
  }

  window.Stages = {
    list: defs,
    /* تعريف مرحلة، أو تحديث مرحلة موجودة بنفس الرقم (مثلاً لإضافة لعبتها) */
    define(def) {
      const i = defs.findIndex(d => d.num === def.num);
      if (i >= 0) defs[i] = Object.assign({}, defs[i], def); else defs.push(def);
      defs.sort((a, b) => a.num - b.num);
    },
    get(num) { return defs.find(d => d.num === num); },

    /* يبني شاشة المرحلة ويرجّعها */
    render(def, onNext) {
      const sec = document.createElement("section");
      sec.className = "screen stage stage-" + def.num;
      sec.innerHTML = `
        <header class="stage-head">
          <span class="branch-badge">🌿 الغصن ${ORD[def.num]}</span>
          <h2 class="stage-title shimmer-text">${def.title}</h2>
          <p class="stage-instr">${def.instruction}</p>
        </header>
        <div class="play-area"></div>
        <p class="stage-hint" role="status" aria-live="polite"></p>
        <div class="learn" hidden>
          <div class="link-arrow">${ARROW_SVG}<span class="link-label">العلم يقودنا للعطاء ✨</span></div>
          ${cardHTML("sci", def.sci.text, def.sci.counter)}
          ${cardHTML("vol", def.vol.text)}
        </div>
        <div class="stage-foot">
          <button class="btn btn-primary btn-next" hidden>${def.num < 5 ? "إلى الغصن التالي 🌿" : "إلى شجرة العطاء الكبيرة 🌳"}</button>
        </div>`;

      const area = sec.querySelector(".play-area");
      const learn = sec.querySelector(".learn");
      const next = sec.querySelector(".btn-next");
      const hintEl = sec.querySelector(".stage-hint");
      let finished = false, hintTimer = null;

      const api = {
        instruct(text) {
          const p = sec.querySelector(".stage-instr");
          p.textContent = text;
          p.classList.remove("is-new"); void p.offsetWidth; p.classList.add("is-new");
        },
        /* تلميح قصير يطلع تحت مساحة اللعب: kind = "bad" | "good" | "info" */
        hint(text, kind) {
          clearTimeout(hintTimer);
          hintEl.textContent = text;
          hintEl.className = "stage-hint is-show is-" + (kind || "info");
          if (kind === "bad") Sound.play("wrong");
          hintTimer = setTimeout(() => hintEl.classList.remove("is-show"), kind === "bad" ? 3800 : 2600);
        },
        get finished() { return finished; },
        art: n => Art.get(n),
        complete(msg) {
          if (finished) return;
          finished = true;
          Sound.play("success");
          if (msg) api.instruct(msg);
          Progress.set(def.num, def.num + 1);
          setTimeout(() => {
            learn.hidden = false;
            Art.hydrate(learn);
            requestAnimationFrame(() => learn.classList.add("is-in"));
            const num = learn.querySelector(".ic-num");
            if (num && def.sci.counter) setTimeout(() => Fx.countUp(num, def.sci.counter.to, { duration: 1800 }), 500);
            setTimeout(() => {
              next.hidden = false;
              learn.scrollIntoView({ behavior: Fx.reduced ? "auto" : "smooth", block: "nearest" });
            }, 900);
          }, 900);
        }
      };

      next.addEventListener("click", () => { Sound.play("leaf"); onNext(); });
      sec._mount = () => def.mount(area, api);
      return sec;
    }
  };

  /* ---------------- بيانات المراحل الخمس ----------------
     mount المؤقت هنا يُستبدل بلعبة كل مرحلة في الخطوة الجاية */
  const placeholder = emoji => (area, api) => {
    area.innerHTML = `
      <div class="placeholder">
        <div class="ph-emoji">${emoji}</div>
        <p>🛠️ لعبة هذا الغصن قيد البناء</p>
        <button class="btn btn-ghost">إكمال تجريبي</button>
      </div>`;
    area.querySelector("button").addEventListener("click", e => { e.currentTarget.disabled = true; api.complete("أحسنّا! 🎉"); });
  };

  const data = [
    { num: 1, key: "water", title: "صنبور يبكي!", instruction: "هيّا نقفل الصنبور قبل ما يفيض الكوب!",
      sci: { text: "الصنبور اللي يقطّر يهدر لترات كثيرة من الماء في اليوم الواحد.", counter: { to: 20, unit: "لتر يهدرها الصنبور في اليوم تقريبًا 💧" } },
      vol: { text: "ترشيد الماء عطاء للأرض." }, emoji: "🚰" },
    { num: 2, key: "recycle", title: "وين بيت كل نفاية؟", instruction: "لنفرز النفايات، ونسحب كل قطعة لحاويتها الصح!",
      sci: { text: "إعادة التدوير تحوّل المواد المستعملة لمواد جديدة وتقلل التلوث." },
      vol: { text: "نظافة مدرستنا عطاء." }, emoji: "♻️" },
    { num: 3, key: "energy", title: "الفصل فاضي… والأنوار شغالة!", instruction: "هيّا نطفئ كل جهاز!",
      sci: { text: "الطاقة الكهربائية تتحول لضوء وحرارة وحركة، وتوفيرها يقلل الانبعاثات." },
      vol: { text: "ترشيد الطاقة عطاء لوطننا." }, emoji: "💡" },
    { num: 4, key: "bird", title: "عطشانة يا عصفورة؟", instruction: "لنضع صحن الماء في المكان المناسب للعصفورة!",
      sci: { text: "الكائنات الحية تحتاج الماء لتعيش، والحرارة تزيد التبخر." },
      vol: { text: "الرحمة بالكائنات الحية عطاء." }, emoji: "🐦" },
    { num: 5, key: "plant", title: "نزرع شتلة للشرق الأوسط الأخضر", instruction: "لنرتّب طبقات التربة من الأسفل للأعلى، ثم نزرع الشتلة!",
      sci: { text: "تتكون التربة من طبقات، والدبال أغناها بالمواد العضوية." },
      vol: { text: "أطلقت المملكة العربية السعودية مبادرة الشرق الأوسط الأخضر لتقليل الانبعاثات الكربونية وتنفيذ أكبر برنامج إعادة تشجير في العالم." }, emoji: "🌱" }
  ];
  data.forEach(d => Stages.define(Object.assign({ mount: placeholder(d.emoji) }, d)));
})();
