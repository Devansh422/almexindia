/* Fetches each product's Gatsby page-data, downloads real images,
   and generates a detail page per product + rebuilds category pages.
   Run: node build/products.js */
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const IMG = path.join(ROOT, "images");
const SRC = path.join(ROOT, "build", "sources", "products"); // .url source lists
const POUT = path.join(IMG, "pages", "products");            // image output root
fs.mkdirSync(POUT, { recursive: true });

/* ---------- categories + their target page ---------- */
const CATS = {
  "Heavyweight Presses": "heavyweight-presses.html",
  "Lightweight": "lightweight-presses.html",
  "Fluid & Pressure Pumps": "pumps.html",
  "Control Systems": "control-systems.html",
  "Belt Management": "belt-management.html",
};
/* category name -> images/pages/products/<slug> folder */
const CAT_SLUG = {
  "Heavyweight Presses": "heavyweight-presses",
  "Lightweight": "lightweight",
  "Fluid & Pressure Pumps": "pumps",
  "Control Systems": "control-systems",
  "Belt Management": "belt-management",
};
const CAT_TITLE = {
  "heavyweight-presses.html": "Heavyweight Presses",
  "lightweight-presses.html": "Lightweight Presses",
  "pumps.html": "Fluid & Pressure Pumps",
  "control-systems.html": "Control Systems",
  "belt-management.html": "Belt Management",
};
const CAT_INTRO = {
  "heavyweight-presses.html": `<p>Almex Presses are renowned for their legendary durability and dependability for over 50 years.</p><p>Vulcanizers are available in 2-piece Frame styles or Sectional styles with size, psi, in bias or rectangular configurations. All presses are custom made to your specifications. Repair presses are also available for spot and edge repairs in the field or shop.</p>`,
  "lightweight-presses.html": `<p>Almex offers a comprehensive line of rugged and reliable light-duty presses, ideal for shop installations and in-the-field PU and PVC belt splicing applications.</p>`,
  "pumps.html": `<p>Almex fluid and pressure pumps deliver the consistent, controlled clamping force vulcanizing requires — engineered to pair seamlessly with the Almex press range.</p>`,
  "control-systems.html": `<p>Almex offers a complete line of vulcanizer control boxes (including ground-fault options), tablets and applications to manage your vulcanizing operations and ensure the perfect splice every time.</p>`,
  "belt-management.html": `<p>Almex Canada provides innovative solutions to conveyor belt problems, focusing on advanced conveyor belt rip detection, belt and material monitoring and management.</p>`,
};

/* ---------- read .url shortcut files ---------- */
function readProducts() {
  const list = [];
  for (const cat of Object.keys(CATS)) {
    const dir = path.join(SRC, cat);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".url"))) {
      const txt = fs.readFileSync(path.join(dir, f), "utf8");
      const m = txt.match(/URL=(.*)/i);
      if (!m) continue;
      const u = m[1].trim().replace(/\/$/, "");
      const slug = u.split("/").pop();
      list.push({ cat, page: CATS[cat], name: f.replace(/\.url$/i, ""), slug, url: u });
    }
  }
  return list;
}

