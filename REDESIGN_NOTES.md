# Auditoría y dirección del rediseño

## Estado de partida
- HTML estático en 18 rutas .html; compilador propio Node/CommonJS, sin framework de aplicación.
- Bootstrap 4.3.1 (CSS local), jQuery y plugins locales para galerías de páginas técnicas. PHP y PHPMailer 7.1.1 para dos formularios.
- Plantillas site-src, datos site-src/data, HTML de raíz generado. Se conservan rutas, documentos y backend.
- CSS acumulado: style, responsive, spectrum, premium y liquid. La portada cargaba dependencias visuales de galerías que no utiliza.
- Logotipo IAS original azul violeta; fotografía industrial, mediciones, cabinas, mapas SoundPLAN y logotipos de clientes locales. No hay video .mp4/.webm en los recursos públicos.
- Fuente editorial serif previa; el nuevo brief requiere sans técnica. Se incorpora Outfit con licencia OFL, alojada localmente.
- SEO actual: títulos, descripciones, canonical y favicon. Faltaban OG, Twitter Cards, datos estructurados y sitemap.
- Seguridad existente: CSRF, honeypot, escape HTML, cookies de sesión, validación parcial, antispam de sesión. Faltaban límites uniformes, rechazo de claves/tipos inesperados, consentimiento explícito y CSP.
- .vscode/sftp.json contiene configuración privada ignorada por Git. No se lee ni publica como recurso web. .agents y skills-lock.json son cambios del usuario y se conservan.

## Decisiones
Rediseño visual integral, sin migración. DESIGN_VARIANCE 6 / MOTION_INTENSITY 4 / VISUAL_DENSITY 4: ingeniería B2B con fotografías protagonistas, composición editorial asimétrica, movimiento breve y controles familiares.
Se mantiene el trato de usted. Marca azul violeta extraída del logo, superficies cálidas claras y gris técnico; modo oscuro mediante tokens del sistema.
Evostel se consulta visualmente para espaciado, navegación flotante y ritmo de imágenes. No se copia código ni medios.
La fotografía existente reemplaza un video inexistente; no se genera ni descarga fotografía nueva.
Se conservan más de 36 años, según PRODUCT.md y contenido publicado. El enunciado de acreditación desde 2005 procede del brief proporcionado y se reproduce sin extender alcance; solicitar confirmación del alcance vigente antes de cualquier sello o afirmación adicional.
No hay material suficiente para casos con resultados verificables: datos de casos vacíos y componente condicionado, sin casos publicados.

## Implementación
1. Datos JSDoc tipados con validación de compilación para servicios, productos y sectores; HTML generado accesible sin JavaScript.
2. Portada, navegación de dos niveles, pie y contacto con sistema CSS común. Galerías existentes conservadas.
3. Formulario PHP real, protección de entradas, aceptación de privacidad, estados y validación accesible.
4. Recursos locales optimizados, metadatos, configuración de seguridad y matriz de pruebas responsive.

## Validación final (6 de septiembre de 2026)
- 156 comprobaciones de navegador, sin fallos: cinco resoluciones (1440, 1024, 768, 390 y 320), 18 rutas, navegación con teclado, búsqueda, carruseles, galerías, formularios, sin JavaScript y movimiento reducido.
- 24 pruebas de seguridad de los dos formularios, sin enviar correos reales. La entrega estuvo desactivada expresamente en el servidor local.
- 19 archivos PHP analizados; auditoría de 18 páginas sin enlaces locales rotos ni problemas funcionales; auditoría de secretos sin hallazgos.
- Lighthouse móvil local: rendimiento 93, accesibilidad 100, buenas prácticas 100, SEO 100. Mediciones variables según equipo/red; no equivalen a datos de usuarios reales.
- npm audit: sin vulnerabilidades en las dependencias administradas. Las páginas generadas ya no ejecutan jQuery ni plugins antiguos. Sus archivos históricos se conservan.
- Fotografías WebP y fuente Outfit WOFF2 locales. Sin nuevas dependencias de producción.

## Archivos principales
- `site-src/pages/index.html`, `contact.html`, parciales comunes y `site-src/data/catalog.js`: contenido y estructura.
- `css/design.css`, `js/spectrum.js`, `js/contact-form.js`: presentación e interacción.
- `contacto/` y `ensayo/contacto/`: formularios PHP y protecciones compartidas.
- `tools/build-site.js`, `render-catalog.js`, `build-metadata.js`: generación, metadatos y política de cabeceras.
- `tools/verify-taste.js`, `test-form-security.js`: pruebas reproducibles.

## Ejecución
Requiere Node, PHP compatible con PHPMailer y Microsoft Edge para las pruebas visuales.
1. `npm ci`
2. `npm run site:publish-local` genera el HTML público y los metadatos.
3. Configure `CONTACT_DISABLE_DELIVERY=1` solo para pruebas y ejecute `php -S 127.0.0.1:4173 -t .`.
4. `npm run lint`, `npm run site:audit`, `npm run security:audit`.
5. `npm test` requiere Playwright resoluble por Node (o `PLAYWRIGHT_PATH` apuntando al módulo instalado); las pruebas de seguridad rechazan destinos ajenos a localhost.
6. Lighthouse se ejecutó con Edge headless, emulación móvil predeterminada, contra el servidor local.

## Servidor y límites
- `.htaccess` requiere Apache con AllowOverride y módulos rewrite/headers; aplica CSP, bloqueo de rutas privadas, límite de cuerpo, caché y cabeceras. El servidor PHP local no interpreta este archivo.
- El correo conserva el transporte PHP mail existente; SMTP requiere activar smtpEnable en las dos configuraciones y proporcionar variables privadas. `.env.example` es documentación: no se carga automáticamente.
- Producción debe mantener CONTACT_DISABLE_DELIVERY ausente o distinto de 1. Configure CONTACT_TRUST_PROXY=1 únicamente detrás de un proxy administrado que sobrescriba las cabeceras entrantes.
- Validación, CSRF, consentimiento, honeypot, límite de tamaño y frecuencia por sesión están implementados. Para protección contra abuso distribuido, configure además un límite por IP en servidor/WAF; el límite por sesión no lo sustituye.
- La política CSP permite estilos inline por las páginas técnicas heredadas. No permite scripts inline arbitrarios ni eval; solo autoriza el hash del JSON-LD.
- La aceptación por mail/SMTP no certifica recepción en la bandeja. La entrega real no se probó para evitar enviar mensajes no solicitados.
- No hay video ni casos con resultados documentados. Se conserva fotografía real y el componente de casos queda vacío. El alcance vigente de la acreditación debe corroborarse antes de añadir sellos o afirmaciones adicionales.

## Corrección de dirección visual y movimiento
La revisión del usuario pidió mayor cercanía a Evostel y una experiencia menos estática. Se ajustó la composición: título y trayectoria sobre el hero, jerarquía editorial desplazada, fotografías de servicios más grandes, navegación translúcida y cierre de marca. Se añadieron una secuencia de tres fotografías reales con fundidos y desplazamiento, carruseles automáticos visibles, pausas al interactuar, control de pausa global y entradas escalonadas. No se incorporó video ajeno ni nuevas dependencias.
Validación: 156 comprobaciones funcionales sin fallos; prueba adicional de avance del hero, pausa global, avance de clientes y movimiento reducido. Ajuste visual adicional de separación entre texto y trayectoria en tabletas. Build y auditoría de referencias: 18 páginas, cero errores. Lighthouse de la revisión: 92/100/100/100; el informe se generó, aunque la herramienta reportó un error de permisos al limpiar su directorio temporal en Windows.
