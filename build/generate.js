/* Generates all inner pages from a shared template.
   Run: node build/generate.js  (writes .html into project root) */
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");

function page(opts) {
  const { file, title, desc, hero, body, active = "" } = opts;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} — Almex Group India</title>
  <meta name="description" content="${desc}" />
  <link rel="stylesheet" href="css/style.css" />
</head>
<body data-root="" data-active="${active}">
  <a class="skip-link" href="#main">Skip to main content</a>
  <div id="site-header"></div>
  <main id="main">
    <section class="page-title"><div class="container"><h1>${hero}</h1></div></section>
    ${body}
  </main>
  <div id="site-footer"></div>
  <script src="js/components.js"></script>
  <script src="js/main.js"></script>
</body>
</html>
`;
}

// Intro paragraph block (centered, navy text)
const intro = (html) => `<div class="intro">${html}</div>`;

// Navy banner + product grid (label + image placeholder)
const productSection = (heading, items, cols) => {
  const cls = cols === 2 ? "product-grid cols-2" : "product-grid";
  const cells = items
    .map(
      (it) => `<div class="product"><p class="product-title">${it}</p><span class="ph">${it}</span></div>`
    )
    .join("\n");
  return `<section class="section"><div class="container">
    <div class="banner"><h2>${heading}</h2></div>
    <div class="${cls}">${cells}</div></div></section>`;
};

// Helper builders -----------------------------------------------------------
const prose = (html) =>
  `<section class="section"><div class="container"><div class="prose">${html}</div></div></section>`;

const cards = (head, items) => {
  const c = items
    .map(
      (it) => `<a class="card" href="${it.href}">
      <span class="ph">${it.h}</span>
      <h3>${it.h}</h3><p>${it.p}</p><span class="more">more</span></a>`
    )
    .join("\n");
  return `<section class="section pad"><div class="container">
    <div class="section-head"><h2>${head}</h2></div>
    <div class="card-grid">${c}</div></div></section>`;
};

const ctaBand = `
  <section class="cta-band"><div class="container">
    <h2>Talk to Almex India</h2>
    <p>Our specialists will help you specify the right equipment, materials and services for your operation.</p>
    <a class="btn btn-outline" href="contact.html">Get in Touch</a>
  </div></section>`;

// Page definitions -----------------------------------------------------------
const pages = [];
const P = (o) => pages.push(o);

// ---- PRODUCTS overview
P({
  file: "products.html", title: "Products", desc: "Almex conveyor belt vulcanizing presses, splice materials, control systems and belt management products.",
  crumb: "Products", hero: "Products",
  body:
    prose(`<p>Almex engineers a complete portfolio of conveyor belt splicing equipment and materials — from heavyweight vulcanizing presses to smart control systems and belt monitoring technology. Every product is built to perform in the most demanding mining, port and industrial environments.</p>`) +
    cards("Explore the range", [
      { href: "heavyweight-presses.html", h: "Heavyweight Presses", p: "Frame, sectional and repair presses for the harshest environments." },
      { href: "lightweight-presses.html", h: "Lightweight Presses", p: "Rugged, portable units for PU and PVC belt splicing." },
      { href: "pumps.html", h: "Fluid & Pressure Pumps", p: "Reliable hydraulic and pressure systems for vulcanizing." },
      { href: "belt-management.html", h: "Belt Management", p: "Rip detection and belt & material monitoring." },
      { href: "control-systems.html", h: "Control Systems", p: "Control boxes with ground-fault options, tablets and apps." },
      { href: "splice-materials.html", h: "Vulcanizing Splice Materials", p: "Custom splice kits and pulley lagging kits." },
    ]) + ctaBand,
});

// ---- HEAVYWEIGHT
P({
  file: "heavyweight-presses.html", title: "Heavyweight Presses", active: "products",
  desc: "Almex heavyweight vulcanizing presses — frame style, sectional and repair presses, custom built to specification.",
  hero: "Heavyweight Presses",
  body:
    intro(`<p>Almex Presses are renowned for their legendary durability and dependability for over 50 years.</p>
      <p>Vulcanizers are available in 2-piece Frame styles or Sectional styles with size, psi, in bias or rectangular configurations. All presses are custom made to your specifications.</p>
      <p>Repair presses are also available for spot and edge repairs in the field or shop.</p>`) +
    productSection("Frame Style Presses", [
      "RAB Frame Vulcanizing Press", "AB Frame Vulcanizing Press", "PRO Series 100",
      "PRO Series 60", "SOLO Xpress", "PRO Wraps"
    ]) +
    productSection("Sectional Presses", [
      "SVP - E Style Bars", "SVP - UBR Bar Style and HTR Connectors"
    ], 2) +
    productSection("Repair Presses", [
      "Spot Press", "Edge Press", "Superspotter (SSP4)"
    ]) +
    productSection("Spare Parts", [
      "Spare Pressure Bag", "Spare Element", "Spare Platen Set"
    ]),
});

// ---- LIGHTWEIGHT
P({
  file: "lightweight-presses.html", title: "Lightweight Presses", desc: "Almex lightweight vulcanizing presses for PU and PVC belt splicing.",
  crumb: "Products / Lightweight Presses", hero: "Lightweight Presses",
  body:
    prose(`<p>Rugged and reliable, Almex lightweight presses are ideal for shop installations and in-the-field PU and PVC belt splicing applications.</p>
    <h2>Key benefits</h2>
    <ul>
      <li>Portable, easy to transport and set up on site</li>
      <li>Precise, repeatable temperature and pressure control</li>
      <li>Modular widths to suit lightweight belting</li>
      <li>Low maintenance, long service life</li>
    </ul>`) +
    ctaBand,
});

// ---- PUMPS
P({
  file: "pumps.html", title: "Fluid & Pressure Pumps", desc: "Hydraulic and pressure pump systems for Almex vulcanizing presses.",
  crumb: "Products / Fluid & Pressure Pumps", hero: "Fluid & Pressure Pumps",
  body:
    prose(`<p>Almex fluid and pressure pumps deliver the consistent, controlled clamping force vulcanizing requires. Designed to pair seamlessly with our press range, they offer dependable performance in demanding field conditions.</p>
    <ul><li>Electric and manual options</li><li>Accurate pressure regulation</li><li>Compatible across the Almex press portfolio</li></ul>`) +
    ctaBand,
});

// ---- BELT MANAGEMENT
P({
  file: "belt-management.html", title: "Belt Management", desc: "Conveyor belt rip detection and belt & material monitoring from Almex.",
  crumb: "Products / Belt Management", hero: "Belt Management",
  body:
    prose(`<p>Almex belt management technology brings intelligence to your conveyor system — providing conveyor belt rip detection plus belt and material monitoring to protect assets and prevent costly failures.</p>
    <h2>Capabilities</h2>
    <ul>
      <li>Real-time rip and tear detection</li>
      <li>Belt condition and wear monitoring</li>
      <li>Material flow monitoring</li>
      <li>Actionable data to reduce unplanned downtime</li>
    </ul>`) +
    ctaBand,
});

// ---- CONTROL SYSTEMS
P({
  file: "control-systems.html", title: "Control Systems", desc: "Almex vulcanizer control boxes, tablets and applications with ground-fault options.",
  crumb: "Products / Control Systems", hero: "Vulcanizer Control Systems",
  body:
    prose(`<p>Almex offers a complete line of vulcanizer control systems — including control boxes with ground-fault options, tablets and purpose-built applications — to make every splice safe, accurate and repeatable.</p>
    <ul>
      <li>Control boxes with ground-fault protection</li>
      <li>Tablet-based control and monitoring</li>
      <li>Applications that guide and document the splice cycle</li>
    </ul>`) +
    ctaBand,
});

// ---- SPLICE MATERIALS
P({
  file: "splice-materials.html", title: "Vulcanizing Splice Materials", desc: "Custom splice kits and pulley lagging kits from Almex Systems.",
  crumb: "Products / Vulcanizing Splice Materials", hero: "Vulcanizing Splice Materials",
  body:
    prose(`<p>Almex Systems provides custom splice kits and pulley lagging kits engineered to your belt specification. For tailored materials and pricing, contact <a href="mailto:salesps@almex.com">salesps@almex.com</a>.</p>
    <h2>What we supply</h2>
    <ul>
      <li>Custom hot and cold splice kits</li>
      <li>Pulley lagging kits</li>
      <li>Repair materials and consumables</li>
    </ul>`) +
    ctaBand,
});

// ---- SERVICES
P({
  file: "services.html", title: "Services", desc: "Almex on-site and OEM services for conveyor belt operations.",
  crumb: "Services", hero: "Services",
  body:
    prose(`<p>Almex backs its equipment with a global services organization — keeping your conveyors running through expert field work and dedicated OEM support.</p>`) +
    cards("Our services", [
      { href: "on-site.html", h: "On-Site Services", p: "Splicing, pulley lagging, belt rigging, scanning, QA and auditing." },
      { href: "oem-services.html", h: "OEM Services", p: "Genuine support, calibration and servicing for Almex equipment." },
    ]) + ctaBand,
});

// ---- ON-SITE
P({
  file: "on-site.html", title: "On-Site Services", desc: "Almex Global Services — splicing, pulley lagging, belt rigging, scanning and auditing.",
  crumb: "Services / On-Site Services", hero: "Almex Global Services",
  body:
    prose(`<p>Almex Global Services delivers site-related expertise wherever you operate, including splicing, pulley lagging, belt rigging and installation, belt scanning, quality assurance and auditing.</p>
    <h2>Field services</h2>
    <ul>
      <li>Conveyor belt splicing by certified crews</li>
      <li>Pulley lagging</li>
      <li>Belt rigging and installation</li>
      <li>Belt scanning and condition assessment</li>
      <li>Quality assurance and auditing</li>
    </ul>`) +
    ctaBand,
});

// ---- OEM SERVICES
P({
  file: "oem-services.html", title: "OEM Services", desc: "Genuine Almex OEM service, calibration and support.",
  crumb: "Services / OEM Services", hero: "OEM Services",
  body:
    prose(`<p>As the original equipment manufacturer, Almex provides authentic service, calibration and technical support to keep your presses and control systems performing to specification throughout their service life.</p>`) +
    ctaBand,
});

// ---- TRAINING
P({
  file: "training.html", title: "Training", desc: "Almex Splice School and site operator training programs.",
  crumb: "Training", hero: "Training",
  body:
    prose(`<p>Skilled people make great splices. Almex training programs build operator competence and confidence, from foundational splice technique to advanced equipment operation.</p>`) +
    cards("Training programs", [
      { href: "splice-school.html", h: "Almex Splice School", p: "Hands-on instruction in vulcanizing and splice best practice." },
      { href: "operator-training.html", h: "Site Operator Training", p: "On-site training tailored to your equipment and team." },
      { href: "resources.html", h: "Resources", p: "Guides, documentation and technical reference material." },
    ]) + ctaBand,
});

P({ file: "splice-school.html", title: "Almex Splice School", desc: "Hands-on conveyor belt splice training from Almex.", crumb: "Training / Almex Splice School", hero: "Almex Splice School",
  body: prose(`<p>The Almex Splice School provides hands-on instruction in vulcanizing and conveyor belt splice best practice — equipping technicians to produce consistent, high-quality splices safely and efficiently.</p>`) + ctaBand });

P({ file: "operator-training.html", title: "Site Operator Training", desc: "On-site Almex equipment operator training.", crumb: "Training / Site Operator Training", hero: "Site Operator Training",
  body: prose(`<p>Site operator training is delivered at your facility and tailored to your specific Almex equipment, ensuring your team operates presses and control systems safely and to specification.</p>`) + ctaBand });

P({ file: "resources.html", title: "Resources", desc: "Almex technical resources, guides and documentation.", crumb: "Training / Resources", hero: "Resources",
  body: prose(`<p>Access Almex technical guides, documentation and reference material to support installation, operation and maintenance. For specific documentation requests, please <a href="contact.html">contact our team</a>.</p>`) + ctaBand });

// ---- SPARES & REPAIRS
P({
  file: "spares.html", title: "Spares & Repairs", desc: "Almex spare parts, refurbishment and repair services.",
  crumb: "Spares & Repairs", hero: "Spares & Repairs",
  body:
    prose(`<p>Keep your Almex equipment running with genuine spare parts and expert refurbishment and repair services.</p>`) +
    cards("Spares & repairs", [
      { href: "repair.html", h: "Refurbish & Repair", p: "Restore presses and equipment to peak condition." },
      { href: "parts.html", h: "Spare Parts", p: "Genuine Almex spare parts and consumables." },
    ]) + ctaBand,
});

P({ file: "repair.html", title: "Refurbish & Repair", desc: "Almex equipment refurbishment and repair.", crumb: "Spares & Repairs / Refurbish & Repair", hero: "Refurbish & Repair",
  body: prose(`<p>Almex refurbishment and repair services restore presses and equipment to peak operating condition — extending service life and protecting your investment.</p>`) + ctaBand });

P({ file: "parts.html", title: "Spare Parts", desc: "Genuine Almex spare parts and consumables.", crumb: "Spares & Repairs / Spare Parts", hero: "Spare Parts",
  body: prose(`<p>Order genuine Almex spare parts and consumables to ensure reliable performance and compatibility with your equipment. <a href="contact.html">Contact us</a> for parts enquiries.</p>`) + ctaBand });

// ---- BRANDS overview + each brand
P({
  file: "brands.html", title: "Brands", desc: "The Almex Group family of specialist brands.",
  crumb: "Brands", hero: "Our Brands",
  body:
    prose(`<p>The Almex Group brings together eight specialist brands, each delivering focused expertise across the conveyor belt splicing ecosystem.</p>`) +
    cards("The Almex Group family", [
      { href: "brand-almex.html", h: "ALMEX", p: "The flagship vulcanizing press and equipment brand." },
      { href: "brand-bat.html", h: "BAT", p: "Belt analysis and monitoring technology." },
      { href: "brand-emsys.html", h: "EMSYS", p: "Energy and control system solutions." },
      { href: "brand-fusion.html", h: "Fusion", p: "Advanced splicing and joining technology." },
      { href: "brand-votech.html", h: "votech", p: "Specialist engineering and components." },
      { href: "brand-lightweight.html", h: "Almex Lightweight", p: "Portable presses for lightweight belting." },
      { href: "brand-institute.html", h: "Almex Institute", p: "Training and competence development." },
      { href: "brand-global-services.html", h: "Almex Global Services", p: "Worldwide field service organization." },
    ]),
});

const brandPages = [
  ["brand-almex.html", "ALMEX", "The flagship Almex brand engineers the vulcanizing presses, materials and systems at the core of the group's offering."],
  ["brand-bat.html", "BAT", "BAT delivers belt analysis and monitoring technology that helps operators understand and protect their conveyor assets."],
  ["brand-emsys.html", "EMSYS", "EMSYS provides energy and control system solutions engineered for the vulcanizing and conveyor environment."],
  ["brand-fusion.html", "Fusion", "Fusion focuses on advanced splicing and joining technology for demanding applications."],
  ["brand-votech.html", "votech", "votech supplies specialist engineering and components that complement the Almex equipment portfolio."],
  ["brand-lightweight.html", "Almex Lightweight", "Almex Lightweight builds portable, rugged presses for PU and PVC lightweight belting applications."],
  ["brand-institute.html", "Almex Institute", "The Almex Institute develops people through structured training and competence programs."],
  ["brand-global-services.html", "Almex Global Services", "Almex Global Services is the group's worldwide field service organization, delivering splicing, lagging, installation and auditing."],
];
brandPages.forEach(([file, name, intro]) =>
  P({ file, title: name, desc: `${name} — part of the Almex Group.`, crumb: `Brands / ${name}`, hero: name,
    body: prose(`<p>${intro}</p>`) + ctaBand })
);

// ---- ABOUT
P({
  file: "about.html", title: "About Almex", desc: "About the Almex Group — global leader in conveyor belt vulcanizing.",
  crumb: "About Us / About Almex", hero: "About Almex",
  body:
    prose(`<p>Almex Group is a global leader in conveyor belt vulcanizing technology. For over five decades we have designed and manufactured the presses, materials, control systems and services that keep heavy industry moving.</p>
    <h2>Our mission</h2>
    <p>To deliver the safest, most reliable and most productive belt splicing solutions in the world — supported by an unmatched global service network.</p>
    <h2>What sets us apart</h2>
    <ul>
      <li>Vertically integrated: equipment, materials, controls and services under one group</li>
      <li>Decades of engineering leadership and field experience</li>
      <li>A worldwide service and training organization</li>
      <li>Relentless focus on safety, quality and uptime</li>
    </ul>`) +
    ctaBand,
});

P({ file: "history.html", title: "History", desc: "The history of the Almex Group.", crumb: "About Us / History", hero: "Our History",
  body: prose(`<p>From its founding to its position today as a global leader in conveyor belt vulcanizing, Almex has built a legacy of engineering innovation and customer partnership spanning more than fifty years.</p>`) + ctaBand });

P({ file: "careers.html", title: "Careers", desc: "Careers at the Almex Group.", crumb: "About Us / Careers", hero: "Careers",
  body: prose(`<p>Join a global team of engineers, technicians and specialists building the future of conveyor belt technology. We're always looking for talented people who share our commitment to quality and safety.</p>
  <p>For current opportunities, please <a href="contact.html">contact us</a>.</p>`) + ctaBand });

P({ file: "events.html", title: "Events", desc: "Almex Group events and industry presence.", crumb: "About Us / Events", hero: "Events",
  body: prose(`<p>Meet the Almex team at industry trade shows, conferences and demonstrations around the world. Check back for our upcoming event schedule, or <a href="contact.html">get in touch</a> to arrange a meeting.</p>`) + ctaBand });

P({ file: "news.html", title: "News", desc: "Latest news from the Almex Group.", crumb: "About Us / News", hero: "News",
  body: prose(`<p>Stay up to date with the latest product launches, projects and announcements from across the Almex Group. For media enquiries, please <a href="contact.html">contact us</a>.</p>`) + ctaBand });

// ---- LEGAL
P({ file: "privacy.html", title: "Privacy", desc: "Almex Group privacy policy.", crumb: "Privacy", hero: "Privacy Policy",
  body: prose(`<p>Almex Group is committed to protecting your privacy. This page describes how we collect, use and safeguard the personal information you provide through this website. We use information only for the purposes for which it was provided and do not sell personal data to third parties.</p>
  <p>For privacy enquiries, please <a href="contact.html">contact us</a>.</p>`) });

P({ file: "aoda.html", title: "AODA", desc: "Accessibility for Ontarians with Disabilities Act commitment.", crumb: "AODA", hero: "Accessibility (AODA)",
  body: prose(`<p>Almex is committed to providing an accessible experience for all users, in line with the Accessibility for Ontarians with Disabilities Act (AODA). We continually work to improve the accessibility of our website and services.</p>`) });

P({ file: "social-responsibility.html", title: "Social Responsibility", desc: "Almex Group social responsibility commitment.", crumb: "Social Responsibility", hero: "Social Responsibility",
  body: prose(`<p>Almex is committed to operating responsibly — supporting our people, communities and the environment while delivering sustainable value to our customers and partners.</p>`) });

// Infer top-nav "active" from filename groups -------------------------------
const GROUPS = {
  products: ["products", "heavyweight-presses", "lightweight-presses", "pumps", "belt-management", "control-systems", "splice-materials"],
  services: ["services", "on-site", "oem-services"],
  training: ["training", "splice-school", "operator-training"],
  resources: ["resources"],
  "spares & repairs": ["spares", "repair", "parts"],
  "about us": ["about", "history", "careers", "contact", "events", "news"],
};
function inferActive(file) {
  const key = file.replace(".html", "");
  for (const [label, keys] of Object.entries(GROUPS)) if (keys.includes(key)) return label;
  return "";
}

// Write all -------------------------------------------------------------------
let count = 0;
for (const p of pages) {
  if (!p.active) p.active = inferActive(p.file);
  fs.writeFileSync(path.join(ROOT, p.file), page(p), "utf8");
  count++;
}
console.log("Generated " + count + " pages.");