/* ---------- minimal markdown -> HTML ---------- */
function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function inline(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}
function mdToHtml(md) {
  if (!md || !md.trim()) return "";
  const lines = md.replace(/\r/g, "").split("\n");
  let html = "", i = 0;
  const isTableSep = (l) => /^\s*\|?[\s:|-]*-[\s:|-]*\|?\s*$/.test(l) && l.includes("-");
  const isRow = (l) => l.includes("|");
  while (i < lines.length) {
    let line = lines[i];
    if (!line.trim()) { i++; continue; }
    // table
    if (isRow(line) && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const head = line.split("|").map((c) => c.trim()).filter((c, idx, a) => !(c === "" && (idx === 0 || idx === a.length - 1)));
      i += 2;
      const rows = [];
      while (i < lines.length && isRow(lines[i]) && lines[i].trim()) {
        const cells = lines[i].split("|").map((c) => c.trim());
        if (cells[0] === "") cells.shift();
        if (cells[cells.length - 1] === "") cells.pop();
        rows.push(cells); i++;
      }
      html += "<table><thead><tr>" + head.map((h) => "<th>" + inline(h) + "</th>").join("") + "</tr></thead><tbody>";
      html += rows.map((r) => "<tr>" + r.map((c) => "<td>" + inline(c) + "</td>").join("") + "</tr>").join("");
      html += "</tbody></table>";
      continue;
    }
    // bullet list
    if (/^\s*[-*]\s+/.test(line)) {
      html += "<ul>";
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        html += "<li>" + inline(lines[i].replace(/^\s*[-*]\s+/, "")) + "</li>"; i++;
      }
      html += "</ul>"; continue;
    }
    // paragraph (gather until blank)
    const para = [];
    while (i < lines.length && lines[i].trim() && !isRow(lines[i]) && !/^\s*[-*]\s+/.test(lines[i])) {
      para.push(lines[i].trim()); i++;
    }
    if (para.length) html += "<p>" + para.map(inline).join("<br>") + "</p>";
  }
  return html;
}

/* ---------- image download ---------- */
function extFromBytes(buf) {
  if (buf[0] === 0x89 && buf[1] === 0x50) return "png";
  if (buf[0] === 0xff && buf[1] === 0xd8) return "jpg";
  if (buf[0] === 0x52 && buf[1] === 0x49 && buf[8] === 0x57) return "webp";
  if (buf[0] === 0x3c) return "svg";
  return "jpg";
}
async function download(url, destNoExt) {
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  const ext = extFromBytes(buf);
  const file = destNoExt + "." + ext;
  fs.writeFileSync(file, buf);
  return path.relative(ROOT, file).replace(/\\/g, "/");
}

/* ---------- pdf download (Resources) ---------- */
function pdfSlug(s) {
  return String(s || "document").toLowerCase().replace(/\.pdf$/, "").replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "document";
}
async function downloadPdf(url, dir, fileName, used) {
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.join(ROOT, dir), { recursive: true });
  let base = pdfSlug(fileName), name = base, i = 2;
  while (used.has(name)) name = base + "-" + i++;
  used.add(name);
  const rel = dir + "/" + name + ".pdf";
  fs.writeFileSync(path.join(ROOT, rel), buf);
  return rel;
}

/* ---------- detail page template ---------- */
function detailPage(p, data, imgs) {
  const gallery = imgs.slice(1).map((g) => `<a class="gimg" href="${g}" target="_blank"><img src="${g}" alt="${esc(data.title)}" loading="lazy" /></a>`).join("");
  const main = imgs[0] ? `<img src="${imgs[0]}" alt="${esc(data.title)}" />` : `<span class="ph">${esc(data.title)}</span>`;
  const sections = [];
  if (data.productInfo) sections.push(`<div class="prod-info">${mdToHtml(data.productInfo)}</div>`);
  let bodyMid = "";
  if (data.features) bodyMid += `<section class="section"><div class="container"><div class="banner"><h2>Features</h2></div><div class="md">${mdToHtml(data.features)}</div></div></section>`;
  if (data.specs) bodyMid += `<section class="section"><div class="container"><div class="banner"><h2>Specifications</h2></div><div class="md table-wrap">${mdToHtml(data.specs)}</div></div></section>`;
  const pdfs = (data.pdfDownloads || []).filter((d) => d.url).map((d) => `<li><a href="${d.local || d.url}" target="_blank">${esc(d.documentTitle || d.fileName)}</a></li>`).join("");
  const pdfBlock = pdfs ? `<section class="section"><div class="container"><div class="banner"><h2>Resources</h2></div><ul class="pdf-list">${pdfs}</ul></div></section>` : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(data.title)} — Almex Group India</title>
  <meta name="description" content="${esc((data.marketing || data.title).slice(0, 160)).replace(/\n/g, " ")}" />
  <link rel="stylesheet" href="css/style.css" />
