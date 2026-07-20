# Fuente editable del sitio

Esta carpeta contiene la versión mantenible de las páginas públicas.

- `pages/`: contenido específico de cada página.
- `partials/headers/`: encabezados y navegación compartidos.
- `partials/footers/`: pies compartidos.
- `partials/scripts/`: grupos de scripts compartidos.
- `data/site.json`: teléfono, correo y nombre usados en todo el sitio.
- `manifest.json`: inventario y huellas de la descarga original.

Los archivos HTML de la raíz son la salida pública. Para evitar que vuelvan a
divergir, los cambios de contenido compartido deben hacerse aquí y generarse con
el proceso documentado en `SITE_MAINTENANCE.md`.

Las antiguas páginas con `Old` y los fragmentos `cases.html` y `noticias.html`
fueron retirados porque no recibían enlaces internos y duplicaban contenido.
