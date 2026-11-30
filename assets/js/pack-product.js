const packPhoto = document.getElementById("pack-photo");
const packCaption = document.getElementById("pack-caption");
const packTitle = document.querySelector("main h1").textContent;
const packButtons = document.querySelectorAll(".pack-thumb");

for (const button of packButtons) {
  button.addEventListener("click", () => {
    const label = button.dataset.packLabel;
    packPhoto.src = button.querySelector("img").src;
    packPhoto.alt = `${packTitle} · ${label}`;
    packCaption.textContent = label;
    for (const choice of packButtons) {
      choice.setAttribute("aria-pressed", String(choice === button));
    }
  });
}

try {
  localStorage.setItem("zoon-lang", document.documentElement.lang);
} catch {
  // The page and locale-specific links still work without browser storage.
}
