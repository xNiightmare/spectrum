const fs=require('fs'),crypto=require('crypto');
const head=fs.readFileSync('site-src/partials/head.html','utf8');const schema=head.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];const hash=crypto.createHash('sha256').update(schema).digest('base64');
fs.writeFileSync('.htaccess',`Options -Indexes
LimitRequestBody 16384
ErrorDocument 404 /404.html
<IfModule mod_rewrite.c>
 RewriteEngine On
 RewriteRule "(^|/)easy_contact/(inc|vendor)(/|$)" - [F,L]
 RewriteRule "(^|/)(\\.git|\\.vscode|\\.agents|\\.impeccable|source-assets|reports|site-src|tools|node_modules)(/|$)" - [F,L]
</IfModule>
<FilesMatch "(?i)(^\\.|\\.(sql|psd|log|ini|env|bak|dist|map|key|pem|p12|pfx)$|^(package(-lock)?\\.json|skills-lock\\.json|.*\\.md)$)">
 <IfModule mod_authz_core.c>
  Require all denied
 </IfModule>
 <IfModule !mod_authz_core.c>
  Order allow,deny
  Deny from all
 </IfModule>
</FilesMatch>
<IfModule mod_headers.c>
 Header always set X-Content-Type-Options "nosniff"
 Header always set X-Frame-Options "SAMEORIGIN"
 Header always set Referrer-Policy "strict-origin-when-cross-origin"
 Header always set Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
 Header always set Strict-Transport-Security "max-age=31536000" "expr=%{HTTPS} == 'on'"
 # Legacy technical pages retain inline presentation attributes; scripts do not permit unsafe-inline/eval.
 Header always set Content-Security-Policy "default-src 'self'; script-src 'self' 'sha256-${hash}'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src 'self' https://www.google.com https://drive.google.com; object-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; upgrade-insecure-requests"
 <FilesMatch "\\.(css|js|woff2?|ttf|webp|png|jpe?g)$">
  Header set Cache-Control "public, max-age=604800"
 </FilesMatch>
 <FilesMatch "\\.html$">
  Header set Cache-Control "public, max-age=0, must-revalidate"
 </FilesMatch>
</IfModule>
<IfModule mod_deflate.c>
 AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml
</IfModule>
`);
const pages=JSON.parse(fs.readFileSync('site-src/data/pages.json','utf8'));fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+Object.values(pages).map(p=>`<url><loc>${p.canonical}</loc></url>`).join('\n')+'\n</urlset>\n');
fs.writeFileSync('robots.txt','User-agent: *\nDisallow: /contacto/easy_contact/\nDisallow: /ensayo/contacto/easy_contact/\nDisallow: /source-assets/\nDisallow: /reports/\nDisallow: /site-src/\nDisallow: /tools/\nSitemap: https://www.acusticaspectrum.com/sitemap.xml\n');