</head>
<body data-root="" data-active="products">
  <a class="skip-link" href="#main">Skip to main content</a>
  <div id="site-header"></div>
  <main id="main">
    <section class="page-title"><div class="container">
      <div class="crumbs"><a href="${p.page}">${esc(CAT_TITLE[p.page])}</a> &nbsp;/&nbsp; ${esc(data.title)}</div>
      <h1>${esc(data.title)}</h1>
    </div></section>

    <section class="section"><div class="container">
      <div class="prod-hero">
        <div class="prod-media">${main}${gallery ? `<div class="prod-gallery">${gallery}</div>` : ""}</div>
        <div class="prod-lead">
          ${data.marketing ? `<p class="lead">${inline(data.marketing.trim())}</p>` : ""}
          ${sections.join("")}
          <a class="btn" href="contact.html">Request a Quote</a>
        </div>
      </div>
    </div></section>

    ${bodyMid}
    ${pdfBlock}

    <section class="section"><div class="container">
      <a class="back-link" href="${p.page}">&laquo; Back to ${esc(CAT_TITLE[p.page])}</a>
    </div></section>
  </main>
  <div id="site-footer"></div>
  <script src="js/components.js"></script>
  <script src="js/main.js"></script>
</body>
</html>
`;
}

/* ---------- optional grouping (slug -> ordered sections) ---------- */
const CAT_GROUPS = {
  "heavyweight-presses.html": [
    { heading: "Frame Style Presses", slugs: ["rab4", "ab", "pro100", "pro60", "solo", "prowrap"] },
    { heading: "Sectional Presses", slugs: ["svp", "ubr"] },
    { heading: "Repair Presses", slugs: ["sp", "aev", "ssp4"] },
    { heading: "Spare Parts", slugs: ["pressure-bag", "spare-element", "spare-platen"] },
  ],
};

/* ---------- category page ---------- */
function cardHtml(p) {
  const thumb = p.thumb ? `<img src="${p.thumb}" alt="${esc(p.name)}" loading="lazy" />` : `<span class="ph">${esc(p.name)}</span>`;
  return `<a class="prod-card" href="${p.slug}.html"><span class="prod-thumb">${thumb}</span><span class="prod-name">${esc(p.name)}</span></a>`;
}
function categoryPage(page, products) {
  const bySlug = {};
  products.forEach((p) => (bySlug[p.slug] = p));
  let inner;
  if (CAT_GROUPS[page]) {
    inner = CAT_GROUPS[page].map((g) => {
      const cards = g.slugs.map((s) => bySlug[s]).filter(Boolean).map(cardHtml).join("\n");
      return `<section class="section"><div class="container">
        <div class="banner"><h2>${g.heading}</h2></div>
        <div class="prod-card-grid">${cards}</div></div></section>`;
    }).join("\n");
  } else {
    const cards = products.map(cardHtml).join("\n");
    inner = `<section class="section pad"><div class="container">
      <div class="prod-card-grid">${cards}</div></div></section>`;
  }
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${CAT_TITLE[page]} — Almex Group India</title>
  <meta name="description" content="${CAT_TITLE[page]} from Almex Group India." />
  <link rel="stylesheet" href="css/style.css" />
</head>
<body data-root="" data-active="products">
  <a class="skip-link" href="#main">Skip to main content</a>
  <div id="site-header"></div>
  <main id="main">
    <section class="page-title"><div class="container"><h1>${CAT_TITLE[page]}</h1></div></section>
    <div class="intro">${CAT_INTRO[page] || ""}</div>
    ${inner}
  </main>
  <div id="site-footer"></div>
  <script src="js/components.js"></script>
  <script src="js/main.js"></script>
</body>
</html>
`;
}

