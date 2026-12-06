/* =========================================================
   الغصن الرابع «عطشانة يا عصفورة؟»
   نسحب صحن الماء: للشمس (يسخن ويتبخر) أو للظل (العصفورة تنزل تشرب)
   ========================================================= */
Stages.define({
  num: 4,
  mount(area, api) {
    area.innerHTML = `
      <div class="g-bird">
        <div class="bird-scene">
          <div class="bs-art"></div>
          <div class="drop-zone zone-sun" data-zone="sun"><span>☀️ الشمس</span></div>
          <div class="drop-zone zone-shade" data-zone="shade"><span>🌳 الظل</span></div>
          <div class="bird is-thirsty"><div class="bird-inner"></div></div>
        </div>
        <div class="dish-tray">
          <div class="dish tappable" role="button" tabindex="0" aria-label="صحن الماء: نسحبه للظل أو للشمس"></div>
          <span class="tray-label">نسحب صحن الماء 👆</span>
        </div>
      </div>`;

    const scene = area.querySelector(".bird-scene");
    Art.mount(area.querySelector(".bs-art"), "bird-scene");
    const bird = area.querySelector(".bird");
    Art.mount(bird.querySelector(".bird-inner"), "bird");
    const dish = area.querySelector(".dish");
    Art.mount(dish, "water-dish");
    const zones = [...area.querySelectorAll(".drop-zone")];
    const label = area.querySelector(".tray-label");
    let busy = false;

    function inSun() {
      busy = true;
      dish.classList.add("is-hot");
      Sound.play("wrong");
      api.hint("الماء يسخن ويتبخر في الشمس! ☀️💨 لنجرّب مكانًا أبرد", "bad");
      setTimeout(() => {
        Drag.home(dish, true);
        setTimeout(() => { dish.classList.remove("is-hot"); busy = false; }, 600);
      }, 1700);
    }

    function inShade() {
      busy = true;
      dish.dataset.locked = "1";
      scene.classList.add("is-done");
      label.textContent = "الصحن في الظل 💧";
      Sound.play("drop");
      Fx.sparkleAt(dish, { count: 12, spread: 50, colors: ["#5BC0EB", "#BFF0EF", "#FFFFFF"] });

      // العصفورة تطير من الغصن لجنب الصحن
      const sr = scene.getBoundingClientRect(), dr = dish.getBoundingClientRect();
      // تنزل يمين الصحن وتواجهه، وإذا ما فيه مكان تنزل يساره وتلتفت له
      let toX = ((dr.right - sr.left) / sr.width * 100) + 3;
      const leftSide = toX > 86;
      if (leftSide) toX = ((dr.left - sr.left) / sr.width * 100) - 12;
      const toY = ((dr.top + dr.height * 0.75 - sr.top) / sr.height * 100);
      const fromX = 60, fromY = 50.5;
      const midX = (fromX + toX) / 2, midY = Math.min(fromY, toY) - 18;
      bird.classList.remove("is-thirsty");
      bird.classList.add("is-flying", "is-flip");
      Sound.play("leaf");
      const fly = bird.animate([
        { left: fromX + "%", top: fromY + "%" },
        { left: midX + "%", top: midY + "%" },
        { left: toX + "%", top: toY + "%" }
      ], { duration: Fx.reduced ? 10 : 1400, easing: "ease-in-out", fill: "forwards" });
      fly.onfinish = () => {
        bird.style.left = toX + "%";
        bird.style.top = toY + "%";
        fly.cancel();
        bird.classList.remove("is-flying");
        if (!leftSide) bird.classList.remove("is-flip");
        bird.classList.add("is-drinking");
        Sound.play("drop");
        setTimeout(() => Sound.play("drop"), 900);
        setTimeout(() => {
          bird.classList.remove("is-drinking");
          bird.classList.add("is-happy");
          Fx.sparkleAt(bird, { count: 18, spread: 70, colors: ["#E0457B", "#F7A8C4", "#FBE3A0"] });
          api.complete("شربت العصفورة وارتوت! 🐦💚");
        }, 2300);
      };
    }

    Drag.make(dish, {
      onMove(x, y) { if (!busy) Drag.highlight(x, y, zones); },
      onDrop(x, y) {
        Drag.clear(zones);
        if (busy) return null;
        const z = Drag.hit(x, y, zones, 4);
        if (!z) { api.hint("نحط الصحن في مكان داخل الصورة: الشمس أو الظل", "info"); return null; }
        if (z.dataset.zone === "sun") { inSun(); return "keep"; }
        inShade(); return "keep";
      },
      onTap() { if (!busy) api.hint("نسحب الصحن بالإصبع ونحطه في المكان المناسب 👆", "info"); }
    });

    // لوحة المفاتيح: Enter يحط الصحن في الظل مباشرة
    dish.addEventListener("keydown", e => {
      if ((e.key === "Enter" || e.key === " ") && !busy) {
        e.preventDefault();
        const zr = zones[1].getBoundingClientRect(), dr = dish.getBoundingClientRect();
        dish.style.transform = `translate(${zr.left + zr.width / 2 - (dr.left + dr.width / 2)}px,${zr.top + zr.height / 2 - (dr.top + dr.height / 2)}px)`;
        inShade();
      }
    });
  }
});
