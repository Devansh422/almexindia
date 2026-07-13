/* Fetches homepage content (carousel slides, 9 feature tiles, event tiles)
   and real images from the live site, then rebuilds index.html.
   Run: node build/home.js */
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const HIMG = path.join(ROOT, "images", "pages", "home");
fs.mkdirSync(HIMG, { recursive: true });

function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function inlineMd(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}
function extOf(b) { if (b[0] === 0x89 && b[1] === 0x50) return "png"; if (b[0] === 0xff && b[1] === 0xd8) return "jpg"; if (b[0] === 0x52 && b[8] === 0x57) return "webp"; return "jpg"; }
async function dl(url, destNoExt) {
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  const file = destNoExt + "." + extOf(buf);
  fs.writeFileSync(file, buf);
  return path.relative(ROOT, file).replace(/\\/g, "/");
}
function findKey(o, key, d) { if (d > 9 || !o || typeof o !== "object") return null; if (Array.isArray(o[key])) return o[key]; for (const k in o) { const r = findKey(o[k], key, d + 1); if (r) return r; } return null; }

// resolve a live slug/url to a local page file
function resolveLink(slug, url) {
  const candidates = [];
  if (slug) candidates.push(slug);
  if (url) candidates.push(url.replace(/\/$/, "").split("/").pop());
  const map = { "vulcanizing-splice-materials": "splice-materials", "lightweight": "lightweight-presses" };
  for (let c of candidates) {
    c = map[c] || c;
    if (fs.existsSync(path.join(ROOT, c + ".html"))) return c + ".html";
  }
  return "products.html";
}

(async function () {
  let json;
  for (let i = 0; i < 4; i++) {
    try { const r = await fetch("https://www.almex.com/page-data/india/en/page-data.json", { headers: { "User-Agent": "Mozilla/5.0" } }); if (r.ok) { json = await r.json(); break; } } catch (e) {}
  }
  if (!json) throw new Error("could not fetch homepage page-data");
  const data = json.result.data;
  const slides = findKey(data, "homepageCarouselSlides", 0) || [];
  const tiles = findKey(data, "homepageTiles", 0) || [];
  const eventTiles = findKey(data, "homepageEventTiles", 0) || [];
  console.log("slides:" + slides.length + " tiles:" + tiles.length + " events:" + eventTiles.length);

  // --- slides ---
  const slideHtml = [];
  for (let i = 0; i < slides.length; i++) {
    const s = slides[i];
    let img = "";
    if (s.asset && s.asset.url) { try { img = await dl(s.asset.url, path.join(HIMG, "slide-" + (i + 1))); } catch (e) { console.log("  slide img fail " + i + ": " + e.message); } }
    const link = resolveLink(s.page && s.page.slug, s.url);
    const text = (s.slideText || s.slideHeading || "").trim();
    slideHtml.push(
      `<a class="slide${i === 0 ? " active" : ""}" href="${link}" style="${img ? `background-image:url(${img})` : "background:linear-gradient(120deg,#0b1f3a,#13335c)"}">` +
      (text ? `<div class="container"><div class="slide-inner"><h2>${esc(text)}</h2></div></div>` : "") +
      `</a>`
    );
  }

  // --- feature tiles ---
  const tileHtml = [];
  for (let i = 0; i < tiles.length; i++) {
    const t = tiles[i];
    let img = "";
    const src = (t.image && t.image.url) || (t.page && t.page.tile && t.page.tile.url);
    if (src) { try { img = await dl(src, path.join(HIMG, "tile-" + (i + 1))); } catch (e) { console.log("  tile img fail " + i + ": " + e.message); } }
    const link = resolveLink(t.page && t.page.slug, null);
    tileHtml.push(
      `<div class="feature">
        <h3>${esc(t.title)}</h3>
        <a class="media" href="${link}">${img ? `<img src="${img}" alt="${esc(t.title)}" loading="lazy" />` : `<span class="ph">${esc(t.title)}</span>`}</a>
        <p>${inlineMd(t.description)}</p>
        <a class="more" href="${link}">more</a>
      </div>`
    );
  }

  // --- event tiles ---
  const eventHtml = [];
  for (let i = 0; i < eventTiles.length; i++) {
    const e = eventTiles[i];
    let img = "";
    if (e.image && e.image.url) { try { img = await dl(e.image.url, path.join(HIMG, "event-" + (i + 1))); } catch (err) {} }
    const href = e.externalLink || "#";
    eventHtml.push(
      `<a class="card" href="${esc(href)}"${e.externalLink ? ' target="_blank"' : ""}>
        ${img ? `<img src="${img}" alt="${esc(e.title)}" loading="lazy" />` : `<span class="ph">${esc(e.title)}</span>`}
        <h3>${esc(e.title)}</h3><p>${inlineMd(e.description)}</p><span class="more">view</span>
      </a>`
    );
  }

  const page = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Almex Group India — Conveyor Belt Vulcanizing Presses, Splice Materials & Services</title>
  <meta name="description" content="Almex Group India — conveyor belt vulcanizing presses, splice materials, control systems, belt management and global field services for mining, ports and heavy industry." />
  <link rel="stylesheet" href="css/style.css" />
</head>
<body data-root="" data-active="home">
  <a class="skip-link" href="#main">Skip to main content</a>
  <div id="site-header"></div>
  <main id="main">
    <section class="hero">
      <div class="slides">
        ${slideHtml.join("\n        ")}
        <button class="slide-arrow prev" aria-label="Previous slide">&#10094;</button>
        <button class="slide-arrow next" aria-label="Next slide">&#10095;</button>
      </div>
      <div class="hero-bar"></div>
      <div class="slide-controls"></div>
    </section>

    <section class="features">
      <div class="container">
        <div class="feature-grid">
          ${tileHtml.join("\n          ")}
        </div>
      </div>
    </section>
${eventHtml.length ? `
    <section class="section alt">
      <div class="container">
        <div class="section-head"><span class="eyebrow">Featured</span><h2>News, Case Studies & Resources</h2></div>
        <div class="card-grid">
          ${eventHtml.join("\n          ")}
        </div>
      </div>
    </section>` : ""}

    <section class="brandbar">
      <div class="container"><div class="row">
        <a href="brand-emsys.html"><img src="images/shared/brands/emsys.png" alt="EMSYS" /></a>
        <a href="brand-fusion.html"><img src="images/shared/brands/fusion.png" alt="Fusion" /></a>
        <a href="brand-votech.html"><img src="images/shared/brands/votech.png" alt="votech" /></a>
        <a href="brand-institute.html"><img src="images/shared/brands/institute.png" alt="Almex Institute" /></a>
        <a href="brand-almex.html"><img src="images/shared/brands/knight.png" alt="Almex" /></a>
      </div></div>
    </section>
  </main>
  <div id="site-footer"></div>
  <script src="js/components.js"></script>
  <script src="js/main.js"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, "index.html"), page, "utf8");
  console.log("index.html rebuilt.");
})();
