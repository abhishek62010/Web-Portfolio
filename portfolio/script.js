// Hero typewriter: sequence the name first, then the role; keep full text for reduced motion.
const typewriterTargets = Array.from(document.querySelectorAll("[data-typewriter]"));
const typewriterReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (typewriterTargets.length && !typewriterReducedMotion) {
  let targetIndex = 0;
  let characterIndex = 0;
  typewriterTargets.forEach((target) => {
    target.textContent = "";
  });

  function typeNextCharacter() {
    const target = typewriterTargets[targetIndex];
    if (!target) return;

    const text = target.dataset.typewriter;
    if (characterIndex < text.length) {
      target.textContent += text[characterIndex];
      characterIndex += 1;
      const delay = target.classList.contains("hero-role-typed") ? 34 : 78;
      window.setTimeout(typeNextCharacter, delay);
      return;
    }

    targetIndex += 1;
    characterIndex = 0;
    if (targetIndex < typewriterTargets.length) {
      window.setTimeout(typeNextCharacter, 130);
    }
  }

  window.setTimeout(typeNextCharacter, 350);
}

// Custom pointer cursor: each section sets its own accent color and icon in index.html.
const cursor = document.querySelector(".cursor-dot");

function updateCursorTarget(target) {
  if (!(target instanceof Element)) return;

  const section = target.closest("[data-cursor-color]");
  cursor.style.setProperty("--cursor-accent", section ? section.dataset.cursorColor : "#ffc857");
  cursor.dataset.icon = section ? section.dataset.cursorIcon : "✦";
  cursor.classList.toggle("is-section-hovering", Boolean(section));
  cursor.classList.toggle("is-hovering", Boolean(target.closest("a, button, input, textarea, select")));
}

if (cursor && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  let pointerPosition = null;

  window.addEventListener("pointermove", (event) => {
    pointerPosition = { x: event.clientX, y: event.clientY };
    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;
    cursor.classList.add("is-visible");
    updateCursorTarget(document.elementFromPoint(event.clientX, event.clientY));
  });

  window.addEventListener("scroll", () => {
    if (!pointerPosition) return;
    updateCursorTarget(document.elementFromPoint(pointerPosition.x, pointerPosition.y));
  }, { passive: true });

  window.addEventListener("pointerout", (event) => {
    if (event.relatedTarget) return;
    cursor.classList.remove("is-visible", "is-hovering", "is-section-hovering");
  });
}

// Scroll road: keep the stop nearest the viewport's reading line highlighted.
const roadStops = Array.from(document.querySelectorAll(".road-stop"));
const roadSections = roadStops.map((stop) => document.querySelector(stop.getAttribute("href")));

function updateRoadStop() {
  const readingLine = window.innerHeight * 0.48;
  let activeIndex = 0;

  roadSections.forEach((section, index) => {
    if (section && section.getBoundingClientRect().top <= readingLine) activeIndex = index;
  });

  roadStops.forEach((stop, index) => {
    const isActive = index === activeIndex;
    stop.classList.toggle("is-active", isActive);
    if (isActive) {
      stop.setAttribute("aria-current", "location");
    } else {
      stop.removeAttribute("aria-current");
    }
  });
}

window.addEventListener("scroll", updateRoadStop, { passive: true });
window.addEventListener("resize", updateRoadStop);
updateRoadStop();

// Reveal skill and repository content in alternating directions as it enters the viewport.
const skillRevealItems = Array.from(document.querySelectorAll(".skill-category"));
const featuredRevealItems = Array.from(document.querySelectorAll(".project-feature"));
const repositoryRevealItems = Array.from(document.querySelectorAll(".project-card"));
const revealItems = [...skillRevealItems, ...featuredRevealItems, ...repositoryRevealItems];
const revealDirections = ["left", "down", "right"];
const revealReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (revealItems.length && !revealReducedMotion && "IntersectionObserver" in window) {
  skillRevealItems.forEach((item, index) => {
    item.dataset.reveal = revealDirections[index % revealDirections.length];
    item.style.setProperty("--reveal-delay", `${index * 110}ms`);
  });
  featuredRevealItems.forEach((item, index) => {
    item.dataset.reveal = index % 2 === 0 ? "left" : "right";
    item.style.setProperty("--reveal-delay", `${index * 140}ms`);
  });
  repositoryRevealItems.forEach((item, index) => {
    item.dataset.reveal = revealDirections[index % revealDirections.length];
    item.style.setProperty("--reveal-delay", `${(index % 4) * 55}ms`);
  });

  document.body.classList.add("reveal-ready");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });

  revealItems.forEach((item) => revealObserver.observe(item));
}

// Hero rollout counter: edit data-count-to in index.html to change the animated range.
const rolloutMetrics = Array.from(document.querySelectorAll(".experience-impact"));

