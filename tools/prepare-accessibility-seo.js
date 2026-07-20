const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const write = process.argv.includes("--write");
const pagesRoot = path.join(root, "site-src", "pages");
const pageFiles = fs.readdirSync(pagesRoot).filter((name) => name.endsWith(".html"));
const altPrefixes = {
  "arquitectonica.html": "Proyecto de acústica arquitectónica",
  "cabinas.html": "Cabina acústica",
  "cirrus.html": "Instrumento profesional de medición acústica",
  "control.html": "Proyecto de control de ruido",
  "cortinas.html": "Cortina para control acústico",
  "index.html": "Equipo y experiencia de Acústica Spectrum",
  "laboratorio.html": "Medición en laboratorio acústico",
  "modelacion.html": "Proyecto de modelación acústica",
  "pruebas.html": "Prueba y medición acústica",
  "puertas.html": "Puerta para aislamiento acústico",
  "simposio2025.html": "Simposio Nacional de Ruido 2025",
  "sound.html": "Proyecto desarrollado con SoundPLAN",
};

function normalizeHead(content) {
  let output = content.replace(/<html\b([^>]*)>/i, (_, attributes) => {
    const cleaned = attributes.replace(/\s+lang=["'][^"']*["']/i, "");
    return `<html lang="es"${cleaned}>`;
  });
  output = output
    .replace(/^\s*<meta\b[^>]*name=["']description["'][^>]*>\s*\r?\n/gim, "")
    .replace(/^\s*<link\b[^>]*rel=["']canonical["'][^>]*>\s*\r?\n/gim, "");
  output = output.replace(/<title>[\s\S]*?<\/title>/i, [
    "<title>{{ page.title }}</title>",
    '<meta name="description" content="{{ page.description }}">',
    '<link rel="canonical" href="{{ page.canonical }}">',
  ].join("\n"));

  let viewportFound = false;
  output = output.replace(/\s*<meta\b[^>]*name=["']viewport["'][^>]*>/gi, () => {
    if (viewportFound) return "";
    viewportFound = true;
    return '\n<meta name="viewport" content="width=device-width, initial-scale=1.0">';
  });
  if (!viewportFound) {
    output = output.replace(
      /<meta\s+charset=["'][^"']+["']\s*>/i,
      '$&\n<meta name="viewport" content="width=device-width, initial-scale=1.0">'
    );
  }
  return output;
}

function improveImageAlts(content, file) {
  const prefix = altPrefixes[file];
  let sequence = 0;
  return content.replace(/<img\b([^>]*)>/gi, (tag, attributes) => {
    const source = attributes.match(/\bsrc=["']([^"']+)["']/i)?.[1] || "";
    if (/images\/clients\//i.test(source)) return tag;
    if (!prefix && /\balt\s*=\s*["']\s*["']/i.test(attributes)) return tag;
    if (/\balt\s*=\s*["']\s*["']/i.test(attributes) && prefix) {
      sequence++;
      return tag.replace(/\balt\s*=\s*(["'])\s*\1/i, `alt="${prefix} ${sequence}"`);
    }
    if (!/\balt\s*=/i.test(attributes)) {
      const alt = file === "sound.html" && /soundplan01/i.test(source)
        ? "Interfaz del software SoundPLAN"
        : prefix || "";
      return tag.replace(/\s*\/?>$/, ` alt="${alt}"$&`);
    }
    return tag;
  });
}

const changed = [];
for (const file of pageFiles) {
  const absolute = path.join(pagesRoot, file);
  const before = fs.readFileSync(absolute, "utf8");
  const after = improveImageAlts(normalizeHead(before), file);
  if (before === after) continue;
  changed.push(`site-src/pages/${file}`);
  if (write) fs.writeFileSync(absolute, after);
}

const headerRelative = "site-src/partials/headers/main.html";
const headerPath = path.join(root, headerRelative);
const headerBefore = fs.readFileSync(headerPath, "utf8");
const headerAfter = headerBefore
  .replace(
    /<div class="nav-btn navSidebar-button"><span class="icon ([^"]+)"><\/span><\/div>/g,
    '<button type="button" class="nav-btn navSidebar-button" aria-label="Abrir panel de contacto"><span class="icon $1" aria-hidden="true"></span></button>'
  )
  .replace(
    /<div class="close-btn"><span class="icon ([^"]+)"><\/span><\/div>/,
    '<button type="button" class="close-btn" aria-label="Cerrar menú"><span class="icon $1" aria-hidden="true"></span></button>'
  );
if (headerBefore !== headerAfter) {
  changed.push(headerRelative);
  if (write) fs.writeFileSync(headerPath, headerAfter);
}

const sidebarRelative = "site-src/partials/widgets/contact-sidebar.html";
const sidebarPath = path.join(root, sidebarRelative);
const sidebarBefore = fs.readFileSync(sidebarPath, "utf8");
const sidebarAfter = sidebarBefore.replace(
  /<a href="#" class="close-side-widget" aria-label="Cerrar panel">X<\/a>/,
  '<button type="button" class="close-side-widget" aria-label="Cerrar panel">X</button>'
);
if (sidebarBefore !== sidebarAfter) {
  changed.push(sidebarRelative);
  if (write) fs.writeFileSync(sidebarPath, sidebarAfter);
}

if (write) {
  fs.mkdirSync(path.join(root, "reports"), { recursive: true });
  fs.writeFileSync(
    path.join(root, "reports", "accessibility-seo-cleanup.json"),
    `${JSON.stringify({ generatedAt: new Date().toISOString(), changed }, null, 2)}\n`
  );
}

console.log(`${write ? "Updated" : "Would update"} ${changed.length} accessibility/SEO files.`);
