const slidesData = [
  {
    id: 1,
    location: "Lake Como, Italy",
    title: "Villa Balbiano Sanctuary",
    description:
      "Sixteenth-century Italian grandeur overlooking the tranquil waters of Lake Como, framed by manicured cypress gardens and timeless neoclassical marble.",
    image: "images/hero1.jpg",
    fallback: "images/hero1.jpg",
  },
  {
    id: 2,
    location: "Amangiri, Utah",
    title: "Desert Monolith Pavilion",
    description:
      "Minimalist concrete and natural stone architecture seamlessly carved into the ancient crimson canyons of the American Southwest.",
    image: "images/hero2.jpg",
    fallback: "images/hero2.jpg",
  },
  {
    id: 3,
    location: "Santorini, Greece",
    title: "Caldera Infinity Horizon",
    description:
      "Sculpted whitewashed terraces suspended high above the Aegean Sea, where golden hour light melts into private cliffside waters.",
    image: "images/hero3.jpg",
    fallback: "images/hero3.jpg",
  },
  {
    id: 4,
    location: "Zermatt, Switzerland",
    title: "Alpine Timber & Glass Chalet",
    description:
      "Warm reclaimed larch wood meets floor-to-ceiling panoramic glass, offering unobstructed views of snow-dusted Matterhorn peaks.",
    image: "images/hero4.jpg",
    fallback: "images/hero4.jpg",
  },
  {
    id: 5,
    location: "Kyoto, Japan",
    title: "Arashiyama Zen Courtyard",
    description:
      "Serene cedar pavilions surrounded by raked gravel gardens, moss-covered stones, and tranquil koi ponds steeped in centuries of tradition.",
    image: "images/hero5.jpg",
    fallback: "images/hero5.jpg",
  },
];

const state = {
  currentIndex: 0,
  isPlaying: true,
  slideDuration: 6500,
  progress: 0,
  lastTimestamp: null,
  animationFrameId: null,
  touchStartX: 0,
  touchEndX: 0,
};

const slidesWrapper = document.getElementById("slides-wrapper");
const thumbnailsContainer = document.getElementById("thumbnails-container");
const currentIndexEl = document.getElementById("current-index");
const totalSlidesEl = document.getElementById("total-slides");
const slideLocationEl = document.getElementById("slide-location");
const slideTitleEl = document.getElementById("slide-title");
const slideDescEl = document.getElementById("slide-desc");
const captionContainer = document.getElementById("caption-container");
const progressBar = document.getElementById("progress-bar");
const autoplayBtn = document.getElementById("autoplay-btn");
const autoplayIcon = document.getElementById("autoplay-icon");
const fullscreenBtn = document.getElementById("fullscreen-btn");
const fullscreenIcon = document.getElementById("fullscreen-icon");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const dockPrevBtn = document.getElementById("dock-prev-btn");
const dockNextBtn = document.getElementById("dock-next-btn");
const toastMsg = document.getElementById("toast-msg");

function initSlideshow() {
  try {
    if (!slidesWrapper || !thumbnailsContainer || !prevBtn || !nextBtn) {
      console.error("Gallery elements are missing from the page.");
      return;
    }

    totalSlidesEl.textContent = String(slidesData.length).padStart(2, "0");

    slidesData.forEach((slide, index) => {
      const slideEl = document.createElement("div");
      slideEl.className = `slide-item position-absolute top-0 start-0 w-100 h-100 ${index === 0 ? "opacity-100 z-1" : "opacity-0 z-0"}`;
      slideEl.dataset.index = index;

      const imgEl = document.createElement("img");
      imgEl.src = slide.image;
      imgEl.alt = slide.title;
      imgEl.onerror = function () {
        this.onerror = null;
        this.src = slide.fallback;
      };
      imgEl.className = `w-100 h-100 ${index === 0 ? "slide-zoom-active" : "slide-zoom-reset"}`;

      slideEl.appendChild(imgEl);
      slidesWrapper.appendChild(slideEl);

      const thumbBtn = document.createElement("button");
      thumbBtn.ariaLabel = `View ${slide.title}`;
      thumbBtn.className = `thumb-item ${index === 0 ? "active" : ""}`;
      thumbBtn.dataset.index = index;

      const thumbImg = document.createElement("img");
      thumbImg.src = slide.image;
      thumbImg.alt = `Thumbnail for ${slide.title}`;
      thumbImg.onerror = function () {
        this.onerror = null;
        this.src = slide.fallback;
      };
      thumbImg.className = "w-100 h-100 object-fit-cover";

      thumbBtn.appendChild(thumbImg);
      thumbBtn.addEventListener("click", () => goToSlide(index));
      thumbnailsContainer.appendChild(thumbBtn);
    });

    bindEvents();
    startProgressLoop();
  } catch (error) {
    console.error("Error initializing luxury slideshow:", error);
  }
}

