const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const metadata = JSON.parse(fs.readFileSync(path.join(root, 'site-src/data/pages.json'), 'utf8'));
for (const [file, data] of Object.entries(metadata)) {
  if (!data.serviceTitle) continue;
  const target = path.join(root, 'site-src/pages', file);
  let html = fs.readFileSync(target, 'utf8');
  if (html.includes('premium-service-hero.html')) continue;
  html = html.replace('<body class="hidden-bar-wrapper">', '<body class="premium-service">');
  html = html.replace(/<!--Page Title-->[\s\S]*?<!--End Page Title-->/, '');
  html = html.replace('{{> partials/widgets/contact-sidebar.html}}', '{{> partials/premium-service-hero.html}}');
  html = html.replace('{{> partials/footers/main.html}}', '{{> partials/premium-invitation.html}}\n{{> partials/footers/main.html}}');
  fs.writeFileSync(target, html);
}
console.log('Applied shared premium service layout.');
