/* Fetches non-product "tab" pages (About, History, Careers, Events, News,
   On-Site, Institute, Splice School) and renders them with real content.
   Run: node build/sections.js */
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const GA = "https://us-east-1.graphassets.com/AkwHPcVIiRai3rkLOcAljz/";

/* localFile -> { slug, active, kind, img } ; img = banner output base (no ext) */
const PAGES = [
  { file: "on-site.html", slug: "on-site", active: "services", kind: "landing", img: "images/pages/services/on-site" },
  { file: "about.html", slug: "about", active: "about us", kind: "about", img: "images/pages/about/about" },
  { file: "history.html", slug: "history", active: "about us", kind: "text", img: "images/pages/about/history" },
  { file: "careers.html", slug: "careers", active: "about us", kind: "careers", img: "images/pages/about/careers" },
  { file: "events.html", slug: "events", active: "about us", kind: "events", img: "images/pages/about/events" },
  { file: "news.html", slug: "news", active: "about us", kind: "news", img: "images/pages/about/news" },
  { file: "brand-institute.html", slug: "almex-institute", active: "", kind: "text", img: "images/pages/about/institute" },
  { file: "splice-school.html", slug: "Almexspliceschool", active: "training", kind: "text", img: "images/pages/training/splice-school" },
];

/* ---------- markdown ---------- */
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function inline(s) {
  return esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>');
}
function mdToHtml(md, maxBlocks) {
  if (!md || !md.trim()) return "";
  const lines = md.replace(/\r/g, "").split("\n");
  let html = "", i = 0, blocks = 0;
  const isSep = (l) => /^\s*\|?[\s:|-]*-[\s:|-]*\|?\s*$/.test(l) && l.includes("-");
  const isRow = (l) => l.includes("|");
  while (i < lines.length) {
    if (maxBlocks && blocks >= maxBlocks) break;
    let line = lines[i];
    if (!line.trim()) { i++; continue; }
    let h = line.match(/^(#{1,4})\s+(.*)/);
    if (h) { const n = h[1].length + 1; html += `<h${n}>${inline(h[2])}</h${n}>`; i++; blocks++; continue; }
    if (isRow(line) && i + 1 < lines.length && isSep(lines[i + 1])) {
      const head = line.split("|").map((c) => c.trim()).filter((c, idx, a) => !(c === "" && (idx === 0 || idx === a.length - 1)));
      i += 2; const rows = [];
      while (i < lines.length && isRow(lines[i]) && lines[i].trim()) {
        const cells = lines[i].split("|").map((c) => c.trim());
        if (cells[0] === "") cells.shift(); if (cells[cells.length - 1] === "") cells.pop();
        rows.push(cells); i++;
      }
      html += "<table><thead><tr>" + head.map((x) => "<th>" + inline(x) + "</th>").join("") + "</tr></thead><tbody>" +
        rows.map((r) => "<tr>" + r.map((c) => "<td>" + inline(c) + "</td>").join("") + "</tr>").join("") + "</tbody></table>";
      blocks++; continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      html += "<ul>";
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) { html += "<li>" + inline(lines[i].replace(/^\s*[-*]\s+/, "")) + "</li>"; i++; }
      html += "</ul>"; blocks++; continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !isRow(lines[i]) && !/^\s*[-*]\s+/.test(lines[i]) && !/^#{1,4}\s/.test(lines[i])) { para.push(lines[i].trim()); i++; }
    if (para.length) { html += "<p>" + para.map(inline).join("<br>") + "</p>"; blocks++; }
  }
  return html;
}

/* ---------- helpers ---------- */
function extOf(buf) {
  if (buf[0] === 0x89 && buf[1] === 0x50) return "png";
  if (buf[0] === 0xff && buf[1] === 0xd8) return "jpg";
  if (buf[0] === 0x52 && buf[8] === 0x57) return "webp";
  return "jpg";
}
async function dl(url, destNoExt) {
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  const file = destNoExt + "." + extOf(buf);
  fs.writeFileSync(file, buf);
  return path.relative(ROOT, file).replace(/\\/g, "/");
}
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
function findCS(o, d) { if (d > 7 || !o || typeof o !== "object") return null; if (o.sourceType) return o; for (const k in o) { const r = findCS(o[k], d + 1); if (r) return r; } return null; }
const CONT = { NORTH_AMERICA: "North America", EUROPE: "Europe", ASIA_PACIFIC: "Asia Pacific", SOUTH_AFRICA: "South Africa", AUSTRALIA: "Australia", CHINA: "China", INDIA: "India", BRAZIL: "Brazil", CHILE: "Chile", PERU: "Peru", MEXICO: "Mexico", INDONESIA: "Indonesia" };
function fmtDate(s) { if (!s) return ""; const d = new Date(s); return isNaN(d) ? s : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); }

/* ---------- extra-content renderers ---------- */
function renderExtras(kind, cs) {
  let out = "";
  if (kind === "landing" && Array.isArray(cs.singlePages)) {
    const cards = cs.singlePages.map((s) =>
      `<div class="card"><h3>${esc(s.title)}</h3>${s.contentSource && s.contentSource.marketing ? `<p>${inline(String(s.contentSource.marketing).slice(0, 140))}</p>` : ""}</div>`).join("");
    out += `<section class="section"><div class="container"><div class="banner"><h2>Services</h2></div><div class="card-grid">${cards}</div></div></section>`;
  }
  if (kind === "about") {
    const links = (cs.aboutUsLinks || []).map((l) => `<a class="prod-card" href="${l.slug === "careers" ? "careers.html" : l.slug + ".html"}"><span class="prod-name">${esc(l.title)}</span></a>`);
    const res = (cs.helpfulResources || []).map((l) => `<a class="prod-card" href="contact.html"><span class="prod-name">${esc(l.title)}</span></a>`);
    const all = links.concat(res).join("");
    if (all) out += `<section class="section"><div class="container"><div class="banner"><h2>Helpful Resources</h2></div><div class="prod-card-grid">${all}</div></div></section>`;
  }
  if (kind === "careers" && Array.isArray(cs.careerPostings)) {
    const rows = cs.careerPostings.map((p) => {
      const loc = (p.companyAndLocation || "").replace(/\*\*/g, "").split("\n").map((x) => x.trim()).filter(Boolean)[0] || "";
      return `<tr><td><strong>${esc(p.position)}</strong></td><td>${esc((p.postingStatus || "").replace(/_/g, " "))}</td><td>${esc(loc)}</td><td><a href="contact.html">Apply</a></td></tr>`;
    }).join("");
    out += `<section class="section"><div class="container"><div class="banner"><h2>Current Openings</h2></div><div class="md table-wrap"><table><thead><tr><th>Position</th><th>Type</th><th>Location</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>${cs.instructions ? `<div class="prose">${mdToHtml(cs.instructions, 3)}</div>` : ""}</div></section>`;
  }
  if (kind === "events" && Array.isArray(cs.events)) {
    const cards = cs.events.map((e) => `<div class="card">
      <h3>${esc(e.title)}</h3>
      <p><strong>${fmtDate(e.startDate)}${e.endDate && e.endDate !== e.startDate ? " – " + fmtDate(e.endDate) : ""}</strong>${e.location ? "<br>" + esc(e.location) : ""}${e.continent ? "<br>" + esc(CONT[e.continent] || e.continent) : ""}</p>
      ${e.website ? `<a class="more" href="${esc(e.website)}" target="_blank">Event website</a>` : ""}
    </div>`).join("");
    out += `<section class="section"><div class="container"><div class="banner"><h2>Upcoming Events</h2></div><div class="card-grid">${cards}</div></div></section>`;
  }
  if (kind === "news" && Array.isArray(cs.articles)) {
    const cards = cs.articles.map((a) => {
      const pdf = (a.pdfDownloads || []).filter((d) => d.url)[0];
      return `<div class="card">
        <p style="color:var(--muted);font-size:13px;margin:0 0 6px;">${fmtDate(a.date)}</p>
        <h3>${esc(a.title)}</h3>
        ${a.excerpt ? `<p>${inline(String(a.excerpt).slice(0, 180))}${String(a.excerpt).length > 180 ? "…" : ""}</p>` : ""}
        ${pdf ? `<a class="more" href="${pdf.local || pdf.url}" target="_blank">Read more</a>` : ""}
      </div>`;
    }).join("");
    out += `<section class="section"><div class="container"><div class="banner"><h2>Press Releases</h2></div><div class="card-grid">${cards}</div></div></section>`;
  }
  // shared: PDF downloads
  if (Array.isArray(cs.pdfDownloads) && cs.pdfDownloads.some((d) => d.url)) {
    const pdfs = cs.pdfDownloads.filter((d) => d.url).map((d) => `<li><a href="${d.local || d.url}" target="_blank">${esc(d.documentTitle || d.fileName)}</a></li>`).join("");
    out += `<section class="section"><div class="container"><div class="banner"><h2>Resources</h2></div><ul class="pdf-list">${pdfs}</ul></div></section>`;
  }
  return out;
}

/* ---------- page template ---------- */
function render(p, cs, banner) {
  const title = cs.title || p.slug;
  const intro = mdToHtml(cs.description, 4);
  const bannerHtml = banner ? `<div class="container"><img class="page-banner" src="${banner}" alt="${esc(title)}" /></div>` : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)} — Almex Group India</title>
  <meta name="description" content="${esc(String(cs.description || title).replace(/[#*\n]/g, " ").slice(0, 155)).trim()}" />
  <link rel="stylesheet" href="css/style.css" />
