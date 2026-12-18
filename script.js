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

const friendlyCat = document.querySelector(".friendly-cat");
const catSpeech = friendlyCat?.querySelector(".cat-speech");
let catSpeechTimer;
let lastCatScrollGreeting = 0;
const catAnimationTimers = new Map();

function showCatMessage(message, duration = 2400) {
  if (!catSpeech) return;
  catSpeech.textContent = message;
  catSpeech.classList.add("is-visible");
  window.clearTimeout(catSpeechTimer);
  catSpeechTimer = window.setTimeout(() => catSpeech.classList.remove("is-visible"), duration);
}

function playCatAnimation(className, duration) {
  if (!friendlyCat) return;
  friendlyCat.classList.add(className);
  window.clearTimeout(catAnimationTimers.get(className));
  catAnimationTimers.set(className, window.setTimeout(() => friendlyCat.classList.remove(className), duration));
}

if (friendlyCat) {
  const startingBounds = friendlyCat.getBoundingClientRect();
  let catX = startingBounds.left;
  let catY = startingBounds.top;
  let catTouchTimer;
  friendlyCat.style.right = "auto";
  friendlyCat.style.bottom = "auto";
  friendlyCat.style.left = "0px";
  friendlyCat.style.top = "0px";

  function setCatPosition(x, y) {
    catX = Math.max(8, Math.min(window.innerWidth - friendlyCat.offsetWidth - 8, x));
    catY = Math.max(8, Math.min(window.innerHeight - friendlyCat.offsetHeight - 8, y));
    friendlyCat.style.transform = `translate3d(${catX}px, ${catY}px, 0)`;
  }

  function followPointer(event, isTouch = false) {
    const width = friendlyCat.offsetWidth;
    const height = friendlyCat.offsetHeight;
    let x = isTouch ? event.clientX - width / 2 : event.clientX + 22;
    let y = isTouch ? event.clientY - height / 2 : event.clientY - height * 0.65;
    if (!isTouch && x + width > window.innerWidth - 8) x = event.clientX - width - 22;
    if (!isTouch && y < 8) y = event.clientY + 18;
    setCatPosition(x, y);
    playCatAnimation("is-following", 520);
  }

  function lookAtPointer(event) {
    const bounds = friendlyCat.getBoundingClientRect();
    const lookX = Math.max(-2.5, Math.min(2.5, ((event.clientX - bounds.left - bounds.width / 2) / bounds.width) * 3));
    const lookY = Math.max(-2, Math.min(2, ((event.clientY - bounds.top - bounds.height / 2) / bounds.height) * 2));
    friendlyCat.style.setProperty("--look-x", `${lookX}px`);
    friendlyCat.style.setProperty("--look-y", `${lookY}px`);
  }

  function followTouch(event) {
    const touch = event.touches[0] || event.changedTouches[0];
    if (!touch) return;
    friendlyCat.classList.add("is-touching");
    lookAtPointer(touch);
    followPointer(touch, true);
    window.clearTimeout(catTouchTimer);
    catTouchTimer = window.setTimeout(() => friendlyCat.classList.remove("is-touching"), 320);
  }

  setCatPosition(catX, catY);
  showCatMessage("Hi! I’m Antropi 🐾", 4500);

  window.addEventListener("pointermove", (event) => {
    lookAtPointer(event);
    const isTouch = event.pointerType === "touch";
    if (isTouch) friendlyCat.classList.add("is-touching");
    followPointer(event, isTouch);
  }, { passive: true });

  window.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch") return;
    followPointer(event);
    playCatAnimation("is-licking", 1800);
    showCatMessage("A little lick! 😽");
  }, { passive: true });

  document.addEventListener("touchstart", (event) => {
    followTouch(event);
    playCatAnimation("is-licking", 1800);
    showCatMessage("A little lick! 😽");
  }, { passive: true, capture: true });
  document.addEventListener("touchmove", followTouch, { passive: true, capture: true });
  document.addEventListener("touchend", () => {
    window.clearTimeout(catTouchTimer);
    catTouchTimer = window.setTimeout(() => friendlyCat.classList.remove("is-touching"), 220);
  }, { passive: true, capture: true });
  document.addEventListener("touchcancel", () => {
    window.clearTimeout(catTouchTimer);
    catTouchTimer = window.setTimeout(() => friendlyCat.classList.remove("is-touching"), 220);
  }, { passive: true, capture: true });

  window.addEventListener("resize", () => setCatPosition(catX, catY));

  window.addEventListener("scroll", () => {
    playCatAnimation("is-scrolling", 1100);

    if (Date.now() - lastCatScrollGreeting > 7000) {
      showCatMessage("Hi again! 👋");
      lastCatScrollGreeting = Date.now();
    }
  }, { passive: true });

  friendlyCat.addEventListener("click", (event) => {
    if (event.detail !== 0) return;
    playCatAnimation("is-licking", 1800);
    showCatMessage("Pet me! 🐾");
  });
}

const year = document.querySelector("#current-year");
if (year) year.textContent = String(new Date().getFullYear());
