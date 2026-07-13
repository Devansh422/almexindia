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

  initSearch();
};

/* ---- Site search with live suggestions ---- */
function initSearch() {
  var form = document.querySelector(".search");
  var input = form && form.querySelector('input[type="search"]');
  if (!form || !input) return;
  var ROOT = document.body.getAttribute("data-root") || "";
  var box = document.createElement("div");
  box.className = "search-suggest";
  box.setAttribute("role", "listbox");
  form.appendChild(box);
  input.setAttribute("autocomplete", "off");

  var index = null, loading = false, pending = null;
  var items = [], active = -1, timer = null;

  function load(cb) {
    if (index) return cb();
    pending = cb;
    if (loading) return;
    loading = true;
    fetch(ROOT + "js/search-index.json")
      .then(function (r) { return r.json(); })
      .then(function (j) { index = j; if (pending) pending(); })
      .catch(function () { index = []; if (pending) pending(); });
  }
  function escHtml(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function escRx(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function highlight(title, tokens) {
    var t = escHtml(title);
    tokens.forEach(function (tok) {
      if (tok) t = t.replace(new RegExp("(" + escRx(tok) + ")(?![^<]*>)", "i"), "<b>$1</b>");
    });
    return t;
  }
  function match(q, tokens, requireAll) {
    var res = [];
    index.forEach(function (p) {
      var t = p.title.toLowerCase(), d = (p.desc || "").toLowerCase(), x = (p.text || "").toLowerCase();
      var score = 0, hits = 0;
      for (var i = 0; i < tokens.length; i++) {
        var tok = tokens[i];
        if (t.indexOf(tok) === 0) { score += 50; hits++; }
        else if (t.indexOf(tok) > -1) { score += 30; hits++; }
        else if (d.indexOf(tok) > -1) { score += 15; hits++; }
        else if (x.indexOf(tok) > -1) { score += 8; hits++; }
        else if (requireAll) { score = 0; break; }
      }
      if (score && t.indexOf(q) > -1) score += 25;
      if (score && hits) res.push({ p: p, s: score });
    });
    res.sort(function (a, b) { return b.s - a.s || a.p.title.localeCompare(b.p.title); });
    return res.slice(0, 8).map(function (r) { return r.p; });
  }
  function search(q) {
    q = q.toLowerCase();
    var tokens = q.split(/\s+/).filter(Boolean);
    if (!tokens.length) return [];
    var strict = match(q, tokens, true);       // every word matches
    if (strict.length) return strict;
    return match(q, tokens, false);            // fallback: any word matches
  }
  function close() {
    box.classList.remove("show"); box.innerHTML = "";
    items = []; active = -1;
  }
  function render(list, tokens) {
    if (!list.length) {
      box.innerHTML = '<div class="snone">No results found</div>';
      box.classList.add("show"); items = []; active = -1;
      return;
    }
    box.innerHTML = list.map(function (p) {
      var thumb = p.thumb
        ? '<span class="sthumb"><img src="' + ROOT + p.thumb + '" alt="" loading="lazy" /></span>'
        : '<span class="sthumb sthumb-empty"></span>';
      return '<a class="sopt" role="option" href="' + ROOT + p.url + '">' + thumb +
        '<span class="smeta"><span class="stitle">' + highlight(p.title, tokens) + '</span>' +
        (p.crumb ? '<span class="scrumb">' + escHtml(p.crumb) + '</span>' : "") +
        "</span></a>";
    }).join("");
    box.classList.add("show");
    items = Array.prototype.slice.call(box.querySelectorAll(".sopt"));
    active = -1;
  }
  function update() {
    var q = input.value.trim();
    if (q.length < 2) { close(); return; }
    load(function () {
      render(search(q), q.toLowerCase().split(/\s+/).filter(Boolean));
    });
  }
  function setActive(n) {
    if (!items.length) return;
    active = (n + items.length) % items.length;
    items.forEach(function (el, i) { el.classList.toggle("active", i === active); });
    items[active].scrollIntoView({ block: "nearest" });
  }
  function go() {
    var t = active > -1 ? items[active] : items[0];
    if (t) window.location.href = t.href;
  }

  input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(update, 120); });
  input.addEventListener("focus", function () { load(function () {}); if (input.value.trim().length >= 2) update(); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
    else if (e.key === "Enter") { e.preventDefault(); go(); }
    else if (e.key === "Escape") { close(); }
  });
  form.addEventListener("submit", function (e) { e.preventDefault(); if (items.length) go(); else update(); });
  document.addEventListener("click", function (e) { if (!form.contains(e.target)) close(); });
}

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