function goToSlide(newIndex) {
  if (newIndex < 0) {
    newIndex = slidesData.length - 1;
  } else if (newIndex >= slidesData.length) {
    newIndex = 0;
  }

  if (newIndex === state.currentIndex) return;

  const slides = document.querySelectorAll(".slide-item");
  const thumbs = document.querySelectorAll(".thumb-item");

  const prevSlide = slides[state.currentIndex];
  const prevImg = prevSlide.querySelector("img");
  prevSlide.classList.remove("opacity-100", "z-1");
  prevSlide.classList.add("opacity-0", "z-0");
  prevImg.classList.remove("slide-zoom-active");
  prevImg.classList.add("slide-zoom-reset");

  thumbs[state.currentIndex].classList.remove("active");
  thumbs[newIndex].classList.add("active");
  const thumbRect = thumbs[newIndex].getBoundingClientRect();
  const railRect = thumbnailsContainer.getBoundingClientRect();
  const targetScrollLeft =
    thumbnailsContainer.scrollLeft +
    thumbRect.left -
    railRect.left -
    (thumbnailsContainer.clientWidth - thumbRect.width) / 2;
  thumbnailsContainer.scrollTo({
    left: Math.max(
      0,
      Math.min(
        targetScrollLeft,
        thumbnailsContainer.scrollWidth - thumbnailsContainer.clientWidth,
      ),
    ),
    behavior: "smooth",
  });

  const nextSlide = slides[newIndex];
  const nextImg = nextSlide.querySelector("img");
  nextSlide.classList.remove("opacity-0", "z-0");
  nextSlide.classList.add("opacity-100", "z-1");

  requestAnimationFrame(() => {
    nextImg.classList.remove("slide-zoom-reset");
    nextImg.classList.add("slide-zoom-active");
  });

  captionContainer.classList.remove("caption-visible");
  captionContainer.classList.add("caption-hidden");

  setTimeout(() => {
    const data = slidesData[newIndex];
    slideLocationEl.textContent = data.location;
    slideTitleEl.textContent = data.title;
    slideDescEl.textContent = data.description;
    currentIndexEl.textContent = String(newIndex + 1).padStart(2, "0");

    captionContainer.classList.remove("caption-hidden");
    captionContainer.classList.add("caption-visible");
  }, 300);

  state.currentIndex = newIndex;
  state.progress = 0;
  state.lastTimestamp = performance.now();
  progressBar.style.width = "0%";
}

function startProgressLoop() {
  state.lastTimestamp = performance.now();

  function step(timestamp) {
    if (state.isPlaying) {
      const delta = timestamp - state.lastTimestamp;
      state.progress += delta;

      const percentage = Math.min(
        (state.progress / state.slideDuration) * 100,
        100,
      );
      progressBar.style.width = `${percentage}%`;

      if (state.progress >= state.slideDuration) {
        goToSlide(state.currentIndex + 1);
      }
    }
    state.lastTimestamp = timestamp;
    state.animationFrameId = requestAnimationFrame(step);
  }

  state.animationFrameId = requestAnimationFrame(step);
}

function toggleAutoplay() {
  state.isPlaying = !state.isPlaying;
  state.lastTimestamp = performance.now();

  autoplayIcon.classList.toggle("fa-pause", state.isPlaying);
  autoplayIcon.classList.toggle("fa-play", !state.isPlaying);

  showToast(state.isPlaying ? "Slideshow Resumed" : "Slideshow Paused");
}

function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {
        showToast("Fullscreen unavailable in embedded view");
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  } catch (err) {
    showToast("Fullscreen mode not supported");
  }
}

let toastTimeout;
function showToast(message) {
  if (!toastMsg) return;

  toastMsg.textContent = message;
  toastMsg.classList.add("show");

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toastMsg.classList.remove("show");
  }, 2000);
}

function bindEvents() {
  prevBtn.addEventListener("click", () => goToSlide(state.currentIndex - 1));
  nextBtn.addEventListener("click", () => goToSlide(state.currentIndex + 1));
  dockPrevBtn.addEventListener("click", () =>
    goToSlide(state.currentIndex - 1),
  );
  dockNextBtn.addEventListener("click", () =>
    goToSlide(state.currentIndex + 1),
  );
  autoplayBtn.addEventListener("click", toggleAutoplay);
  fullscreenBtn.addEventListener("click", toggleFullscreen);

  document.addEventListener("fullscreenchange", () => {
    const isFullscreen = Boolean(document.fullscreenElement);
    if (fullscreenIcon) {
      fullscreenIcon.classList.toggle("fa-expand", !isFullscreen);
      fullscreenIcon.classList.toggle("fa-compress", isFullscreen);
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      goToSlide(state.currentIndex + 1);
    } else if (e.key === "ArrowLeft") {
      goToSlide(state.currentIndex - 1);
    } else if (e.key === " ") {
      e.preventDefault();
      toggleAutoplay();
    }
  });

  const container = document.getElementById("slideshow-container");
  container.addEventListener(
    "touchstart",
    (e) => {
      state.touchStartX = e.changedTouches[0].screenX;
    },
    { passive: true },
  );

  container.addEventListener(
    "touchend",
    (e) => {
      state.touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    },
    { passive: true },
  );
}

function handleSwipe() {
  const swipeThreshold = 50;
  const diff = state.touchStartX - state.touchEndX;

  if (Math.abs(diff) > swipeThreshold) {
    if (diff > 0) {
      goToSlide(state.currentIndex + 1);
    } else {
      goToSlide(state.currentIndex - 1);
    }
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSlideshow);
} else {
  initSlideshow();
}
