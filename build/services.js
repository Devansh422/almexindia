/* Fetches the Services sub-pages listed in images/services/** (.url files),
   downloads their images, generates a detail page per service, and rebuilds
   services.html grouped into On-Site and OEM Services.
   Run: node build/services.js */
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const SDIR = path.join(ROOT, "build", "sources", "services"); // .url source lists
const POUT = path.join(ROOT, "images", "pages", "services");   // image output root
const GA = "https://us-east-1.graphassets.com/AkwHPcVIiRai3rkLOcAljz/";

/* group folder name -> images/pages/services/<slug> */
const GROUP_SLUG = { "On-Site": "on-site", "OEM Services": "oem-services" };
/* per-service output folder (created on demand) */
function svcDir(group, slug) {
  const dir = path.join(POUT, GROUP_SLUG[group] || group, slug);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

/* ---------- read .url shortcuts ---------- */
function readServices() {
  const list = [];
  for (const group of fs.readdirSync(SDIR)) {
    const gdir = path.join(SDIR, group);
    if (!fs.statSync(gdir).isDirectory()) continue;
    for (const f of fs.readdirSync(gdir).filter((x) => x.endsWith(".url"))) {
      const m = fs.readFileSync(path.join(gdir, f), "utf8").match(/URL=(.*)/i);
      if (!m) continue;
      const slug = m[1].trim().replace(/\/$/, "").split("/").pop();
      list.push({ group, name: f.replace(/\.url$/i, ""), slug });
    }
  }
  return list;
}

/* ---------- markdown ---------- */
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function inline(s) {
  return esc(s)
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img class="md-img" src="$2" alt="$1" loading="lazy" />')
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>');
}
function mdToHtml(md) {
  if (Array.isArray(md)) md = md.join("\n\n");
  if (md == null) md = "";
  md = String(md);
  if (!md.trim()) return "";
  const lines = md.replace(/\r/g, "").split("\n");
  let html = "", i = 0;
  const isSep = (l) => /^\s*\|?[\s:|-]*-[\s:|-]*\|?\s*$/.test(l) && l.includes("-");
  const isRow = (l) => l.includes("|");
  while (i < lines.length) {
    let line = lines[i];
    if (!line.trim()) { i++; continue; }
    let h = line.match(/^(#{1,4})\s+(.*)/);
    if (h) { const n = Math.min(h[1].length + 1, 4); html += `<h${n}>${inline(h[2])}</h${n}>`; i++; continue; }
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
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      html += "<ul>";
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) { html += "<li>" + inline(lines[i].replace(/^\s*[-*]\s+/, "")) + "</li>"; i++; }
      html += "</ul>"; continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !isRow(lines[i]) && !/^\s*[-*]\s+/.test(lines[i]) && !/^#{1,4}\s/.test(lines[i])) { para.push(lines[i].trim()); i++; }
    if (para.length) html += "<p>" + para.map(inline).join("<br>") + "</p>";
  }
  return html;
}

/* ---------- image download ---------- */
function extOf(b) { if (b[0] === 0x89 && b[1] === 0x50) return "png"; if (b[0] === 0xff && b[1] === 0xd8) return "jpg"; if (b[0] === 0x52 && b[8] === 0x57) return "webp"; return "jpg"; }
async function dl(url, destNoExt) {
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  const file = destNoExt + "." + extOf(buf);
  fs.writeFileSync(file, buf);
  return path.relative(ROOT, file).replace(/\\/g, "/");
}
function ytId(u) { const m = String(u).match(/(?:youtu\.be\/|v=|embed\/)([A-Za-z0-9_-]{6,})/); return m ? m[1] : null; }

/* download any ![alt](url) images in markdown and rewrite to local paths */
async function localize(md, dir) {
  if (Array.isArray(md)) md = md.join("\n\n");
  if (!md) return md;
  md = String(md);
  const seen = {};
  let n = 0;
  const urls = [...md.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((m) => m[1]);
  for (const u of urls) {
    if (seen[u]) continue;
    try { seen[u] = await dl(u, path.join(dir, "inline-" + (++n))); }
    catch (e) { seen[u] = u; }
  }
  return md.replace(/(!\[[^\]]*\]\()([^)]+)(\))/g, (m, a, u, c) => a + (seen[u] || u) + c);
}

/* ---------- detail page ---------- */
function detail(s, d) {
  const main = d.images[0] ? `<img src="${d.images[0]}" alt="${esc(d.title)}" />` : `<span class="ph">${esc(d.title)}</span>`;
  const gallery = d.images.slice(1).map((g) => `<a class="gimg" href="${g}" target="_blank"><img src="${g}" alt="${esc(d.title)}" loading="lazy" /></a>`).join("");
  const videos = (d.videos || []).map((v) => ytId(v) ? `<div class="video"><iframe src="https://www.youtube.com/embed/${ytId(v)}" title="${esc(d.title)}" frameborder="0" allowfullscreen></iframe></div>` : "").join("");
  let lead = "";
  if (d.marketing) lead += `<p class="lead">${inline(d.marketing.trim())}</p>`;
  if (d.productInfo) lead += `<div class="prod-info">${mdToHtml(d.productInfo)}</div>`;
  let mid = "";
  if (d.description) mid += `<section class="section"><div class="container"><div class="prose md">${mdToHtml(d.description)}</div></div></section>`;
  if (d.features) mid += `<section class="section"><div class="container"><div class="banner"><h2>Features</h2></div><div class="md">${mdToHtml(d.features)}</div></div></section>`;
  if (d.specs) mid += `<section class="section"><div class="container"><div class="banner"><h2>Specifications</h2></div><div class="md table-wrap">${mdToHtml(d.specs)}</div></div></section>`;
  if (d.sideContent) mid += `<section class="section alt"><div class="container"><div class="prose md">${mdToHtml(d.sideContent)}</div></div></section>`;
  if (videos) mid += `<section class="section"><div class="container"><div class="banner"><h2>Video</h2></div>${videos}</div></section>`;
  const pdfs = (d.pdfDownloads || []).filter((x) => x.url).map((x) => `<li><a href="${x.url}" target="_blank">${esc(x.documentTitle || x.fileName)}</a></li>`).join("");
  if (pdfs) mid += `<section class="section"><div class="container"><div class="banner"><h2>Resources</h2></div><ul class="pdf-list">${pdfs}</ul></div></section>`;

  const heroBlock = (d.images[0] || lead)
    ? `<section class="section"><div class="container"><div class="prod-hero">
         <div class="prod-media">${main}${gallery ? `<div class="prod-gallery">${gallery}</div>` : ""}</div>
         <div class="prod-lead">${lead}<a class="btn" href="contact.html">Request this Service</a></div>
       </div></div></section>`
    : "";
  const banner = d.banner ? `<div class="container"><img class="page-banner" src="${d.banner}" alt="${esc(d.title)}" /></div>` : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(d.title)} — Almex Group India</title>
  <meta name="description" content="${esc(String(d.marketing || d.description || d.title).replace(/[#*\n]/g, " ").slice(0, 155)).trim()}" />
  <link rel="stylesheet" href="css/style.css" />
</head>
<body data-root="" data-active="services">
  <a class="skip-link" href="#main">Skip to main content</a>
  <div id="site-header"></div>
  <main id="main">
    <section class="page-title"><div class="container">
      <div class="crumbs"><a href="services.html">Services</a> &nbsp;/&nbsp; ${esc(s.group)} &nbsp;/&nbsp; ${esc(d.title)}</div>
      <h1>${esc(d.title)}</h1>
    </div></section>
    ${banner}
    ${heroBlock}
    ${mid}
    <section class="section"><div class="container"><a class="back-link" href="services.html">&laquo; Back to Services</a></div></section>
  </main>
  <div id="site-footer"></div>
  <script src="js/components.js"></script>
  <script src="js/main.js"></script>
</body>
</html>
`;
}

/* ---------- services landing ---------- */
function servicesPage(groups) {
  const order = ["On-Site", "OEM Services"];
  const intro = `<p>Almex backs its equipment with a global services organization — keeping your conveyors running through expert on-site field work and dedicated OEM support.</p>`;
  const sections = order.filter((g) => groups[g]).map((g) => {
    const cards = groups[g].map((p) => {
      const thumb = p.thumb ? `<img src="${p.thumb}" alt="${esc(p.name)}" loading="lazy" />` : `<span class="ph">${esc(p.name)}</span>`;
      return `<a class="prod-card" href="${p.slug}.html"><span class="prod-thumb">${thumb}</span><span class="prod-name">${esc(p.name)}</span></a>`;
    }).join("\n");
    const label = g === "On-Site" ? "On-Site Services" : "OEM Services";
    return `<section class="section"><div class="container"><div class="banner"><h2>${label}</h2></div><div class="prod-card-grid">${cards}</div></div></section>`;
  }).join("\n");
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Services — Almex Group India</title>
  <meta name="description" content="Almex on-site and OEM services for conveyor belt operations." />
  <link rel="stylesheet" href="css/style.css" />
</head>
<body data-root="" data-active="services">
  <a class="skip-link" href="#main">Skip to main content</a>
  <div id="site-header"></div>
  <main id="main">
    <section class="page-title"><div class="container"><h1>Services</h1></div></section>
    <div class="intro">${intro}</div>
    ${sections}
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
  const services = readServices();
  console.log("Found " + services.length + " services.");
  const groups = {};
  for (const s of services) {
    try {
      const res = await fetch(`https://www.almex.com/page-data/india/en/${s.slug}/page-data.json`, { headers: { "User-Agent": "Mozilla/5.0" } });
      if (!res.ok) throw new Error("page-data HTTP " + res.status);
      const page = (await res.json()).result.data.cms.page;
      const cs = page.contentSource && page.contentSource.sourceType ? page.contentSource : null;
      const sv = page.services || null;
      const d = { title: s.name, images: [] };
      const dir = svcDir(s.group, s.slug);

      if (cs) {
        d.title = cs.title || s.name;
        d.marketing = cs.marketing; d.productInfo = cs.productInfo;
        d.features = cs.features; d.specs = cs.specs; d.pdfDownloads = cs.pdfDownloads;
        d.videos = (cs.youTubeVideos || []).map((v) => v.youTubeId).filter(Boolean);
        const urls = (cs.images || []).map((x) => x.url).filter(Boolean).slice(0, 6);
        for (let k = 0; k < urls.length; k++) try { d.images.push(await dl(urls[k], path.join(dir, k === 0 ? "banner" : "inline-" + k))); } catch (e) {}
      } else if (sv) {
        d.title = sv.title || s.name;
        d.description = await localize(sv.description, dir);
        d.sideContent = await localize(sv.sideContent, dir);
        if (sv.bannerImage && sv.bannerImage.handle) try { d.banner = await dl(GA + sv.bannerImage.handle, path.join(dir, "banner")); } catch (e) {}
      } else throw new Error("no content");

      fs.writeFileSync(path.join(ROOT, s.slug + ".html"), detail(s, d), "utf8");
      (groups[s.group] = groups[s.group] || []).push({ name: s.name, slug: s.slug, thumb: d.images[0] || d.banner || null });
      console.log("OK  " + s.slug + "  [" + (cs ? "product" : "services") + "]  (" + d.images.length + " imgs" + (d.banner ? "+banner" : "") + ")");
    } catch (e) {
      console.log("ERR " + s.slug + ": " + e.message);
      (groups[s.group] = groups[s.group] || []).push({ name: s.name, slug: s.slug, thumb: null });
      fs.writeFileSync(path.join(ROOT, s.slug + ".html"), detail(s, { title: s.name, images: [] }), "utf8");
    }
  }
  // sort within group alphabetically
  for (const g in groups) groups[g].sort((a, b) => a.name.localeCompare(b.name));
  fs.writeFileSync(path.join(ROOT, "services.html"), servicesPage(groups), "utf8");
  console.log("SERVICES landing written (" + Object.keys(groups).map((g) => g + ":" + groups[g].length).join(", ") + ")");
  console.log("Done.");
})();
