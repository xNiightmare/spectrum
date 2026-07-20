const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const write = process.argv.includes("--write");
const pagesRoot = path.join(root, "site-src", "pages");
const pageFiles = fs.readdirSync(pagesRoot).filter((name) => name.endsWith(".html"));
const standaloneFiles = [
  "contacto/contact.php",
  "contacto/redi.php",
  "ensayo/contacto/contact.php",
];
const obsoleteAssets = [
  "css/color-switcher-design.css",
  "css/color-themes/brown-theme.css",
  "css/color-themes/green-theme.css",
  "css/color-themes/olive-theme.css",
  "css/color-themes/orange-theme.css",
  "css/color-themes/purple-theme.css",
  "css/color-themes/redd-color.css",
  "css/color-themes/teal-theme.css",
  "css/color.css",
  "css/hover.css",
  "css/jquery-ui.css",
  "css/jquery.fancybox.min.css",
  "css/jquery.bootstrap-touchspin.css",
  "js/appear.js",
  "js/color-settings.js",
  "js/isotope.js",
  "js/jquery-ui.js",
  "js/jquery.bootstrap-touchspin.js",
  "js/jquery.countdown.js",
  "js/jquery.fancybox.js",
  "js/jquery.paroller.min.js",
  "js/map-script.js",
  "js/sticky.js",
  "js/tilt.jquery.min.js",
  "contacto/easy_contact/style/dark.css",
  "contacto/easy_contact/style/premium.css",
  "contacto/easy_contact/style/simple.css",
  "contacto/easy_contact/style/style.css",
];

const partials = {
  "site-src/partials/scripts/base-start.html": [
    '<script src="js/jquery.js"></script>',
    '<script src="js/popper.min.js"></script>',
    '<script src="js/bootstrap.min.js"></script>',
    '<script src="js/jquery.mCustomScrollbar.concat.min.js"></script>',
    "",
  ].join("\n"),
  "site-src/partials/scripts/gallery.html": '<script src="js/mixitup.js"></script>\n',
  "site-src/partials/scripts/parallax.html": '<script src="js/parallax.min.js"></script>\n',
  "site-src/partials/scripts/carousel.html": '<script src="js/owl.js"></script>\n',
  "site-src/partials/scripts/animation.html": '<script src="js/wow.js"></script>\n',
  "site-src/partials/scripts/validation.html": '<script src="js/validate.js"></script>\n',
  "site-src/partials/scripts/base-end.html": [
    '<script src="js/nav-tool.js"></script>',
    '<script src="js/script.js"></script>',
    "",
  ].join("\n"),
};

function cleanCommon(content) {
  return content
    .replace(/^\s*<link[^>]+color-switcher-design\.css[^>]*>\s*\r?\n/gim, "")
    .replace(/<link\s+id="theme-color-file"/gi, "<link")
    .replace(
      /<!-- Color Palate \/ Color Switcher -->[\s\S]*?(?=<!-- Search Popup -->|<!--Scroll to top-->)/gi,
      ""
    )
    .replace(/^\s*<script[^>]+color-settings\.js[^>]*><\/script>\s*\r?\n/gim, "");
}

function scriptIncludes(content) {
  const includes = ["{{> partials/scripts/base-start.html}}"];
  if (/mixitup-gallery|filter-list/.test(content)) includes.push("{{> partials/scripts/gallery.html}}");
  if (/parallax-scene-/.test(content)) includes.push("{{> partials/scripts/parallax.html}}");
  if (/owl-carousel/.test(content)) includes.push("{{> partials/scripts/carousel.html}}");
  if (/class=["'][^"']*\bwow\b/.test(content)) includes.push("{{> partials/scripts/animation.html}}");
  if (/id=["']contact-form["']/.test(content)) includes.push("{{> partials/scripts/validation.html}}");
  includes.push("{{> partials/scripts/base-end.html}}");
  return includes.join("\n");
}

function cleanPage(content) {
  const cleaned = cleanCommon(content)
    .replace(
      /\{\{>\s*partials\/scripts\/(?:core|default|contact)\.html\s*\}\}/,
      () => scriptIncludes(content)
    )
    .replace(/\s*<!--Importaciones 2025-->\s*[\s\S]*?<script src="https:\/\/maxcdn\.bootstrapcdn\.com\/bootstrap\/3\.4\.1\/js\/bootstrap\.min\.js"><\/script>\s*/i, "\n");

  if (!cleaned.includes("{{> partials/scripts/")) {
    return cleaned.replace(
      /<script src="js\/jquery\.js"><\/script>[\s\S]*?<script src="js\/script\.js"><\/script>/,
      scriptIncludes(cleaned)
    );
  }
  return cleaned;
}

function cleanStandalone(content) {
  return cleanCommon(content).replace(
    /^\s*<script[^>]+\/(?:appear|jquery-ui|jquery\.fancybox|jquery\.paroller\.min|owl|parallax\.min|tilt\.jquery\.min|validate|wow)\.js[^>]*><\/script>\s*\r?\n/gim,
    ""
  );
}

function update(relative, transform) {
  const absolute = path.join(root, relative);
  const before = fs.readFileSync(absolute, "utf8");
  const after = transform(before);
  if (before === after) return false;
  if (write) fs.writeFileSync(absolute, after);
  return true;
}

const changed = [];
for (const name of pageFiles) {
  const relative = path.join("site-src", "pages", name);
  if (update(relative, cleanPage)) changed.push(relative);
}
for (const relative of standaloneFiles) {
  if (update(relative, cleanStandalone)) changed.push(relative);
}

const stylePath = "css/style.css";
if (
  update(stylePath, (content) =>
    content.replace(
      /^@import url\('(jquery-ui|jquery\.fancybox\.min|jquery\.bootstrap-touchspin)\.css'\);\s*\r?\n/gim,
      ""
    )
  )
) {
  changed.push(stylePath);
}

const partialChanges = [];
for (const [relative, content] of Object.entries(partials)) {
  const absolute = path.join(root, relative);
  if (!fs.existsSync(absolute) || fs.readFileSync(absolute, "utf8") !== content) {
    partialChanges.push(relative);
    if (write) {
      fs.mkdirSync(path.dirname(absolute), { recursive: true });
      fs.writeFileSync(absolute, content);
    }
  }
}

const oldPartials = [
  "site-src/partials/scripts/core.html",
  "site-src/partials/scripts/default.html",
  "site-src/partials/scripts/contact.html",
];
const oldPartialsPresent = oldPartials.filter((relative) =>
  fs.existsSync(path.join(root, relative))
);
const assetsPresent = obsoleteAssets.filter((relative) => fs.existsSync(path.join(root, relative)));

if (write) {
  const quarantine = path.join(root, "source-assets", "quarantine", "frontend-unused");
  for (const relative of [...oldPartialsPresent, ...assetsPresent]) {
    const source = path.join(root, relative);
    if (!fs.existsSync(source)) continue;
    const destination = path.join(quarantine, relative);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.renameSync(source, destination);
  }
}

console.log(
    `${write ? "Applied" : "Planned"}: ${changed.length} content files, ` +
    `${partialChanges.length} script partials, ${assetsPresent.length} unused assets, ` +
    `${oldPartialsPresent.length} replaced partials.`
);
