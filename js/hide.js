(() => {
  // Scroll-header release: 2026-12-05
  const header = document.getElementById("arriba") || document.getElementById("mi-header");
  if (!header) return;

  let ultimoScroll = window.scrollY;
  let pendiente = false;

  const actualizar = () => {
    const scrollActual = window.scrollY;
    const bajando = scrollActual > ultimoScroll;
    header.classList.toggle("oculto", bajando && scrollActual > 80);
    ultimoScroll = Math.max(scrollActual, 0);
    pendiente = false;
  };

  window.addEventListener("scroll", () => {
    if (!pendiente) {
      pendiente = true;
      window.requestAnimationFrame(actualizar);
    }
  }, { passive: true });
})();
