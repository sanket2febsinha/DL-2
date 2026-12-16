(function () {
  function initHeroSlider() {
    const $slider = window.jQuery ? window.jQuery("#heroSlider") : null;
    if (!$slider || !$slider.length || typeof $slider.slick !== "function") {
      return;
    }

    let zoomDirectionToggle = true;

    function triggerSlideZoom(slickInstance, slideIndex) {
      const $slides = window.jQuery(slickInstance.$slides);
      const $targetSlide = $slides.eq(slideIndex);
      if (!$targetSlide.length) return;

      $slides.not($targetSlide).each(function () {
        const $slide = window.jQuery(this);
        setTimeout(function () {
          if (!$slide.hasClass("slick-current")) {
            $slide.removeClass("is-zoom-in is-zoom-out");
          }
        }, 950);
      });

      $targetSlide.removeClass("is-zoom-in is-zoom-out");
      void $targetSlide[0].offsetWidth;
      $targetSlide.addClass(
        zoomDirectionToggle ? "is-zoom-in" : "is-zoom-out",
      );
      zoomDirectionToggle = !zoomDirectionToggle;
    }

    const prevArrowHTML = `
      <button type="button" class="custom-slick-arrow custom-slick-prev" aria-label="Previous Slide">
        <i class="fa-solid fa-chevron-left" aria-hidden="true"></i>
      </button>
    `;
    const nextArrowHTML = `
      <button type="button" class="custom-slick-arrow custom-slick-next" aria-label="Next Slide">
        <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
      </button>
    `;

    $slider.on("init", function (event, slick) {
      triggerSlideZoom(slick, 0);
    });
    $slider.on("beforeChange", function (event, slick, currentSlide, nextSlide) {
      triggerSlideZoom(slick, nextSlide);
    });

    try {
      $slider.slick({
        dots: false,
        arrows: true,
        prevArrow: prevArrowHTML,
        nextArrow: nextArrowHTML,
        infinite: true,
        speed: 900,
        fade: true,
        cssEase: "ease-in-out",
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 4500,
        pauseOnHover: false,
        pauseOnFocus: false,
        draggable: true,
        swipe: true,
      });
    } catch (error) {
      console.error("Error initializing Slick Slider:", error);
    }
  }

  function initSingleOpenAccordion(rootId, itemSelector, buttonSelector) {
    const root = document.getElementById(rootId);
    if (!root) return;

    const items = Array.from(root.querySelectorAll(itemSelector));
    items.forEach((item) => {
      const button = item.querySelector(buttonSelector);
      if (!button) return;

      button.addEventListener("click", () => {
        const isCurrentlyOpen = item.classList.contains("is-open");
        items.forEach((otherItem) => {
          otherItem.classList.remove("is-open");
          const otherButton = otherItem.querySelector(buttonSelector);
          if (otherButton) otherButton.setAttribute("aria-expanded", "false");
        });

        if (!isCurrentlyOpen) {
          item.classList.add("is-open");
          button.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  function initRouteTabs() {
    const desktopTabs = document.querySelectorAll(".route-tab-btn");
    const mobileTriggers = document.querySelectorAll(".mobile-accordion-trigger");
    const tabPanels = document.querySelectorAll(".route-panel");
    if (!desktopTabs.length && !mobileTriggers.length && !tabPanels.length) {
      return;
    }

    const mobileQuery = window.matchMedia("(max-width: 767.98px)");

    function setActiveRoute(targetId) {
      desktopTabs.forEach((button) => {
        const isMatch = button.getAttribute("data-target") === targetId;
        button.classList.toggle("active", isMatch);
        button.setAttribute("aria-selected", isMatch ? "true" : "false");
      });
      mobileTriggers.forEach((button) => {
        const isMatch = button.getAttribute("data-target") === targetId;
        button.classList.toggle("active", isMatch);
        button.setAttribute("aria-expanded", isMatch ? "true" : "false");
      });
      tabPanels.forEach((panel) => {
        panel.classList.toggle("active", panel.id === targetId);
      });
    }

    desktopTabs.forEach((button) => {
      button.addEventListener("click", () => {
        setActiveRoute(button.getAttribute("data-target"));
      });
    });
    mobileTriggers.forEach((button) => {
      button.addEventListener("click", () => {
        const targetId = button.getAttribute("data-target");
        if (button.classList.contains("active")) {
          button.classList.remove("active");
          button.setAttribute("aria-expanded", "false");
          const targetPanel = document.getElementById(targetId);
          if (targetPanel) targetPanel.classList.remove("active");
        } else {
          setActiveRoute(targetId);
        }
      });
    });

    mobileQuery.addEventListener("change", (event) => {
      if (!event.matches) {
        const hasActive = Array.from(tabPanels).some((panel) =>
          panel.classList.contains("active"),
        );
        if (!hasActive && tabPanels.length) {
          setActiveRoute(tabPanels[0].id);
        }
      }
    });
  }

  function initMapLightbox() {
    const mapCards = document.querySelectorAll(".map-card");
    if (!mapCards.length) return;

    const lightbox = document.getElementById("map-lightbox");
    const lightboxImg = document.getElementById("lightboxImg");
    const lightboxFrame = document.getElementById("lightbox-image-frame");
    const lightboxHeading = document.getElementById("lightbox-heading");
    const lightboxCounter = document.getElementById("lightbox-counter");
    const lightboxCaption = document.getElementById("lightbox-caption-bar");
    const lightboxStage = document.getElementById("lightbox-stage");
    const zoomBtn = document.getElementById("lightbox-zoom-btn");
    const zoomIcon = document.getElementById("lightbox-zoom-icon");
    const zoomLabel = document.getElementById("lightbox-zoom-label");
    const closeBtn = document.getElementById("lightbox-close-btn");
    const prevBtn = document.getElementById("lightbox-prev-btn");
    const nextBtn = document.getElementById("lightbox-next-btn");
    const routeMapImg = document.getElementById("route-map-img");
    const elevationProfileImg = document.getElementById("elevation-profile-img");
    const requiredElements = [
      lightbox,
      lightboxImg,
      lightboxFrame,
      lightboxHeading,
      lightboxCounter,
      lightboxCaption,
      lightboxStage,
      zoomBtn,
      zoomIcon,
      zoomLabel,
      closeBtn,
      prevBtn,
      nextBtn,
      routeMapImg,
    ];
    if (requiredElements.some((element) => !element)) return;

    const mapItems = Array.from(mapCards).map((card, index) => {
      const staticTitle = card.getAttribute("data-lightbox-title");
      const staticCaption = card.getAttribute("data-lightbox-caption");
      const cardTitle = card
        .querySelector(".map-card-title")
        ?.textContent.replace(/\s+/g, " ")
        .trim();
      const cardMeta = card
        .querySelector(".map-card-meta")
        ?.textContent.replace(/\s+/g, " ")
        .trim();
      const cardImg = card.querySelector(".map-img");
      const fallbackImg = index === 0 ? routeMapImg : elevationProfileImg;

      return {
        title: staticTitle ?? cardTitle ?? cardImg?.alt ?? "Trek Route Map",
        caption: staticCaption ?? cardMeta ?? "",
        getSrc: () =>
          cardImg?.currentSrc ||
          cardImg?.src ||
          fallbackImg.currentSrc ||
          fallbackImg.src,
      };
    });

    let currentIndex = 0;
    let isZoomed = false;
    let lastFocusedTrigger = null;

    function setZoom(zoomState) {
      isZoomed = zoomState;
      lightboxFrame.classList.toggle("zoomed", isZoomed);
      zoomIcon.className = isZoomed
        ? "fa-solid fa-magnifying-glass-minus"
        : "fa-solid fa-magnifying-glass-plus";
      zoomLabel.textContent = isZoomed ? "Reset Zoom" : "Zoom In";
    }

    function renderLightbox(index) {
      currentIndex = (index + mapItems.length) % mapItems.length;
      const item = mapItems[currentIndex];
      setZoom(false);
      lightboxImg.src = item.getSrc();
      lightboxImg.alt = item.title;
      lightboxHeading.textContent = item.title;
      lightboxCounter.textContent = `${currentIndex + 1} / ${mapItems.length}`;
      lightboxCaption.textContent = item.caption;
    }

    function openLightbox(index, triggerElement) {
      lastFocusedTrigger = triggerElement || document.activeElement;
      renderLightbox(index);
      lightbox.classList.add("open");
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove("open");
      setZoom(false);
      document.body.style.overflow = "";
      if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
        lastFocusedTrigger.focus();
      }
    }

    mapCards.forEach((card) => {
      card.addEventListener("click", () => {
        const index = parseInt(card.getAttribute("data-map-index"), 10) || 0;
        openLightbox(index, card);
      });
    });
    zoomBtn.addEventListener("click", () => setZoom(!isZoomed));
    lightboxFrame.addEventListener("click", () => setZoom(!isZoomed));
    closeBtn.addEventListener("click", closeLightbox);
    prevBtn.addEventListener("click", () => renderLightbox(currentIndex - 1));
    nextBtn.addEventListener("click", () => renderLightbox(currentIndex + 1));
    lightboxStage.addEventListener("click", (event) => {
      if (event.target === lightboxStage) closeLightbox();
    });
    document.addEventListener("keydown", (event) => {
      if (!lightbox.classList.contains("open")) return;
      if (event.key === "Escape") {
        closeLightbox();
      } else if (event.key === "ArrowLeft") {
        renderLightbox(currentIndex - 1);
      } else if (event.key === "ArrowRight") {
        renderLightbox(currentIndex + 1);
      }
    });
  }

  function initPageScripts() {
    initHeroSlider();
    initSingleOpenAccordion(
      "markhaTrekAccordion",
      ".trek-accordion-item",
      ".trek-accordion-trigger",
    );
    initRouteTabs();
    initMapLightbox();
    initSingleOpenAccordion("faqAccordion", ".faq-item", ".faq-question-btn");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPageScripts, {
      once: true,
    });
  } else {
    initPageScripts();
  }
})();
