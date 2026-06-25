/* ===========================================================
   Interactive behavior: mobile nav, mega-menu, carousel, form
   =========================================================== */
window.__initNav = function () {
  var toggle = document.querySelector(".nav-toggle");
  var navList = document.querySelector(".nav-list");
  var backdrop = document.querySelector(".nav-backdrop");

  function closeMobile() {
    if (navList) navList.classList.remove("open");
    if (toggle) { toggle.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
    if (backdrop) backdrop.classList.remove("show");
  }

  if (toggle && navList) {
    toggle.addEventListener("click", function () {
      var open = navList.classList.toggle("open");
      toggle.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (backdrop) backdrop.classList.toggle("show", open);
    });
  }
  if (backdrop) backdrop.addEventListener("click", closeMobile);

  // Mobile: tap a top-level item with a mega panel to expand it
  document.querySelectorAll(".nav-list > li > a").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (window.innerWidth <= 760) {
        var li = a.parentElement;
        if (li.querySelector(".mega")) { e.preventDefault(); li.classList.toggle("open-sub"); }
      }
    });
  });

  // Desktop: mega-menu close (×) button hides the panel until pointer leaves
  document.querySelectorAll(".mega-close").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      var mega = btn.closest(".mega");
      var li = btn.closest("li");
      if (mega) mega.classList.add("force-hide");
      if (li) li.addEventListener("mouseleave", function () { mega.classList.remove("force-hide"); }, { once: true });
    });
  });
};

/* ---- Hero carousel ---- */
document.addEventListener("DOMContentLoaded", function () {
  var hero = document.querySelector(".hero");
  if (!hero) return;
  var slides = Array.prototype.slice.call(hero.querySelectorAll(".slide"));
  if (!slides.length) return;
  var dotsWrap = hero.querySelector(".slide-controls");
  var idx = 0, timer = null, DELAY = 6000;

  slides.forEach(function (_, i) {
    var b = document.createElement("button");
    b.className = "slide-dot" + (i === 0 ? " active" : "");
    b.setAttribute("aria-label", "Go to slide " + (i + 1));
    b.addEventListener("click", function () { go(i); reset(); });
    dotsWrap.appendChild(b);
  });
  var dots = Array.prototype.slice.call(dotsWrap.querySelectorAll(".slide-dot"));

  function go(n) {
    slides[idx].classList.remove("active"); dots[idx].classList.remove("active");
    idx = (n + slides.length) % slides.length;
    slides[idx].classList.add("active"); dots[idx].classList.add("active");
  }
  function next() { go(idx + 1); }
  function prev() { go(idx - 1); }
  function reset() { clearInterval(timer); timer = setInterval(next, DELAY); }

  var nextBtn = hero.querySelector(".slide-arrow.next");
  var prevBtn = hero.querySelector(".slide-arrow.prev");
  if (nextBtn) nextBtn.addEventListener("click", function () { next(); reset(); });
  if (prevBtn) prevBtn.addEventListener("click", function () { prev(); reset(); });
  hero.addEventListener("mouseenter", function () { clearInterval(timer); });
  hero.addEventListener("mouseleave", reset);
  reset();
});

/* ---- Contact form (front-end only) ---- */
document.addEventListener("DOMContentLoaded", function () {
  var form = document.getElementById("contact-form");
  if (!form) return;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var msg = document.getElementById("form-status");
    if (msg) { msg.textContent = "Thank you — your message has been received. Our team will respond shortly."; msg.style.color = "#1c7a3e"; }
    form.reset();
  });
});
