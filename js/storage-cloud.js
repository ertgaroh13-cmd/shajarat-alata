/* =========================================================
   مزوّدات الحفظ السحابي (جاهزة — تشتغل لما تختارونها في config.js)
   storage.provider = "firebase" أو "supabase"
   المكتبات تنجاب من الإنترنت أول ما تنحتاج فقط.
   ========================================================= */
(function () {
  const S = (window.APP_CONFIG.storage || {});

  function load(src) {
    return new Promise((ok, fail) => {
      if (document.querySelector(`script[src="${src}"]`)) return ok();
      const el = document.createElement("script");
      el.src = src; el.onload = ok; el.onerror = () => fail(new Error("تعذّر تحميل " + src));
      document.head.appendChild(el);
    });
  }

  /* ---------------- Firebase (Cloud Firestore) ---------------- */
  let fdb = null;
  async function firestore() {
    if (fdb) return fdb;
    await load("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
    await load("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js");
    const { collection, ...conf } = S.firebase || {};
    if (!firebase.apps.length) firebase.initializeApp(conf);
    fdb = firebase.firestore();
    return fdb;
  }
  const fcol = () => (S.firebase && S.firebase.collection) || "participants";

  Store.registerProvider("firebase", {
    async list() {
      const snap = await (await firestore()).collection(fcol()).get();
      return snap.docs.map(d => Object.assign({ id: d.id }, d.data()));
    },
    async add(rec) {
      await (await firestore()).collection(fcol()).doc(rec.id).set(rec);
      return rec;
    },
    async clear() {
      const db = await firestore();
      const snap = await db.collection(fcol()).get();
      // الحذف على دفعات (الحد ٥٠٠ عملية لكل دفعة)
      for (let i = 0; i < snap.docs.length; i += 400) {
        const batch = db.batch();
        snap.docs.slice(i, i + 400).forEach(d => batch.delete(d.ref));
        await batch.commit();
      }
    }
  });

  /* ---------------- Supabase ---------------- */
  let sb = null;
  async function supa() {
    if (sb) return sb;
    await load("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js");
    sb = window.supabase.createClient(S.supabase.url, S.supabase.anonKey);
    return sb;
  }
  const stable = () => (S.supabase && S.supabase.table) || "participants";
  const check = ({ data, error }) => { if (error) throw error; return data; };

  Store.registerProvider("supabase", {
    async list() { return check(await (await supa()).from(stable()).select("*")) || []; },
    async add(rec) { check(await (await supa()).from(stable()).insert(rec)); return rec; },
    async clear() { check(await (await supa()).from(stable()).delete().neq("id", "")); }
  });
})();