</head>
<body data-root="" data-active="${p.active}">
  <a class="skip-link" href="#main">Skip to main content</a>
  <div id="site-header"></div>
  <main id="main">
    <section class="page-title"><div class="container"><h1>${esc(title)}</h1></div></section>
    ${bannerHtml}
    ${intro ? `<section class="section"><div class="container"><div class="prose">${intro}</div></div></section>` : ""}
    ${renderExtras(p.kind, cs)}
  </main>
  <div id="site-footer"></div>
  <script src="js/components.js"></script>
  <script src="js/main.js"></script>
</body>
</html>
`;
}

/* ---------- main ---------- */
(async function () {
  for (const p of PAGES) {
    try {
      const res = await fetch(`https://www.almex.com/page-data/india/en/${p.slug}/page-data.json`, { headers: { "User-Agent": "Mozilla/5.0" } });
      if (!res.ok) throw new Error("page-data HTTP " + res.status);
      const json = await res.json();
      const cs = findCS(json.result.data, 0);
      if (!cs) throw new Error("no contentSource");
      let banner = null;
      if (cs.bannerImage && cs.bannerImage.handle) {
        const dest = path.join(ROOT, p.img);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        try { banner = await dl(GA + cs.bannerImage.handle, dest); }
        catch (e) { console.log("  banner fail " + p.slug + ": " + e.message); }
      }
      // download Resources / press-release PDFs into the page's pdf folder
      const pdfDir = p.file === "news.html" ? "pdf/pages/about/news"
        : p.file === "splice-school.html" ? "pdf/pages/training/splice-school"
        : "pdf/pages/about/" + p.slug.toLowerCase();
      const pdfUsed = new Set();
      if (Array.isArray(cs.articles))
        for (const a of cs.articles)
          for (const d of (a.pdfDownloads || []))
            if (d.url) try { d.local = await downloadPdf(d.url, pdfDir, d.fileName || d.documentTitle || a.title, pdfUsed); } catch (e) { console.log("  pdf fail " + p.slug + ": " + e.message); }
      if (Array.isArray(cs.pdfDownloads))
        for (const d of cs.pdfDownloads)
          if (d.url) try { d.local = await downloadPdf(d.url, pdfDir, d.fileName || d.documentTitle, pdfUsed); } catch (e) { console.log("  pdf fail " + p.slug + ": " + e.message); }
      fs.writeFileSync(path.join(ROOT, p.file), render(p, cs, banner), "utf8");
      console.log("OK  " + p.file + "  <- " + p.slug + (banner ? "  (+banner)" : ""));
    } catch (e) {
      console.log("ERR " + p.file + " (" + p.slug + "): " + e.message);
    }
  }
  console.log("Done.");
})();
