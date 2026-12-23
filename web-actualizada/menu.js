document.querySelectorAll(".menu").forEach((menu) => {
  const toggle = menu.querySelector(".menu-toggle");
  const links = menu.querySelectorAll("a");

  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("menu--abierto");
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.textContent = isOpen ? "Ocultar menú" : "Mostrar menú";
  });

  links.forEach((link) => {
    link.addEventListener("click", () => {
      menu.classList.remove("menu--abierto");
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "Mostrar menú";
    });
  });
});
