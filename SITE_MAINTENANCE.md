# Mantenimiento de Acústica Spectrum

## Rediseño de septiembre de 2026

La portada incluye un catálogo con búsqueda y filtro. El encabezado, los metadatos
y el pie de las 18 páginas se editan en `site-src/partials/`. Los tres pies anteriores
se consolidaron en `footers/main.html`. La página de contacto tiene una sola entrada
al formulario PHP existente. El PDF de privacidad conserva su visor grande.

Los estilos nuevos están en `css/spectrum.css` y las interacciones en
`js/spectrum.js`. La portada ya no carga los carruseles, jQuery ni paralaje.
Las páginas técnicas conservan las dependencias que requieren sus galerías.

La limpieza retiró 35 recursos (15 duplicados exactos), aproximadamente 1.25 MiB.
Sus respaldos están en `source-assets/restructure-backup/` y el detalle en
`reports/restructure-cleanup.json`. No eliminar recursos basándose únicamente en
su nombre. `assets:audit` ahora incluye el HTML publicado incluso sin `.build`.

`tools/publish-redesign.ps1` respalda antes de publicar y verifica las 18 páginas.
Solo retira recursos remotos cuyo hash coincide con la copia retirada localmente.
Los HTML de la raíz son salida necesaria del hosting, no fuentes duplicadas a editar.

## Seguridad

La sincronización automática está desactivada. Guardar un archivo local no
modifica el servidor. La configuración `.vscode/sftp.json` contiene datos de
acceso y no debe compartirse ni agregarse a control de versiones.

## Estructura

- `site-src/`: fuente editable y plantillas compartidas.
- `.build/site/`: vista generada y descartable para revisión local.
- `css/`, `js/`, `fonts/`, `images/`: recursos públicos actuales.
- `contacto/`: formulario general.
- `ensayo/contacto/`: formulario especializado para ensayos. Usa los recursos
  públicos compartidos y conserva únicamente su lógica PHP específica.
- `source-assets/quarantine/mnfv/`: antigua aplicación PHP de demostración,
  conservada fuera de la publicación para revisión.
- HTML en la raíz: salida que actualmente publica el servidor.

## Flujo de trabajo

1. Editar las páginas o plantillas dentro de `site-src/`.
2. Ejecutar `npm run site:build`.
3. Ejecutar `npm run site:check` y `npm run site:audit`.
4. Ejecutar `npm run security:audit` para detectar credenciales incrustadas.
5. Ejecutar `npm run php:lint` después de modificar los formularios.
6. Revisar visualmente `.build/site/`.
7. Solo después de aprobar los cambios, ejecutar
   `npm run site:publish-local` para actualizar los HTML públicos locales.
8. Subir manualmente los archivos aprobados por SFTP.
9. Aplicar las eliminaciones descritas en
   `reports/remote-delete-plan.md` y comprobar ambos formularios.

Las credenciales de correo deben proporcionarse mediante variables de entorno,
nunca escribirse directamente en PHP. `source-assets/`, `reports/`, `site-src/`
y `tools/` están excluidos de la subida SFTP.

## Datos compartidos confirmados

- Teléfono y WhatsApp: `55 55 67 0878`.
- El menú principal incluye `Historia` y `Protectores auditivos`.
- Estos datos se administran en `site-src/data/site.json`.

## Limpieza aplicada

- Se retiraron las páginas antiguas con `Old`, fragmentos HTML sin uso,
  archivos `.DS_Store`, un PHP vacío y una copia HTML accidental dentro de
  `images/`.
- Los formularios usan los recursos públicos de `css/`, `js/`, `fonts/` e
  `images/`; sus copias exactas dentro de `contacto/` y `ensayo/contacto/`
  fueron eliminadas.
- Se retiraron cinco procesadores PHP de prueba, se puso `mnfv/` en cuarentena
  y se añadieron encabezados HTTP básicos mediante `.htaccess`.
- Los dos formularios incluyen token CSRF, honeypot, límite por sesión, cookies
  `Secure`, `HttpOnly` y `SameSite=Lax`, además de verificar el resultado real
  del envío antes de mostrar éxito.
