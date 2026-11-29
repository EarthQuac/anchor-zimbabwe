(() => {
  const shortcut = document.querySelector(".reviews-float-link");
  if (!shortcut) return;
  const update = () => shortcut.classList.toggle("show", window.scrollY > 260);
  update();
  window.addEventListener("scroll", update, { passive: true });
})();
