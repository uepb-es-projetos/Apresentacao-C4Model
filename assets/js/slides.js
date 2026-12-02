/* ==========================================================================
   Controlador da Apresentação Minimalista — C4 Model Builder (UEPB)
   ========================================================================== */

(function() {
  const slides = Array.from(document.querySelectorAll(".slide"));
  const viewport = document.getElementById("slide-viewport");
  const counterEl = document.getElementById("deck-counter");
  const progressEl = document.getElementById("deck-progress-fill");
  const prevBtn = document.getElementById("btn-prev-slide");
  const nextBtn = document.getElementById("btn-next-slide");
  const indexBtn = document.getElementById("btn-toggle-index");
  const indexDrawer = document.getElementById("index-drawer");
  const indexList = document.getElementById("index-list");
  const fullscreenBtn = document.getElementById("btn-fullscreen");

  let current = 0;

  function buildIndex() {
    if (!indexList) return;
    indexList.textContent = "";
    slides.forEach(function(sl, idx) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "index-item";
      const titleEl = sl.querySelector(".slide-title, .cover-title");
      const titleTxt = titleEl ? titleEl.textContent.trim() : ("Slide " + (idx + 1));

      const numSpan = document.createElement("span");
      numSpan.className = "index-num";
      numSpan.textContent = String(idx + 1).padStart(2, "0");

      const txtSpan = document.createElement("span");
      txtSpan.textContent = titleTxt;

      btn.appendChild(numSpan);
      btn.appendChild(txtSpan);
      btn.onclick = function() {
        goTo(idx);
        indexDrawer.classList.add("is-hidden");
      };
      indexList.appendChild(btn);
    });
  }

  function updateScale() {
    if (!viewport) return;
    if (window.innerWidth <= 780) {
      viewport.style.transform = "none";
      return;
    }
    const availW = Math.max(320, window.innerWidth - 36);
    const availH = Math.max(240, window.innerHeight - 80);
    const scale = Math.min(availW / 1280, availH / 720, 1.35);
    viewport.style.transform = "scale(" + scale.toFixed(4) + ")";
  }

  function goTo(idx) {
    if (slides.length === 0) return;
    current = Math.max(0, Math.min(slides.length - 1, idx));
    slides.forEach(function(sl, i) {
      sl.classList.toggle("is-active", i === current);
    });

    if (counterEl) counterEl.textContent = (current + 1) + " / " + slides.length;
    if (progressEl) progressEl.style.width = (((current + 1) / slides.length) * 100).toFixed(1) + "%";
    if (prevBtn) prevBtn.disabled = current === 0;
    if (nextBtn) nextBtn.disabled = current === slides.length - 1;

    if (indexList) {
      Array.from(indexList.children).forEach(function(item, i) {
        item.classList.toggle("is-active", i === current);
      });
    }

    try {
      const targetHash = "#slide-" + (current + 1);
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, "", targetHash);
      }
    } catch (e) {}
  }

  function readHashIndex() {
    const m = String(window.location.hash || "").match(/#slide-(\d+)/);
    if (m) {
      const n = parseInt(m[1], 10) - 1;
      if (!Number.isNaN(n) && n >= 0 && n < slides.length) return n;
    }
    return 0;
  }

  if (prevBtn) prevBtn.onclick = function() { goTo(current - 1); };
  if (nextBtn) nextBtn.onclick = function() { goTo(current + 1); };
  if (indexBtn && indexDrawer) {
    indexBtn.onclick = function() {
      indexDrawer.classList.toggle("is-hidden");
    };
  }
  if (fullscreenBtn) {
    fullscreenBtn.onclick = function() {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(function() {});
      } else {
        document.exitFullscreen().catch(function() {});
      }
    };
  }

  document.addEventListener("keydown", function(ev) {
    if (ev.target && (ev.target.tagName === "INPUT" || ev.target.tagName === "TEXTAREA")) return;
    if (ev.key === "ArrowRight" || ev.key === "PageDown" || ev.key === " ") {
      ev.preventDefault();
      goTo(current + 1);
    } else if (ev.key === "ArrowLeft" || ev.key === "PageUp") {
      ev.preventDefault();
      goTo(current - 1);
    } else if (ev.key === "Home") {
      ev.preventDefault();
      goTo(0);
    } else if (ev.key === "End") {
      ev.preventDefault();
      goTo(slides.length - 1);
    } else if (ev.key === "f" || ev.key === "F") {
      if (fullscreenBtn) fullscreenBtn.click();
    } else if (ev.key === "Escape" && indexDrawer) {
      indexDrawer.classList.add("is-hidden");
    }
  });

  document.querySelectorAll(".quiz-block").forEach(function(block) {
    const opts = block.querySelectorAll(".quiz-opt");
    const fb = block.querySelector(".quiz-feedback");
    opts.forEach(function(opt) {
      opt.onclick = function() {
        opts.forEach(function(o) {
          o.classList.remove("is-right", "is-wrong");
        });
        const isCorrect = opt.getAttribute("data-correct") === "true";
        opt.classList.add(isCorrect ? "is-right" : "is-wrong");
        if (fb) {
          fb.textContent = opt.getAttribute("data-feedback") || "";
          fb.classList.add("is-visible");
        }
      };
    });
  });

  slides.forEach(function(sl, idx) {
    const numSpan = sl.querySelector(".slide-footer span:last-child");
    if (numSpan) numSpan.textContent = (idx + 1) + " / " + slides.length;
  });

  window.addEventListener("resize", updateScale);
  buildIndex();
  updateScale();
  goTo(readHashIndex());
})();
