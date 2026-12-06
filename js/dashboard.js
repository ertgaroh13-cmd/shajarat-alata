/* =========================================================
   لوحة النتائج (index.html#dashboard) — بدون رمز دخول
   إنفوجرافيك متحرك + جدول بفلتر + وعد عشوائي + تحميل الشهادات + CSV + مسح
   ========================================================= */
(function () {
  const cfg = window.APP_CONFIG;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const GROUPS = [
    { id: "student", label: "الطلاب", icon: "🎒", color: "#42A777" },
    { id: "teacher", label: "المعلمون", icon: "📚", color: "#008A89" },
    { id: "parent", label: "أولياء الأمور", icon: "🏡", color: "#C9A15A" },
    { id: "visitor", label: "الزوار", icon: "🌟", color: "#E0457B" }
  ];
  const groupOf = id => (id || "").split("_")[0];
  const fmtDate = iso => {
    try { return new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-arab", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso)); }
    catch (e) { return iso || ""; }
  };

  let sec = null, all = [], filtered = [];

  async function show() {
    sec = document.createElement("section");
    sec.className = "screen dashboard";
    sec.dataset.temp = "1";
    sec.innerHTML = `
      <header class="dash-head">
        <div class="logo dash-logo" role="img" aria-label="شعار وزارة التعليم"><img alt="" src="${esc(cfg.logo)}"><span class="logo-shine"></span></div>
        <div>
          <h1 class="dash-title"><span class="shimmer-text">لوحة النتائج</span> 📊</h1>
          <p class="dash-sub">${esc(cfg.appName)} — ${esc(cfg.schoolName)}</p>
        </div>
        <a class="btn btn-ghost dash-back" href="#">🌱 رجوع للرحلة</a>
      </header>

      <div class="kpis">
        <div class="kpi" style="--c:#008A89;--d:0ms"><span class="kpi-ico">👥</span><b class="kpi-num" data-k="people">٠</b><span class="kpi-label">مشارك ومشاركة</span></div>
        <div class="kpi" style="--c:#42A777;--d:120ms"><span class="kpi-ico">🌳</span><b class="kpi-num" data-k="trees">٠</b><span class="kpi-label">شتلة زرعناها</span></div>
        <div class="kpi" style="--c:#E0457B;--d:240ms"><span class="kpi-ico">🍃</span><b class="kpi-num" data-k="promises">٠</b><span class="kpi-label">وعد عطاء</span></div>
      </div>

      <div class="charts">
        <article class="panel">
          <h2 class="panel-title">حسب الفئة</h2>
          <div class="donuts"></div>
        </article>
        <article class="panel">
          <h2 class="panel-title">الطلاب حسب الصف</h2>
          <div class="bars"></div>
        </article>
      </div>

      <div class="dash-tools">
        <button class="btn btn-primary" data-act="random">🎲 اختيار وعد عشوائي</button>
        <button class="btn btn-ghost" data-act="all">📚 تحميل كل الشهادات</button>
        <button class="btn btn-ghost" data-act="csv">⬇️ تصدير CSV</button>
        <button class="btn btn-danger" data-act="clear">🗑️ مسح البيانات</button>
      </div>
      <p class="dash-status" role="status" aria-live="polite"></p>

      <article class="panel table-panel">
        <h2 class="panel-title">المشاركون <span class="t-count"></span></h2>
        <div class="filters">
          <input type="search" class="f-search" placeholder="🔍 بحث بالاسم أو الوعد" aria-label="بحث">
          <select class="f-cat" aria-label="الفئة"><option value="">كل الفئات</option>
            ${Cert.CATEGORIES.map(c => `<option value="${c.id}">${c.label}</option>`).join("")}
          </select>
          <select class="f-grade" aria-label="الصف"><option value="">كل الصفوف</option></select>
        </div>
        <div class="table-wrap">
          <table class="ptable">
            <thead><tr><th>الاسم</th><th>الفئة</th><th>الصف</th><th>الوعد</th><th>التاريخ</th><th>الشهادة</th></tr></thead>
            <tbody></tbody>
          </table>
          <p class="t-empty" hidden>ما فيه مشاركات بعد 🌱</p>
        </div>
      </article>

      <div class="modal" hidden role="dialog" aria-modal="true">
        <div class="modal-card"></div>
      </div>`;

    App.go(sec);
    const sh = sec.querySelector(".logo-shine");
    sh.style.webkitMaskImage = sh.style.maskImage = `url("${cfg.logo}")`;

    sec.querySelector(".f-search").addEventListener("input", applyFilter);
    sec.querySelector(".f-cat").addEventListener("change", applyFilter);
    sec.querySelector(".f-grade").addEventListener("change", applyFilter);
    sec.querySelector(".dash-tools").addEventListener("click", onTool);
    sec.querySelector("tbody").addEventListener("click", onRow);
    sec.querySelector(".modal").addEventListener("click", e => { if (e.target.classList.contains("modal")) closeModal(); });

    await load();
  }

  async function load() {
    all = (await Store.listParticipants()).slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    renderStats();
    // خيارات الصفوف: من الإعدادات + أي صف مكتوب «غير ذلك»
    const grades = [...new Set([...cfg.grades, ...all.map(r => r.grade).filter(Boolean)])];
    const gs = sec.querySelector(".f-grade"), cur = gs.value;
    gs.innerHTML = `<option value="">كل الصفوف</option>` + grades.map(g => `<option>${esc(g)}</option>`).join("");
    gs.value = grades.includes(cur) ? cur : "";
    applyFilter();
  }

  /* ---------- الإنفوجرافيك ---------- */
  function renderStats() {
    const n = all.length;
    const promises = all.filter(r => (r.promise || "").trim()).length;
    const vals = { people: n, trees: n, promises };
    sec.querySelectorAll(".kpi-num").forEach(el => Fx.countUp(el, vals[el.dataset.k], { duration: 1500 }));

    // دوائر الفئات
    const donuts = sec.querySelector(".donuts");
    donuts.innerHTML = GROUPS.map((g, i) => {
      const list = all.filter(r => groupOf(r.category) === g.id);
      const f = list.filter(r => /_f$/.test(r.category)).length, m = list.length - f;
      const pct = n ? Math.round(list.length / n * 100) : 0;
      return `
        <div class="donut" style="--c:${g.color};--d:${i * 120}ms">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="48" class="d-track"/>
            <circle cx="60" cy="60" r="48" class="d-val" pathLength="100" data-pct="${pct}"/>
          </svg>
          <div class="d-center"><span class="d-ico">${g.icon}</span><b class="d-num" data-n="${list.length}">٠</b></div>
          <span class="d-label">${g.label}</span>
          <span class="d-split">${Fx.toAr(f)} إناث · ${Fx.toAr(m)} ذكور · ${Fx.toAr(pct)}٪</span>
        </div>`;
    }).join("");
    requestAnimationFrame(() => setTimeout(() => {
      donuts.querySelectorAll(".d-val").forEach(c => c.style.strokeDasharray = `${c.dataset.pct} 100`);
      donuts.querySelectorAll(".d-num").forEach(b => Fx.countUp(b, +b.dataset.n, { duration: 1200 }));
    }, 150));

    // أعمدة الصفوف
    const students = all.filter(r => groupOf(r.category) === "student");
    const counts = {};
    cfg.grades.forEach(g => counts[g] = 0);
    students.forEach(r => { const g = r.grade || "غير محدد"; counts[g] = (counts[g] || 0) + 1; });
    const max = Math.max(1, ...Object.values(counts));
    const bars = sec.querySelector(".bars");
    bars.innerHTML = Object.entries(counts).map(([g, c], i) => `
      <div class="bar-row" style="--d:${i * 100}ms">
        <span class="bar-label">${esc(g)}</span>
        <span class="bar-track"><i class="bar-fill" data-w="${(c / max * 100).toFixed(1)}"></i></span>
        <b class="bar-num" data-n="${c}">٠</b>
      </div>`).join("") || `<p class="t-empty">ما فيه طلاب بعد</p>`;
    requestAnimationFrame(() => setTimeout(() => {
      bars.querySelectorAll(".bar-fill").forEach(b => b.style.width = b.dataset.w + "%");
      bars.querySelectorAll(".bar-num").forEach(b => Fx.countUp(b, +b.dataset.n, { duration: 1100 }));
    }, 200));
  }

  /* ---------- الجدول والفلتر ---------- */
  function applyFilter() {
    const q = sec.querySelector(".f-search").value.trim().toLowerCase();
    const c = sec.querySelector(".f-cat").value;
    const g = sec.querySelector(".f-grade").value;
    filtered = all.filter(r =>
      (!c || r.category === c) &&
      (!g || r.grade === g) &&
      (!q || (r.name + " " + r.promise).toLowerCase().includes(q)));
    const tb = sec.querySelector("tbody");
    tb.innerHTML = filtered.map((r, i) => `
      <tr style="--d:${Math.min(i, 15) * 40}ms">
        <td data-l="الاسم" class="t-name">${esc(r.name)}</td>
        <td data-l="الفئة"><span class="t-cat t-${groupOf(r.category)}">${esc(Cert.cat(r.category).label)}</span></td>
        <td data-l="الصف">${esc(r.grade || "—")}</td>
        <td data-l="الوعد" class="t-promise">${esc(r.promise)}</td>
        <td data-l="التاريخ" class="t-date">${esc(fmtDate(r.date))}</td>
        <td data-l="الشهادة"><button class="t-btn" data-id="${esc(r.id)}" aria-label="تحميل شهادة ${esc(r.name)}">📄 تحميل</button></td>
      </tr>`).join("");
    sec.querySelector(".t-empty").hidden = filtered.length > 0;
    sec.querySelector(".t-count").textContent = `(${Fx.toAr(filtered.length)}${filtered.length !== all.length ? " من " + Fx.toAr(all.length) : ""})`;
  }

  async function onRow(e) {
    const b = e.target.closest(".t-btn");
    if (!b) return;
    const rec = all.find(r => r.id === b.dataset.id);
    if (!rec) return;
    const label = b.textContent;
    b.disabled = true; b.textContent = "⏳";
    try { await Cert.pdf(rec); status("تم تحميل شهادة " + rec.name + " ✅"); }
    catch (err) { console.error(err); status("تعذّر التحميل، نتأكد من الاتصال بالإنترنت", true); }
    finally { b.disabled = false; b.textContent = label; }
  }

  function status(msg, bad) {
    const s = sec.querySelector(".dash-status");
    s.textContent = msg;
    s.classList.toggle("is-bad", !!bad);
  }

  /* ---------- الأدوات ---------- */
  async function onTool(e) {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const act = b.dataset.act;
    if (act === "random") return randomPromise();
    if (act === "csv") return exportCSV();
    if (act === "clear") return confirmClear();
    if (act === "all") {
      const list = filtered.length ? filtered : all;
      if (!list.length) return status("ما فيه شهادات للتحميل بعد 🌱", true);
      const label = b.innerHTML;
      sec.querySelectorAll(".dash-tools .btn").forEach(x => x.disabled = true);
      try {
        await Cert.pdf(list, "شهادات شجرة العطاء.pdf", (i, n) => { b.innerHTML = `⏳ ${Fx.toAr(i)} من ${Fx.toAr(n)}`; });
        status(`تم تحميل ${Fx.toAr(list.length)} شهادة في ملف واحد ✅`);
        Sound.play("success");
      } catch (err) { console.error(err); status("تعذّر التحميل، نتأكد من الاتصال بالإنترنت", true); }
      finally { b.innerHTML = label; sec.querySelectorAll(".dash-tools .btn").forEach(x => x.disabled = false); }
    }
  }

  function exportCSV() {
    if (!all.length) return status("ما فيه بيانات للتصدير بعد 🌱", true);
    const q = v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    const rows = [["الاسم", "الفئة", "الصف", "الوعد", "التاريخ"]]
      .concat(all.map(r => [r.name, Cert.cat(r.category).label, r.grade || "", r.promise, new Date(r.date).toLocaleString("en-GB")]));
    const csv = "﻿" + rows.map(r => r.map(q).join(",")).join("\r\n");   // BOM عشان Excel يقرأ العربي
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = "نتائج شجرة العطاء.csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    status("تم تصدير الملف ✅");
  }

  /* ---------- النافذة (وعد عشوائي / تأكيد المسح) ---------- */
  function openModal(html, cls) {
    const m = sec.querySelector(".modal"), card = m.querySelector(".modal-card");
    card.className = "modal-card " + (cls || "");
    card.innerHTML = html;
    m.hidden = false;
    requestAnimationFrame(() => m.classList.add("is-open"));
    document.addEventListener("keydown", escClose);
    return card;
  }
  function closeModal() {
    const m = sec.querySelector(".modal");
    m.classList.remove("is-open");
    setTimeout(() => { m.hidden = true; }, 300);
    document.removeEventListener("keydown", escClose);
  }
  const escClose = e => { if (e.key === "Escape") closeModal(); };

  function randomPromise() {
    const pool = (filtered.length ? filtered : all).filter(r => (r.promise || "").trim());
    if (!pool.length) return status("ما فيه وعود بعد 🌱", true);
    const card = openModal(`
      <span class="rp-leaf">🍃</span>
      <p class="rp-text"></p>
      <p class="rp-name"></p>
      <div class="rp-actions">
        <button class="btn btn-primary rp-again">🎲 وعد آخر</button>
        <button class="btn btn-ghost rp-close">إغلاق</button>
      </div>`, "is-random");
    const text = card.querySelector(".rp-text"), name = card.querySelector(".rp-name");
    card.querySelector(".rp-close").addEventListener("click", closeModal);
    card.querySelector(".rp-again").addEventListener("click", spin);

    function spin() {
      card.classList.remove("is-done");
      name.textContent = "";
      let k = 0;
      const steps = Fx.reduced ? 1 : 14;
      const tick = () => {
        const r = pool[Math.floor(Math.random() * pool.length)];
        text.textContent = "«" + r.promise + "»";
        Sound.play("click", { noDuck: true });
        if (++k < steps) setTimeout(tick, 50 + k * 12);
        else {
          name.textContent = "— " + r.name + " (" + Cert.cat(r.category).label + ")";
          card.classList.add("is-done");
          Sound.play("sparkle");
          Fx.sparkleAt(text, { count: 30, spread: 160, size: 13 });
        }
      };
      tick();
    }
    spin();
  }

  function confirmClear() {
    if (!all.length) return status("ما فيه بيانات للمسح", true);
    const card = openModal(`
      <span class="cf-ico">⚠️</span>
      <h3>مسح كل البيانات؟</h3>
      <p>سيتم حذف <b>${Fx.toAr(all.length)}</b> مشاركة (الأسماء والوعود) من هذا الجهاز نهائيًا، ولا يمكن التراجع.</p>
      <p class="cf-tip">ننصح بتصدير CSV أو تحميل كل الشهادات قبل المسح.</p>
      <div class="rp-actions">
        <button class="btn btn-danger cf-yes">نعم، امسح الكل</button>
        <button class="btn btn-ghost cf-no">إلغاء</button>
      </div>`, "is-confirm");
    card.querySelector(".cf-no").addEventListener("click", closeModal);
    card.querySelector(".cf-yes").addEventListener("click", async () => {
      await Store.clearAll();
      closeModal();
      status("تم مسح البيانات 🧹");
      await load();
    });
  }

  // تحديث تلقائي إذا تغيّرت البيانات من تبويب ثاني على نفس الجهاز
  window.addEventListener("storage", e => { if (sec && sec.isConnected && e.key && e.key.startsWith("shajara.participants")) load(); });

  window.Dashboard = { show };
})();
