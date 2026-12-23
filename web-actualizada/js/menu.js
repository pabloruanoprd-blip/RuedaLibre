document.querySelectorAll(".menu").forEach((menu) => {
  const checkbox = menu.querySelector("#menu-check");
  if (!checkbox || checkbox.type !== "checkbox") return;

  const cerrarMenu = () => {
    checkbox.checked = false;
  };

  menu.addEventListener("keydown", (evento) => {
    if (evento.key !== "Escape" || !checkbox.checked) return;
    cerrarMenu();
    checkbox.focus();
  });

  menu.querySelectorAll("a").forEach((enlace) => {
    enlace.addEventListener("click", cerrarMenu);
  });
});
