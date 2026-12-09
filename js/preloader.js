const sitePreloader = document.getElementById("site-preloader");
const preloaderProgress = document.getElementById("preloader-progress");
const heroCardContainer = document.getElementById("hero-card-container");
const preloaderDuration = Number.parseFloat(
  getComputedStyle(sitePreloader).getPropertyValue("--preloader-duration"),
);
sitePreloader.classList.add("is-animating");
heroCardContainer.classList.add("hero-chips-pending");
const preloaderStart = performance.now();
let pageLoaded = document.readyState === "complete";
let preloaderAnimationComplete = false;

function revealHeroChips() {
  heroCardContainer.classList.remove("hero-chips-pending");
  heroCardContainer.classList.add("hero-chips-revealed");
}

function updatePreloader(now) {
  const progress = Math.max(
    0,
    Math.min((now - preloaderStart) / preloaderDuration, 1),
  );
  const percentage = Math.floor(progress * 100);
  preloaderProgress.textContent = `${percentage}%`;
  preloaderProgress.setAttribute("aria-label", `Loading ${percentage}%`);

  if (progress < 1) {
    requestAnimationFrame(updatePreloader);
    return;
  }

  preloaderProgress.textContent = "100%";
  preloaderAnimationComplete = true;
  dismissPreloaderWhenReady();
}

function dismissPreloaderWhenReady() {
  if (!pageLoaded || !preloaderAnimationComplete) return;

  sitePreloader.classList.add("is-dismissed");
  window.setTimeout(() => {
    sitePreloader.remove();
    revealHeroChips();
  }, 500);
}

if (!pageLoaded) {
  window.addEventListener(
    "load",
    () => {
      pageLoaded = true;
      dismissPreloaderWhenReady();
    },
    { once: true },
  );
}

requestAnimationFrame(updatePreloader);
