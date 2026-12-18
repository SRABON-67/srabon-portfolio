const slides = Array.from(document.querySelectorAll(".hero-photo, .hero-video"));
const photoBackdrop = document.querySelector(".photo-backdrop");
const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const scrollProgress = document.querySelector(".scroll-progress");

let activeSlide = 0;
let slideTimer;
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

function showSlide(index) {
  const active = slides[index];
  if (!active) return;

  const backdropSource = active instanceof HTMLVideoElement ? active.poster : active.currentSrc || active.src;
  if (photoBackdrop && backdropSource) {
    photoBackdrop.src = backdropSource;
  }

  slides.forEach((slide, slideNumber) => {
    const isActive = slideNumber === index;
    slide.classList.toggle("is-visible", isActive);
    slide.setAttribute("aria-hidden", String(!isActive));

    if (slide instanceof HTMLVideoElement) {
      if (isActive && !reduceMotion.matches) {
        if (slide.ended || slide.currentTime > 0) slide.currentTime = 0;
        const playback = slide.play();
        if (playback) {
          playback.catch((error) => console.warn("Carousel video playback failed.", error));
        }
      } else {
        slide.pause();
      }
    }
  });
}

function scheduleNextSlide() {
  window.clearTimeout(slideTimer);
  if (slides.length < 2 || reduceMotion.matches) return;

  const duration = Number(slides[activeSlide].dataset.duration) || 5000;
  slideTimer = window.setTimeout(() => {
    activeSlide = (activeSlide + 1) % slides.length;
    showSlide(activeSlide);
    scheduleNextSlide();
  }, duration);
}

function handleMotionPreferenceChange() {
  if (reduceMotion.matches) {
    window.clearTimeout(slideTimer);
    const active = slides[activeSlide];
    if (active instanceof HTMLVideoElement) active.pause();
  } else {
    scheduleNextSlide();
  }
}

showSlide(activeSlide);
scheduleNextSlide();
reduceMotion.addEventListener?.("change", handleMotionPreferenceChange);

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

  document.querySelectorAll(".hero-copy, .hero-visual, .section-heading, .about-copy, .section-topline, .education-item, .project-story, .photo-card, .contact-card > *").forEach((element) => {
    element.classList.add("scroll-reveal");
    if (element.matches(".education-item, .project-story, .photo-card")) {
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
