(function () {
  "use strict";

  var targetWindow =
    window.parent && window.parent !== window ? window.parent : window;
  var targetDocument = targetWindow.document;
  var slideImages = [
    {
      src: "assets/photos/hero-home.jpeg",
      alt: "An airplane taking off at sunrise beyond an airport terminal window",
      caption: "Support at every step",
    },
    {
      src: "assets/photos/hero-home.jpg",
      alt: "A student carrying books in front of international city landmarks",
      caption: "Admissions guidance that fits your goals",
    },
    {
      src: "assets/photos/hero-home-collage.png",
      alt: "A collage of study-abroad campuses, students, landmarks, and travel items",
      caption: "Study destinations across four continents",
    },
  ];
  var slideInterval = 4000;
  var transitionDuration = 900;

  function initializeHeroSlider() {
    var image = targetDocument.querySelector(
      'section .swiper-slide img[src*="hero-home.jpeg"]',
    );
    if (!image) {
      console.error("[hero-home-slider] Could not find the homepage hero image.");
      return;
    }

    var hero = image.closest("section");
    if (!hero || hero.dataset.heroHomeSliderReady === "true") return;

    var imageLayer = image.parentElement;
    var shade = image.closest(".swiper-slide").querySelector(".bg-gradient-to-r");
    if (!imageLayer) {
      console.error("[hero-home-slider] The homepage hero image has no image layer.");
      return;
    }

    hero.classList.add("hero-home-carousel");
    hero.dataset.heroHomeSliderReady = "true";
    hero.setAttribute("aria-roledescription", "carousel");
    hero.setAttribute("aria-label", "Homepage images");
    imageLayer.classList.add("hero-home-image-layer");
    if (shade) shade.classList.add("hero-home-slider-shade");
    image.classList.add("hero-home-slide-image");
    image.alt = slideImages[0].alt;
    image.removeAttribute("srcset");
    image.setAttribute("loading", "eager");
    image.style.opacity = "1";
    image.style.zIndex = "1";
    image.style.animation = "none";

    var currentImage = image;
    var currentIndex = 0;
    var transitionTimer = 0;
    var timer = 0;
    var isTransitioning = false;
    var controlsFocused = false;
    var hovering = false;
    var prefersReducedMotion =
      targetWindow.matchMedia &&
      targetWindow.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var isPlaying = !prefersReducedMotion;
    hero.dataset.heroHomeActiveSlide = "1";

    var captionHost = hero.querySelector(".max-w-3xl");
    var caption = null;
    if (captionHost) {
      caption = targetDocument.createElement("div");
      caption.className = "hero-slide-caption";
      caption.textContent = slideImages[0].caption;
      captionHost.appendChild(caption);
    }

    function setCaption(index) {
      if (!caption) return;
      if (prefersReducedMotion) {
        caption.textContent = slideImages[index].caption;
        return;
      }
      caption.classList.add("is-changing");
      targetWindow.setTimeout(function () {
        caption.textContent = slideImages[index].caption;
        caption.classList.remove("is-changing");
      }, 200);
    }

    function clearTimer() {
      if (timer) {
        targetWindow.clearTimeout(timer);
        timer = 0;
      }
    }

    function scheduleNext() {
      clearTimer();
      if (
        !isPlaying ||
        prefersReducedMotion ||
        targetDocument.hidden ||
        controlsFocused ||
        hovering ||
        isTransitioning
      ) {
        return;
      }

      timer = targetWindow.setTimeout(function () {
        showSlide((currentIndex + 1) % slideImages.length);
      }, slideInterval);
    }

    function showSlide(nextIndex) {
      nextIndex = (nextIndex + slideImages.length) % slideImages.length;
      clearTimer();
      if (isTransitioning) return;
      if (nextIndex === currentIndex) {
        scheduleNext();
        return;
      }

      isTransitioning = true;

      var direction =
        (nextIndex - currentIndex + slideImages.length) % slideImages.length ===
        1
          ? 1
          : -1;
      var incoming = currentImage.cloneNode(false);
      incoming.classList.add("hero-home-slide-image");
      if (nextIndex === 2) {
        incoming.classList.add("hero-home-slide-image--collage");
      } else {
        incoming.classList.remove("hero-home-slide-image--collage");
      }
      incoming.alt = slideImages[nextIndex].alt;
      incoming.removeAttribute("srcset");
      incoming.setAttribute("aria-hidden", "true");
      incoming.style.transition = "none";
      incoming.style.opacity = "0";
      incoming.style.zIndex = "2";
      incoming.style.animation = "none";
      incoming.style.transform = "none";

      var started = false;
      function failToLoad() {
        if (started) return;
        started = true;
        console.error(
          "[hero-home-slider] Could not load " + slideImages[nextIndex].src,
        );
        incoming.remove();
        isTransitioning = false;
        scheduleNext();
      }

      function beginTransition() {
        if (started || !incoming.naturalWidth) return;
        started = true;
        setCaption(nextIndex);
        imageLayer.appendChild(incoming);

        if (prefersReducedMotion) {
          currentImage.remove();
          incoming.style.transition = "none";
          incoming.style.opacity = "1";
          incoming.style.zIndex = "";
          incoming.removeAttribute("aria-hidden");
          currentImage = incoming;
          currentIndex = nextIndex;
          hero.dataset.heroHomeActiveSlide = String(currentIndex + 1);
          isTransitioning = false;
          scheduleNext();
          return;
        }

        currentImage.style.zIndex = "1";
        currentImage.style.transition =
          "opacity " + transitionDuration + "ms cubic-bezier(0.4, 0, 0.2, 1)";
        void incoming.offsetWidth;
        incoming.style.transition =
          "opacity " + transitionDuration + "ms cubic-bezier(0.4, 0, 0.2, 1)";

        targetWindow.requestAnimationFrame(function () {
          incoming.style.opacity = "1";
          currentImage.style.opacity = "0";
        });

        transitionTimer = targetWindow.setTimeout(function () {
          currentImage.remove();
          incoming.style.opacity = "1";
          incoming.style.zIndex = "";
          incoming.style.transition = "";
          incoming.removeAttribute("aria-hidden");
          currentImage = incoming;
          currentIndex = nextIndex;
          hero.dataset.heroHomeActiveSlide = String(currentIndex + 1);
          transitionTimer = 0;
          isTransitioning = false;
          scheduleNext();
        }, transitionDuration + 80);
      }

      incoming.addEventListener("load", beginTransition, { once: true });
      incoming.addEventListener("error", failToLoad, { once: true });
      incoming.src = slideImages[nextIndex].src;
      if (incoming.complete) {
        if (incoming.naturalWidth) beginTransition();
        else failToLoad();
      }
    }


    hero.addEventListener("mouseenter", function () {
      hovering = true;
      clearTimer();
    });
    hero.addEventListener("mouseleave", function () {
      hovering = false;
      scheduleNext();
    });
    hero.addEventListener("focusin", function () {
      controlsFocused = true;
      clearTimer();
    });
    hero.addEventListener("focusout", function (event) {
      if (!hero.contains(event.relatedTarget)) {
        controlsFocused = false;
        scheduleNext();
      }
    });
    targetDocument.addEventListener("visibilitychange", scheduleNext);
    targetWindow.addEventListener(
      "pagehide",
      function () {
        clearTimer();
        if (transitionTimer) targetWindow.clearTimeout(transitionTimer);
      },
      { once: true },
    );

    scheduleNext();
  }

  if (targetDocument.readyState === "loading") {
    targetDocument.addEventListener("DOMContentLoaded", initializeHeroSlider, {
      once: true,
    });
  } else {
    initializeHeroSlider();
  }
})();
