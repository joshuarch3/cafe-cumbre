// Interacciones de la página (el chatbot está en chat.js).
(() => {
  // ---------- Navegación: fondo sólido al bajar + menú del celular ----------
  const nav = document.getElementById("nav");
  const hamburguesa = document.getElementById("nav-hamburguesa");
  const enlaces = document.getElementById("nav-enlaces");

  function actualizarNav() {
    nav.classList.toggle("nav--solida", window.scrollY > 40);
  }
  window.addEventListener("scroll", actualizarNav, { passive: true });
  actualizarNav();

  function cerrarMenu() {
    nav.classList.remove("nav--abierta");
    hamburguesa.setAttribute("aria-expanded", "false");
    hamburguesa.setAttribute("aria-label", "Abrir menú");
  }
  hamburguesa.addEventListener("click", () => {
    const abierta = nav.classList.toggle("nav--abierta");
    hamburguesa.setAttribute("aria-expanded", String(abierta));
    hamburguesa.setAttribute("aria-label", abierta ? "Cerrar menú" : "Abrir menú");
  });
  enlaces.addEventListener("click", (e) => {
    if (e.target.closest("a, button")) cerrarMenu();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cerrarMenu();
  });

  // ---------- Pestañas del menú ----------
  const pestanas = [...document.querySelectorAll('[role="tab"]')];
  const foto = document.getElementById("carta-foto");

  function activar(pestana) {
    pestanas.forEach((p) => {
      const activa = p === pestana;
      p.setAttribute("aria-selected", String(activa));
      p.tabIndex = activa ? 0 : -1;
      document.getElementById(p.getAttribute("aria-controls")).hidden = !activa;
    });
    if (foto.getAttribute("src") !== pestana.dataset.foto) {
      foto.classList.add("cambiando");
      setTimeout(() => {
        foto.src = pestana.dataset.foto;
        foto.alt = pestana.dataset.alt;
        foto.classList.remove("cambiando");
      }, 250);
    }
  }

  pestanas.forEach((p, i) => {
    p.addEventListener("click", () => activar(p));
    // Flechas izquierda/derecha para moverse entre pestañas con el teclado
    p.addEventListener("keydown", (e) => {
      const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!dir) return;
      const siguiente = pestanas[(i + dir + pestanas.length) % pestanas.length];
      siguiente.focus();
      activar(siguiente);
    });
  });

  // ---------- Aparición suave al hacer scroll ----------
  const elementos = document.querySelectorAll(".revelar");
  if ("IntersectionObserver" in window) {
    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visible");
          observador.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    elementos.forEach((el) => observador.observe(el));
  } else {
    elementos.forEach((el) => el.classList.add("visible"));
  }

  // ---------- Año actual en el pie ----------
  document.getElementById("anio").textContent = new Date().getFullYear();
})();
