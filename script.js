const photos = Array.from(document.querySelectorAll(".hero-photo"));
const photoIndex = document.querySelector(".photo-index");
const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const scrollProgress = document.querySelector(".scroll-progress");

let activePhoto = 0;
let photoTimer;
let scrollFrame = 0;

function updateScrollProgress() {
  if (!scrollProgress || scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(() => {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
    scrollProgress.style.setProperty("--scroll-progress", String(Math.min(1, Math.max(0, progress))));
    scrollFrame = 0;
  });
}

window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("resize", updateScrollProgress);
updateScrollProgress();

function showPhoto(index) {
  photos.forEach((photo, photoNumber) => {
    photo.classList.toggle("is-visible", photoNumber === index);
    photo.setAttribute("aria-hidden", String(photoNumber !== index));
  });
  if (photoIndex) {
    photoIndex.textContent = `${String(index + 1).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")}`;
  }
}

function startPhotoRotation() {
  window.clearInterval(photoTimer);
  if (photos.length > 1 && !reduceMotion.matches) {
    photoTimer = window.setInterval(() => {
      activePhoto = (activePhoto + 1) % photos.length;
      showPhoto(activePhoto);
    }, 5000);
  }
}

showPhoto(activePhoto);
startPhotoRotation();
reduceMotion.addEventListener?.("change", startPhotoRotation);

if (!reduceMotion.matches && "IntersectionObserver" in window) {
  document.documentElement.classList.add("motion-enabled");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -14% 0px", threshold: 0.15 });

  document.querySelectorAll(".hero-copy, .hero-visual, .section-heading, .about-copy, .section-topline, .education-item, .project-story, .contact-card > *").forEach((element) => {
    element.classList.add("scroll-reveal");
    if (element.matches(".education-item, .project-story")) {
      const siblingIndex = Array.from(element.parentElement.children).indexOf(element);
      element.style.setProperty("--reveal-delay", `${siblingIndex * 120}ms`);
    }
    revealObserver.observe(element);
  });
}

menuToggle?.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  primaryNav?.classList.toggle("is-open", !isExpanded);
});

primaryNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle?.setAttribute("aria-expanded", "false");
    primaryNav.classList.remove("is-open");
  });
});

const year = document.querySelector("#current-year");
if (year) year.textContent = String(new Date().getFullYear());
