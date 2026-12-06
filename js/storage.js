/* =========================================================
   طبقة البيانات — كل الدوال async عشان التحويل لـ Firebase أو Supabase
   يكون بتبديل «المزوّد» فقط بدون تغيير باقي الكود.
   شكل السجل: { id, name, category, grade, promise, date }
   ========================================================= */
(function () {
  const KEY = "shajara.participants.v1";

  const localProvider = {
    async list() {
      try { return JSON.parse(localStorage.getItem(KEY) || "[]"); }
      catch (e) { return []; }
    },
    async add(rec) {
      const all = await this.list();
      all.push(rec);
      try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {}
      return rec;
    },
    async clear() {
      try { localStorage.removeItem(KEY); } catch (e) {}
    }
  };

  // مكان جاهز لمزوّدات السحابة (شوفوا README)
  const providers = { local: localProvider };

  function pick() {
    const name = (window.APP_CONFIG.storage || {}).provider || "local";
    return providers[name] || localProvider;
  }

  // إذا فشل الحفظ السحابي (مثلاً انقطع النت) ننحفظ على الجهاز عشان ما تضيع المشاركة
  async function safe(fn, fallback) {
    const p = pick();
    if (p === localProvider) return fn(p);
    try { return await fn(p); }
    catch (e) { console.warn("تعذّر الاتصال بالحفظ السحابي، استخدمنا الجهاز:", e); return fallback(); }
  }

  window.Store = {
    registerProvider(name, impl) { providers[name] = impl; },
    async addParticipant(data) {
      const rec = Object.assign({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        date: new Date().toISOString()
      }, data);
      return safe(p => p.add(rec), () => localProvider.add(rec));
    },
    async listParticipants() { return safe(p => p.list(), () => localProvider.list()); },
    async clearAll() { return pick().clear(); },
    async treeCount() { return (await this.listParticipants()).length; }
  };
})();
