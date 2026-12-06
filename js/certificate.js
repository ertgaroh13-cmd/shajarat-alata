/* =========================================================
   الشهادة: بناء الشهادة حسب الفئة (تذكير/تأنيث) + التحميل PDF/PNG + الطباعة
   تستخدمها شاشة الشهادة ولوحة النتائج.
   الشهادة مصممة بمقاس ثابت A4 بالعرض (1123×794) وتتصغّر على الشاشة.
   ========================================================= */
(function () {
  const cfg = window.APP_CONFIG;
  const W = 1123, H = 794;

  /* الفئات: النص المستخدم في الشهادة + هل يظهر الصف */
  const CATEGORIES = [
    { id: "student_f", label: "طالبة", to: "للطالبة", f: true, grade: true, icon: "👧" },
    { id: "student_m", label: "طالب", to: "للطالب", f: false, grade: true, icon: "👦" },
    { id: "teacher_f", label: "معلمة", to: "للمعلمة", f: true, icon: "👩‍🏫" },
    { id: "teacher_m", label: "معلم", to: "للمعلم", f: false, icon: "👨‍🏫" },
    { id: "parent_f", label: "وليّة أمر", to: "لوليّة الأمر", f: true, icon: "👩" },
    { id: "parent_m", label: "وليّ أمر", to: "لوليّ الأمر", f: false, icon: "👨" },
    { id: "visitor_f", label: "زائرة", to: "للزائرة الكريمة", f: true, icon: "🙋‍♀️" },
    { id: "visitor_m", label: "زائر", to: "للزائر الكريم", f: false, icon: "🙋‍♂️" }
  ];
  const cat = id => CATEGORIES.find(c => c.id === id) || CATEGORIES[0];

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  function gradeText(g) {
    if (!g) return "";
    g = String(g).trim();
    return "من " + (g.startsWith("الصف") ? g : "الصف " + g);
  }

  /* التاريخ هجري (أم القرى) وميلادي */
  function dates(iso) {
    const d = iso ? new Date(iso) : new Date();
    const opt = { day: "numeric", month: "long", year: "numeric" };
    let h = "", g = "";
    try { h = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-arab", opt).format(d); } catch (e) {}
    try { g = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-arab", opt).format(d); } catch (e) { g = d.toLocaleDateString("ar"); }
    if (h && !/هـ/.test(h)) h += " هـ";
    if (!/م$/.test(g)) g += "م";
    return { h, g };
  }

  /* نص الشكر حسب الفئة */
  function texts(rec) {
    const c = cat(rec.category);
    const ha = c.f ? "ها" : "ه", la = c.f ? "لها" : "له";
    return {
      lead: `تتقدّم ${cfg.schoolName} بالشكر والتقدير ${c.to}:`,
      grade: c.grade ? gradeText(rec.grade) : "",
      body: `لإتمام${ha} رحلة «شجرة العطاء» في العلوم والتطوّع، وإسهام${ha} بزراعة شتلة افتراضية دعماً لمبادرة الشرق الأوسط الأخضر، متمنين ${la} دوام التميّز والعطاء.`
    };
  }

  /* يبني عنصر الشهادة. live=true يضيف اللمعة والحركة (للشاشة فقط) */
  function build(rec, opts) {
    opts = opts || {};
    const t = texts(rec), d = dates(rec.date);
    const el = document.createElement("div");
    // تصغير تلقائي للنصوص الطويلة عشان كل شي يدخل في الصفحة
    const longText = (rec.promise || "").length > 55 || (t.grade && (rec.promise || "").length > 40);
    const longName = (rec.name || "").length > 26;
    el.className = "cert" + (opts.live ? " is-live" : "") + (longText ? " is-long" : "") + (longName ? " is-longname" : "");
    el.setAttribute("dir", "rtl");
    el.innerHTML = `
      <div class="cert-bg"></div>
      <div class="cert-frame"></div>
      <div class="cert-frame2"></div>
      <span class="cert-corner c-tl">${Art.get("flask")}</span>
      <span class="cert-corner c-tr">${Art.get("hand-heart")}</span>
      <span class="cert-corner c-bl">${Art.get("hand-heart")}</span>
      <span class="cert-corner c-br">${Art.get("flask")}</span>

      <header class="cert-head">
        <div class="ch-right">
          <div>${esc(cfg.country)}</div>
          <div>${esc(cfg.ministry)}</div>
          <div>${esc(cfg.region)}</div>
          <div class="ch-school">${esc(cfg.schoolName)}</div>
        </div>
        <div class="ch-logo">
          <div class="cert-logo">
            <img src="${esc(cfg.logo)}" alt="شعار وزارة التعليم" crossorigin="anonymous">
            ${opts.live ? `<span class="logo-shine"></span>` : ""}
          </div>
        </div>
        <div class="ch-left">
          <span class="ch-leaf">${Art.get("leaf")}</span>
          <div class="ch-app">${esc(cfg.appName)}</div>
          <div class="ch-tag">${esc(cfg.tagline)}</div>
        </div>
      </header>

      <h1 class="cert-title">شهادة شكر وتقدير</h1>
      <p class="cert-lead">${esc(t.lead)}</p>
      <div class="cert-name">${esc(rec.name)}</div>
      ${t.grade ? `<p class="cert-grade">${esc(t.grade)}</p>` : ""}
      <p class="cert-body">${esc(t.body)}</p>
      ${rec.promise ? `
      <div class="cert-promise">
        <span class="cp-label">وعد العطاء</span>
        <span class="cp-text">«${esc(rec.promise)}»</span>
      </div>` : ""}
      <p class="cert-date">حُرّرت بتاريخ: ${esc(d.h)} &nbsp;الموافق&nbsp; ${esc(d.g)}</p>

      <footer class="cert-foot">
        <div class="cf-sign">
          <div class="cf-role">معلمة العلوم</div>
          <div class="cf-name">${esc(cfg.scienceTeacher)}</div>
          <div class="cf-line"></div>
        </div>
        <div class="cf-stamp"><span>الختم</span></div>
        <div class="cf-sign">
          <div class="cf-role">مديرة المدرسة</div>
          <div class="cf-name">${esc(cfg.principal)}</div>
          <div class="cf-line"></div>
        </div>
      </footer>
      ${opts.live ? `<div class="cert-sweep"></div>` : ""}`;

    if (opts.live) {
      const sh = el.querySelector(".logo-shine");
      sh.style.webkitMaskImage = sh.style.maskImage = `url("${cfg.logo}")`;
    }
    return el;
  }

  /* يعرض الشهادة داخل حاوية ويصغّرها لتناسب العرض */
  function mount(host, rec) {
    host.innerHTML = "";
    const scaler = document.createElement("div");
    scaler.className = "cert-scaler";
    const el = build(rec, { live: true });
    scaler.appendChild(el);
    host.appendChild(scaler);
    const fit = () => {
      const s = Math.min(1, host.clientWidth / W);
      el.style.transform = `scale(${s})`;
      scaler.style.height = (H * s) + "px";
      scaler.style.width = (W * s) + "px";
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(host);
    return el;
  }

  /* ---------- التصدير ---------- */
  const LIBS = [
    "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"
  ];
  let libsP = null;
  function loadScript(src) {
    return new Promise((ok, fail) => {
      const s = document.createElement("script");
      s.src = src; s.onload = ok; s.onerror = () => fail(new Error("تعذّر تحميل " + src));
      document.head.appendChild(s);
    });
  }
  function ensureLibs() {
    if (!libsP) libsP = Promise.all(LIBS.map(loadScript)).catch(e => { libsP = null; throw e; });
    return libsP;
  }

  async function fontsReady() {
    try {
      await Promise.all(["400", "500", "700", "800", "900"].map(w => document.fonts.load(`${w} 24px Tajawal`, "شجرة العطاء")));
      await document.fonts.ready;
    } catch (e) {}
  }

  /* يرسم الشهادة على canvas بدقة عالية (نسخة ثابتة بدون حركة) */
  async function toCanvas(rec, scale) {
    await ensureLibs();
    await fontsReady();
    const host = document.createElement("div");
    host.className = "cert-export-host";
    const el = build(rec, { live: false });
    host.appendChild(el);
    document.body.appendChild(host);
    try {
      const img = el.querySelector("img");
      if (img && !img.complete) await new Promise(r => { img.onload = img.onerror = r; });
      return await window.html2canvas(el, {
        scale: scale || 2, backgroundColor: "#FFFDF7", logging: false, useCORS: true,
        width: W, height: H, windowWidth: W, windowHeight: H, scrollX: 0, scrollY: 0
      });
    } finally {
      host.remove();
    }
  }

  const safeName = s => String(s || "شهادة").replace(/[\\/:*?"<>|]+/g, "").trim().slice(0, 60) || "شهادة";

  function download(href, name) {
    const a = document.createElement("a");
    a.href = href; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* ملف PDF: شهادة واحدة أو عدة شهادات (صفحة لكل مشارك) */
  async function pdf(recs, filename, onProgress) {
    recs = Array.isArray(recs) ? recs : [recs];
    await ensureLibs();
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4", compress: true });
    const many = recs.length > 1;
    // نضيف كل شهادة أول بأول عشان ما تمتلي الذاكرة مع عدد كبير
    for (let i = 0; i < recs.length; i++) {
      const c = await toCanvas(recs[i], many ? 1.6 : 2);
      if (i) doc.addPage("a4", "landscape");
      doc.addImage(c.toDataURL("image/jpeg", many ? 0.85 : 0.92), "JPEG", 0, 0, 297, 210, undefined, "FAST");
      c.width = c.height = 0;
      if (onProgress) onProgress(i + 1, recs.length);
    }
    doc.save(filename || ("شهادة - " + safeName(recs[0].name) + ".pdf"));
  }

  async function png(rec) {
    const c = await toCanvas(rec);
    await new Promise(r => c.toBlob(b => {
      const url = URL.createObjectURL(b);
      download(url, "شهادة - " + safeName(rec.name) + ".png");
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      r();
    }, "image/png"));
  }

  async function print(rec) {
    const c = await toCanvas(rec);
    let area = document.getElementById("print-area");
    if (!area) { area = document.createElement("div"); area.id = "print-area"; document.body.appendChild(area); }
    area.innerHTML = "";
    const img = new Image();
    img.src = c.toDataURL("image/png");
    area.appendChild(img);
    await new Promise(r => { img.onload = r; });
    window.print();
  }

  window.Cert = { CATEGORIES, cat, build, mount, toCanvas, pdf, png, print, dates, texts, ensureLibs };
})();