function existingThumb(cat, slug) {
  const dir = path.join(POUT, CAT_SLUG[cat], slug);
  if (!fs.existsSync(dir)) return null;
  const hit = fs.readdirSync(dir).find((f) => /^1\./.test(f));
  return hit ? `images/pages/products/${CAT_SLUG[cat]}/${slug}/${hit}` : null;
}

/* ---------- main ---------- */
(async function () {
  const products = readProducts();
  console.log("Found " + products.length + " products.");
  const byPage = {};

  // FAST=1 -> only rebuild category pages from already-downloaded images
  if (process.env.FAST) {
    for (const p of products) (byPage[p.page] = byPage[p.page] || []).push({ name: p.name, slug: p.slug, thumb: existingThumb(p.cat, p.slug) });
    for (const page of Object.keys(CAT_TITLE)) {
      const prods = (byPage[page] || []).sort((a, b) => a.name.localeCompare(b.name));
      fs.writeFileSync(path.join(ROOT, page), categoryPage(page, prods), "utf8");
      console.log("CATEGORY " + page + " (" + prods.length + " products)");
    }
    console.log("Done (FAST).");
    return;
  }

  for (const p of products) {
    const api = `https://www.almex.com/page-data/india/en/${p.slug}/page-data.json`;
    try {
      const res = await fetch(api, { headers: { "User-Agent": "Mozilla/5.0" } });
      if (!res.ok) throw new Error("page-data HTTP " + res.status);
      const json = await res.json();
      const cs = json.result.data.cms.page.contentSource;
      const data = {
        title: cs.title || p.name,
        marketing: cs.marketing, productInfo: cs.productInfo,
        features: cs.features, specs: cs.specs, pdfDownloads: cs.pdfDownloads,
      };
      // download images
      const imgs = [];
      const urls = (cs.images || []).map((x) => x.url).filter(Boolean).slice(0, 6);
      const pdir = path.join(POUT, CAT_SLUG[p.cat], p.slug);
      fs.mkdirSync(pdir, { recursive: true });
      for (let k = 0; k < urls.length; k++) {
        try { imgs.push(await download(urls[k], path.join(pdir, String(k + 1)))); }
        catch (e) { console.log("  img fail " + p.slug + " #" + (k + 1) + ": " + e.message); }
      }
      // download Resources PDFs into the product's pdf folder
      const pdfDir = "pdf/pages/products/" + CAT_SLUG[p.cat] + "/" + p.slug;
      const pdfUsed = new Set();
      for (const d of (data.pdfDownloads || [])) {
        if (!d.url) continue;
        try { d.local = await downloadPdf(d.url, pdfDir, d.fileName || d.documentTitle, pdfUsed); }
        catch (e) { console.log("  pdf fail " + p.slug + ": " + e.message); }
      }
      fs.writeFileSync(path.join(ROOT, p.slug + ".html"), detailPage(p, data, imgs), "utf8");
      (byPage[p.page] = byPage[p.page] || []).push({ name: p.name, slug: p.slug, thumb: imgs[0] });
      console.log("OK  " + p.slug + "  (" + imgs.length + " imgs)");
    } catch (e) {
      console.log("ERR " + p.slug + ": " + e.message);
      // still add to category grid with placeholder
      (byPage[p.page] = byPage[p.page] || []).push({ name: p.name, slug: p.slug, thumb: null });
      fs.writeFileSync(path.join(ROOT, p.slug + ".html"),
        detailPage(p, { title: p.name }, []), "utf8");
    }
  }

  // write category pages
  for (const page of Object.keys(CAT_TITLE)) {
    const prods = (byPage[page] || []).sort((a, b) => a.name.localeCompare(b.name));
    fs.writeFileSync(path.join(ROOT, page), categoryPage(page, prods), "utf8");
    console.log("CATEGORY " + page + " (" + prods.length + " products)");
  }
  console.log("Done.");
})();