- PHPMailer se actualizó de la rama antigua 5.2.8 a la versión 7.1.1. La única
  copia pública vive en `contacto/easy_contact/vendor/phpmailer/`; el formulario
  de ensayos reutiliza esa dependencia y la clase `EasyContact` canónica.
- `contacto/contact.php` y `ensayo/contacto/contact.php` son documentos HTML
  válidos; ambos reutilizan el fragmento compartido del formulario para evitar
  estructuras anidadas y copias divergentes.
- Antes de cada despliegue de formularios, `tools/deploy-form-security.js`
  conserva los archivos remotos en `source-assets/remote-backups/`, verifica
  ambos endpoints y revierte automáticamente si falla una comprobación.
- Se retiró el selector de colores de demostración y sus siete temas
  alternativos, conservando `default-theme.css` para mantener la apariencia
  actual.
- Las páginas cargan JavaScript por función: galerías, carruseles, animaciones
  y paralaje solo se incluyen donde existe el componente correspondiente.
- Se retiraron 28 archivos CSS/JavaScript sin uso o duplicados. Las copias
  locales permanecen en `source-assets/quarantine/frontend-unused/` y el
  despliegue remoto quedó respaldado en `source-assets/remote-backups/`.
- La depuración interna posterior retiró 30 secciones completas de la plantilla
  que no aparecen en el sitio: tienda, carrito, acceso de usuarios, equipos,
  testimonios, precios, preguntas frecuentes, blog y variantes sin uso.
- `js/script.js` conserva únicamente las interacciones presentes. El original
  de ambos archivos está en `source-assets/quarantine/template-code-originals/`.
- `responsive.css` se depuró por selector, conservando solo variantes asociadas
  a componentes presentes. También se retiraron reglas residuales de tienda y
  encabezados alternativos dentro de `style.css`.
- Se eliminó la compatibilidad condicional para Internet Explorer menor a 9,
  incluido `js/respond.js`. Los originales están en
  `source-assets/quarantine/responsive-legacy/`.
- Se retiró el buscador huérfano que enviaba a la página inexistente
  `blog.html`, junto con su lógica y estilos.
- Las flechas y logotipos meramente decorativos ya no son enlaces vacíos. Los
  títulos que sí requieren navegación apuntan a un destino real y todos los
  enlaces externos con pestaña nueva usan `noopener noreferrer`.
- `tools/audit-site.js` comprueba también acciones de formularios, enlaces de
  marcador, buscadores huérfanos, HTML mal cerrado y enlaces externos inseguros.
- Los dos formularios comparten una sola página de confirmación en
  `contacto/redi.php`. El formulario de ensayos usa `?tipo=ensayo`; la antigua
  copia `ensayo/contacto/redi.php` fue retirada del servidor y conservada en
  `source-assets/quarantine/duplicate-pages/`.
- Se retiraron las páginas públicas huérfanas `css/index.html` y
  `ensayo/contact.php`; sus copias están en
  `source-assets/quarantine/orphan-pages/`.
- Las 18 páginas declaran español, permiten zoom, tienen título, descripción y
  URL canónica propios. Estos datos se administran en
  `site-src/data/pages.json`.
- Las imágenes informativas tienen texto alternativo; los logotipos del
  carrusel de clientes conservan `alt=""` porque funcionan como decoración.
- Los controles para abrir y cerrar el panel lateral y el menú móvil usan
  botones semánticos con etiquetas accesibles.

## Publicación de la portada industrial

La portada añade `css/premium.css` y `css/liquid.css`; conserva fotografías y
recursos originales. El lenguaje usa el tratamiento de usted. WhatsApp emplea
un SVG centrado y contacto recupera el iframe de Google Maps original.

`tools/publish-redesign.ps1 -Revision HEAD` publica los archivos públicos añadidos
o modificados en el commit indicado. Respalda todo antes de subir, publica recursos
antes del HTML, compara los hashes mediante descarga y verifica las páginas por
HTTPS. No elimina archivos remotos. Las credenciales, respaldos y reportes siguen
excluidos de Git y de la publicación.
