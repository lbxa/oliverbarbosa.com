const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector(".lightbox-image");
const lightboxLegend = document.querySelector(".lightbox-legend");
const lightboxClose = document.querySelector(".lightbox-close");
const bridgeMedia = document.querySelector(".bridge-media");
const bridgeGallery = document.querySelector(".bridge-gallery");
const zoomableImages = document.querySelectorAll(".project-gallery img, .hero-panel img");
const categoryButtons = document.querySelectorAll(".project-category");
const projectCards = document.querySelectorAll(".project[data-categories]");
const projectsSection = document.querySelector(".projects");
const backToSelectedWork = document.querySelector(".back-to-selected-work");
const projectCategories = document.querySelector(".project-categories");

function openLightbox(image) {
  bridgeGallery.hidden = true;
  lightbox.classList.remove("is-bridge-gallery");
  lightboxImage.src = image.src;
  lightboxImage.alt = image.alt;
  if (image.dataset.legend) {
    lightboxLegend.src = image.dataset.legend;
    lightboxLegend.alt = image.dataset.legendAlt || "";
    lightboxLegend.hidden = false;
  } else {
    lightboxLegend.src = "";
    lightboxLegend.alt = "";
    lightboxLegend.hidden = true;
  }
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  lightboxClose.focus();
}

function openBridgeGallery() {
  bridgeGallery.hidden = false;
  lightbox.classList.add("is-open", "is-bridge-gallery");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  lightboxImage.src = "";
  lightboxImage.alt = "";
  lightboxLegend.src = "";
  lightboxLegend.alt = "";
  lightboxLegend.hidden = true;
  bridgeGallery.hidden = true;
  lightbox.classList.remove("is-bridge-gallery");
}

zoomableImages.forEach((image) => {
  image.addEventListener("click", () => openLightbox(image));
  image.tabIndex = 0;
  image.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openLightbox(image);
    }
  });
});

bridgeMedia.addEventListener("click", openBridgeGallery);
bridgeMedia.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openBridgeGallery();
  }
});

bridgeGallery.querySelectorAll("img").forEach((image) => {
  image.tabIndex = 0;
  image.addEventListener("click", () => openLightbox(image));
  image.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openLightbox(image);
    }
  });
});

lightboxClose.addEventListener("click", closeLightbox);

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && lightbox.classList.contains("is-open")) {
    closeLightbox();
  }
});

categoryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const category = button.dataset.category;
    const matchingProjects = [...projectCards].filter((project) =>
      project.dataset.categories.split(" ").includes(category),
    );

    if (!matchingProjects.length) return;

    categoryButtons.forEach((item) => item.classList.remove("is-active"));
    button.classList.add("is-active");
    projectsSection.classList.add("is-filtered");
    projectCards.forEach((project) =>
      project.classList.toggle("is-category-match", matchingProjects.includes(project)),
    );
    backToSelectedWork.hidden = false;
    matchingProjects.forEach((project) => {
      project.classList.remove("is-category-target");
      requestAnimationFrame(() => project.classList.add("is-category-target"));
    });
    matchingProjects[0].scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

backToSelectedWork.addEventListener("click", () => {
  projectsSection.classList.remove("is-filtered");
  projectCards.forEach((project) => {
    project.classList.remove("is-category-match", "is-category-target");
  });
  categoryButtons.forEach((button) => button.classList.remove("is-active"));
  backToSelectedWork.hidden = true;
  projectCategories.scrollIntoView({ behavior: "smooth", block: "center" });
});