if (rolloutMetrics.length && !revealReducedMotion && "IntersectionObserver" in window) {
  const activeRollouts = new WeakMap();

  rolloutMetrics.forEach((metric) => {
    metric.querySelectorAll("[data-count-to]").forEach((counter) => {
      counter.textContent = "1";
    });
  });

  const rolloutObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const metric = entry.target;
      const counters = Array.from(metric.querySelectorAll("[data-count-to]"));

      if (!entry.isIntersecting) {
        const animation = activeRollouts.get(metric);
        if (!animation) return;
        animation.frames.forEach((frame) => window.cancelAnimationFrame(frame));
        activeRollouts.delete(metric);
        metric.classList.remove("is-counting");
        counters.forEach((counter) => {
          counter.textContent = "1";
        });
        return;
      }

      if (activeRollouts.has(metric)) return;
      const animation = { frames: new Map() };
      activeRollouts.set(metric, animation);
      metric.classList.add("is-counting");

      counters.forEach((counter) => {
        const target = Number(counter.dataset.countTo);
        const startTime = performance.now();
        const duration = 2200;

        function updateCount(currentTime) {
          animation.frames.delete(counter);
          if (activeRollouts.get(metric) !== animation) return;

          const progress = Math.min((currentTime - startTime) / duration, 1);
          const easedProgress = 1 - (1 - progress) ** 3;
          counter.textContent = Math.round(1 + (target - 1) * easedProgress).toLocaleString();
          if (progress < 1) {
            animation.frames.set(counter, window.requestAnimationFrame(updateCount));
          } else if (Array.from(animation.frames.keys()).length === 0) {
            metric.classList.remove("is-counting");
          }
        }

        animation.frames.set(counter, window.requestAnimationFrame(updateCount));
      });
    });
  }, { threshold: 0.35 });

  rolloutMetrics.forEach((metric) => rolloutObserver.observe(metric));
}

// Certificate carousel: arrow controls, pause behavior, and automatic scrolling.
const certificateWindow = document.querySelector(".certificate-window");
const certificateTrack = document.querySelector("#certificate-track");
const certificateCards = document.querySelectorAll(".certificate-preview");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let carouselPaused = false;

function moveCertificates(direction) {
  certificateWindow.scrollBy({
    left: direction * 277,
    behavior: reducedMotion ? "auto" : "smooth",
  });
}

document.querySelectorAll(".slider-button").forEach((button) => {
  button.addEventListener("click", () => {
    moveCertificates(Number(button.dataset.direction));
  });
});

certificateWindow.addEventListener("pointerenter", () => {
  carouselPaused = true;
});
certificateWindow.addEventListener("pointerleave", () => {
  carouselPaused = false;
});
certificateWindow.addEventListener("focusin", () => {
  carouselPaused = true;
});
certificateWindow.addEventListener("focusout", (event) => {
  if (!certificateWindow.contains(event.relatedTarget)) carouselPaused = false;
});

if (!reducedMotion) {
  window.setInterval(() => {
    if (carouselPaused || document.hidden) return;
    const atEnd = certificateWindow.scrollLeft + certificateWindow.clientWidth >= certificateTrack.scrollWidth - 8;
    if (atEnd) {
      certificateWindow.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      moveCertificates(1);
    }
  }, 3200);
}

// Certificate preview dialog: load the selected PDF and release it on close.
const certificateDialog = document.querySelector(".certificate-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogSubtitle = document.querySelector("#dialog-subtitle");
const dialogPdf = document.querySelector("#dialog-pdf");
const dialogOpenLink = document.querySelector("#dialog-open-link");

certificateCards.forEach((card) => {
  card.addEventListener("click", () => {
    const file = card.dataset.file;
    dialogTitle.textContent = card.dataset.title;
    dialogSubtitle.textContent = card.dataset.subtitle;
    dialogPdf.src = file;
    dialogOpenLink.href = file;
    certificateDialog.showModal();
  });
});

document.querySelector(".dialog-close").addEventListener("click", () => {
  certificateDialog.close();
});

certificateDialog.addEventListener("click", (event) => {
  if (event.target === certificateDialog) certificateDialog.close();
});

certificateDialog.addEventListener("close", () => {
  dialogPdf.src = "about:blank";
});

// Contact form: create a prefilled email draft in the visitor's mail app.
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const contactAddress = "abhishekkr62010@gmail.com";

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(contactForm);
  const name = formData.get("name").toString().trim();
  const email = formData.get("email").toString().trim();
  const message = formData.get("message").toString().trim();
  const subject = encodeURIComponent(`Portfolio message from ${name}`);
  const body = encodeURIComponent(`From: ${name}\nEmail: ${email}\n\n${message}`);

  window.location.href = `mailto:${contactAddress}?subject=${subject}&body=${body}`;
  formStatus.textContent = "Your email app should open with a message draft. You can also email me directly at " + contactAddress + ".";
});

// Keep the footer year current.
document.querySelector("#current-year").textContent = new Date().getFullYear();
