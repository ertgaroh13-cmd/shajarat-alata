/* =========================================================
   الصوت: النشيد في الخلفية + أصوات تفاعل مولّدة بالكود
   - النشيد يبدأ عند لمس البذرة ويكمل طول الرحلة (loop) بدون ما يعيد
   - يخفت لـ 10% لحظة أي صوت تفاعل ثم يرجع بنعومة لـ 25%
   ========================================================= */
(function () {
  const cfg = window.APP_CONFIG;
  const MUTE_KEY = "shajara.muted";
  let ctx = null, musicGain = null, sfxGain = null, el = null;
  let started = false, useElementVolume = false, duckTimer = null;
  let muted = false;
  try { muted = localStorage.getItem(MUTE_KEY) === "1"; } catch (e) {}

  const listeners = [];
  const emit = () => listeners.forEach(fn => fn(muted));

  function ensureCtx() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.5;
    sfxGain.connect(ctx.destination);
    return ctx;
  }

  function setMusicLevel(v, secs) {
    if (useElementVolume || !musicGain) {
      if (el) el.volume = Math.max(0, Math.min(1, v));
      return;
    }
    const t = ctx.currentTime;
    musicGain.gain.cancelScheduledValues(t);
    musicGain.gain.setValueAtTime(musicGain.gain.value, t);
    musicGain.gain.linearRampToValueAtTime(v, t + (secs || 0.3));
  }

  function startMusic() {
    if (started) return;
    started = true;
    el = new Audio(cfg.anthem);
    el.loop = true;
    el.preload = "auto";
    // على file:// المتصفح يكتم مصدر Web Audio، فنستخدم volume العادي
    useElementVolume = location.protocol === "file:" || !ensureCtx();
    if (!useElementVolume) {
      try {
        const src = ctx.createMediaElementSource(el);
        musicGain = ctx.createGain();
        musicGain.gain.value = 0;
        src.connect(musicGain).connect(ctx.destination);
      } catch (e) { useElementVolume = true; }
    }
    if (useElementVolume) el.volume = 0;
    if (!muted) {
      el.play().catch(() => {});
      setMusicLevel(cfg.musicVolume, 1.5);
    }
  }

  function duck() {
    if (!started || muted) return;
    setMusicLevel(cfg.duckVolume, 0.12);
    clearTimeout(duckTimer);
    duckTimer = setTimeout(() => setMusicLevel(cfg.musicVolume, 0.9), 700);
  }

  /* ---------- أصوات مولّدة ---------- */
  function tone(freq, start, dur, opts) {
    opts = opts || {};
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = opts.type || "sine";
    o.frequency.setValueAtTime(freq, start);
    if (opts.to) o.frequency.exponentialRampToValueAtTime(opts.to, start + dur);
    const peak = opts.gain == null ? 0.35 : opts.gain;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(peak, start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g).connect(sfxGain);
    o.start(start); o.stop(start + dur + 0.05);
  }
  function noise(start, dur, opts) {
    opts = opts || {};
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = ctx.createBufferSource(); s.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = opts.filter || "bandpass";
    f.frequency.value = opts.freq || 2000;
    f.Q.value = opts.q || 1;
    const g = ctx.createGain(); g.gain.value = opts.gain || 0.4;
    s.connect(f).connect(g).connect(sfxGain);
    s.start(start);
  }

  const SFX = {
    drop(t) { tone(1100, t, 0.18, { to: 320, gain: 0.3 }); },
    pop(t) { tone(420, t, 0.1, { to: 900, gain: 0.25 }); },
    leaf(t) { noise(t, 0.28, { freq: 2600, q: 0.8, gain: 0.25 }); noise(t + 0.08, 0.2, { freq: 1600, gain: 0.15 }); },
    crack(t) { noise(t, 0.12, { freq: 1300, q: 2, gain: 0.6 }); tone(180, t, 0.12, { to: 90, type: "triangle", gain: 0.25 }); },
    sparkle(t) { for (let i = 0; i < 6; i++) tone(1800 + Math.random() * 1600, t + i * 0.045, 0.22, { gain: 0.12 }); },
    success(t) { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, t + i * 0.09, 0.35, { type: "triangle", gain: 0.22 })); },
    wrong(t) { tone(330, t, 0.16, { type: "triangle", gain: 0.2 }); tone(247, t + 0.14, 0.22, { type: "triangle", gain: 0.2 }); },
    click(t) { tone(700, t, 0.05, { type: "square", gain: 0.06 }); },
    clap(t) { for (let i = 0; i < 26; i++) noise(t + i * 0.06 + Math.random() * 0.05, 0.07, { filter: "highpass", freq: 1400, gain: 0.35 }); }
  };

  window.Sound = {
    startMusic,
    duck,
    /* opts.noDuck: للأصوات المتكررة (مثل القطرات) عشان النشيد ما يظل منخفض */
    play(name, opts) {
      if (muted || !SFX[name] || !ensureCtx()) return;
      if (ctx.state === "suspended") ctx.resume();
      if (!(opts && opts.noDuck)) duck();
      SFX[name](ctx.currentTime + 0.01);
    },
    isMuted: () => muted,
    status: () => ({ started, playing: !!el && !el.paused, time: el ? el.currentTime : 0 }),
    toggleMute() {
      muted = !muted;
      try { localStorage.setItem(MUTE_KEY, muted ? "1" : "0"); } catch (e) {}
      if (el) {
        if (muted) el.pause();
        else { if (ctx && ctx.state === "suspended") ctx.resume(); el.play().catch(() => {}); setMusicLevel(cfg.musicVolume, 0.6); }
      }
      emit();
      return muted;
    },
    onChange(fn) { listeners.push(fn); fn(muted); }
  };

  // إيقاف مؤقت لما الصفحة تختفي، ويكمل من نفس المكان لما ترجع
  document.addEventListener("visibilitychange", () => {
    if (!el || muted) return;
    if (document.hidden) el.pause(); else el.play().catch(() => {});
  });
})();
