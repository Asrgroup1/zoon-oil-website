const productHeader = document.querySelector(".site-header");
const productMenuButton = productHeader.querySelector(".burger");
const productNavigation = productHeader.querySelector(".main-nav");

function setProductMenuOpen(open) {
  productNavigation.classList.toggle("open", open);
  productMenuButton.classList.toggle("open", open);
  productMenuButton.setAttribute("aria-expanded", String(open));
}

productMenuButton.addEventListener("click", () => {
  setProductMenuOpen(productMenuButton.getAttribute("aria-expanded") === "false");
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && productMenuButton.getAttribute("aria-expanded") === "true") {
    setProductMenuOpen(false);
    productMenuButton.focus();
  }
});

function updateProductHeader() {
  productHeader.classList.toggle("scrolled", window.scrollY > 30);
}

window.addEventListener("scroll", updateProductHeader, { passive: true });
updateProductHeader();
