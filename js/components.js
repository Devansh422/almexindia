/* ===========================================================
   Shared header + footer (matches live Almex layout)
   =========================================================== */
(function () {
  var ROOT = document.body.getAttribute("data-root") || "";
  function url(p) { return ROOT + p; }
  /* page link: "x.html" -> "<root>x/", "index.html" -> site root */
  function purl(p) {
    if (p === "index.html") return ROOT || "./";
    return ROOT + p.replace(/\.html$/, "/");
  }

  /* ALMEX logo image */
  var LOGO = '<img src="' + url("images/shared/logo.png") + '" alt="Almex" />';

  /* Shaw Almex co-brand logo (header right) */
  var LOGO_RIGHT = '<img src="' + url("images/shaw.jpeg") + '" alt="Shaw Almex" />';

  /* Navigation model — page key, label, optional mega children + column count */
  var NAV = [
    { label: "Home", href: "index.html" },
    { label: "Products", href: "products.html", cols: 3, children: [
      ["Heavyweight Presses", "heavyweight-presses.html"],
      ["Lightweight", "lightweight-presses.html"],
      ["Fluid & Pressure Pumps", "pumps.html"],
      ["Belt Management", "belt-management.html"],
      ["Control Systems", "control-systems.html"],
      ["Vulcanizing Splice Materials", "splice-materials.html"]
    ]},
    { label: "Services", href: "services.html", groups: [
      { title: "On-Site", href: "on-site.html", items: [
        ["Conveyor Belt Splicing", "conveyor-belt-splicing-solutions.html"],
        ["Pulley Lagging Install", "pulley-lagging-install-replace.html"],
        ["Belt Rigging & Installation", "belt-rigging.html"],
        ["Equipment Audits & Certification", "equipment-audit.html"],
        ["Quality Assurance", "qa.html"],
        ["Engineering & Design", "design.html"],
        ["Drone Services", "dronesvc.html"],
        ["Specialty Equipment", "specialized-equipment.html"],
        ["Site Operator Training", "op-training.html"]
      ]},
      { title: "OEM Services", href: "oem-services.html", items: [
        ["OEM Equipment Audits & Certification", "equipment-audit-oem.html"],
        ["Refurbish & Repair", "repair.html"],
        ["1-800-Y-Splice", "promo-ysplice.html"]
      ]}
    ]},
    { label: "Training", href: "training.html", cols: 1, children: [
      ["Almex Splice School", "splice-school.html"],
      ["Site Operator Training", "operator-training.html"]
    ]},
    { label: "Resources", href: "resources.html" },
    { label: "Spares & Repairs", href: "spares.html", cols: 1, children: [
      ["Refurbish & Repair", "repair.html"],
      ["Spare Parts", "parts.html"]
    ]},
    { label: "About Us", href: "about.html", cols: 1, children: [
      ["About Almex", "about.html"],
      ["History", "history.html"],
      ["Careers", "careers.html"],
      ["Contact Us", "contact.html"],
      ["Events", "events.html"],
      ["News", "news.html"]
    ]}
  ];

  function buildHeader() {
    var active = (document.body.getAttribute("data-active") || "").toLowerCase();
    var items = NAV.map(function (n) {
      var isActive = n.label.toLowerCase() === active;
      var hasMega = !!(n.children || n.groups);
      var caretClass = hasMega ? " has-mega" : "";
      var mega = "";
      function megaHead() {
        return '<div class="mega-head">' +
          '<span class="mega-title">' + n.label + '</span>' +
          '<button class="mega-close" aria-label="Close menu">&times;</button>' +
        '</div>';
      }
      if (n.groups) {
        var cols = n.groups.map(function (g) {
          var lis = g.items.map(function (c) {
            return '<li><a href="' + purl(c[1]) + '">' + c[0] + '</a></li>';
          }).join("");
          return '<div class="mega-group">' +
            '<a class="mega-group-title" href="' + purl(g.href) + '">' + g.title + '</a>' +
            '<ul>' + lis + '</ul>' +
          '</div>';
        }).join("");
        mega =
          '<div class="mega mega-grouped">' + megaHead() +
            '<div class="mega-groups">' + cols + '</div>' +
          '</div>';
      } else if (n.children) {
        var lis = n.children.map(function (c) {
          return '<li><a href="' + purl(c[1]) + '">' + c[0] + '</a></li>';
        }).join("");
        mega =
          '<div class="mega cols-' + (n.cols || 1) + '">' + megaHead() +
            '<ul>' + lis + '</ul>' +
          '</div>';
      }
      return '<li class="' + (isActive ? "active" : "") + '">' +
        '<a class="' + caretClass.trim() + '" href="' + purl(n.href) + '"><span>' + n.label + '</span></a>' +
        mega +
      '</li>';
    }).join("");

    return '' +
      '<header class="site-header">' +
        '<div class="header-top"><div class="container">' +
          '<a class="logo" href="' + purl("index.html") + '" aria-label="Almex home">' + LOGO + '</a>' +
          '<form class="search" role="search" onsubmit="return false">' +
            '<input type="search" placeholder="e.g. rubber tank lining, etc..." aria-label="Search" />' +
            '<button type="submit" aria-label="Search">&#128269;</button>' +
          '</form>' +
          '<span class="logo logo-right">' + LOGO_RIGHT + '</span>' +
          '<button class="nav-toggle" aria-label="Toggle menu" aria-expanded="false"><span></span></button>' +
        '</div></div>' +
        '<nav class="main-nav" aria-label="Primary"><div class="container">' +
          '<ul class="nav-list">' + items + '</ul>' +
        '</div></nav>' +
      '</header>' +
      '<div class="nav-backdrop"></div>';
  }

  var ICONS = {
    linkedin: '<svg viewBox="0 0 24 24"><path d="M19 3a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h14zM8.34 18.34V9.99H5.67v8.35h2.67zM7 8.8a1.55 1.55 0 100-3.1 1.55 1.55 0 000 3.1zm11.34 9.54v-4.58c0-2.45-1.31-3.59-3.06-3.59-1.41 0-2.04.78-2.39 1.32v-1.13h-2.67c.04.75 0 8.35 0 8.35h2.67v-4.66c0-.24.02-.48.09-.65.19-.48.63-.97 1.36-.97.96 0 1.34.73 1.34 1.8v4.48h2.66z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24"><path d="M23 12s0-3.2-.41-4.74a2.5 2.5 0 00-1.76-1.76C19.3 5.1 12 5.1 12 5.1s-7.3 0-8.83.4A2.5 2.5 0 001.41 7.26C1 8.8 1 12 1 12s0 3.2.41 4.74a2.5 2.5 0 001.76 1.76c1.53.4 8.83.4 8.83.4s7.3 0 8.83-.4a2.5 2.5 0 001.76-1.76C23 15.2 23 12 23 12zM9.75 15.02V8.98L15 12l-5.25 3.02z"/></svg>',
    twitter: '<svg viewBox="0 0 24 24"><path d="M18.9 3H22l-7.6 8.7L23 21h-6.8l-5.3-6.9L4.8 21H1.7l8.1-9.3L1 3h6.9l4.8 6.4L18.9 3zm-2.4 16h1.7L7.6 4.8H5.8L16.5 19z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24"><path d="M22 12a10 10 0 10-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0022 12z"/></svg>'
  };

  function buildFooter() {
    return '' +
      '<footer class="site-footer"><div class="container footer-inner">' +
        '<div class="footer-socials">' +
          '<a href="https://www.linkedin.com/company/almex" aria-label="LinkedIn">' + ICONS.linkedin + '</a>' +
          '<a href="https://www.youtube.com/@almexgroup" aria-label="YouTube">' + ICONS.youtube + '</a>' +
          '<a href="https://twitter.com/almexgroup" aria-label="Twitter">' + ICONS.twitter + '</a>' +
          '<a href="https://www.facebook.com/almexgroup" aria-label="Facebook">' + ICONS.facebook + '</a>' +
        '</div>' +
        '<div class="footer-row">' +
          '<div>&copy; 2025 Almex Canada Limited</div>' +
          '<div class="footer-links">' +
            '<a href="' + purl("about.html") + '">About Almex</a>' +
            '<a href="' + purl("contact.html") + '">Contact</a>' +
            '<a href="' + purl("careers.html") + '">Careers</a>' +
            '<a href="' + purl("privacy.html") + '">Privacy</a>' +
            '<a href="' + purl("aoda.html") + '">AODA</a>' +
            '<a href="' + purl("social-responsibility.html") + '">Social Responsibility</a>' +
          '</div>' +
          '<div>2025 All Rights Reserved.</div>' +
        '</div>' +
      '</div></footer>';
  }

  document.addEventListener("DOMContentLoaded", function () {
    var h = document.getElementById("site-header");
    var f = document.getElementById("site-footer");
    if (h) h.outerHTML = buildHeader();
    if (f) f.outerHTML = buildFooter();
    if (window.__initNav) window.__initNav();
  });
})();
