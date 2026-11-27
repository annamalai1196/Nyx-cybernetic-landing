
"use strict";

// NEXORA — Interactive website controls

document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const menuToggle = document.getElementById("menuToggle");
  const navigation = document.getElementById("navigation");
  const motionToggle = document.getElementById("motionToggle");
  const launchButton = document.getElementById("launchButton");
  const modal = document.getElementById("launchModal");
  const closeModalButton = document.getElementById("closeModal");
  const modalExplore = document.getElementById("modalExplore");
  const labButton = document.getElementById("labButton");
  const labStage = document.getElementById("labStage");
  const contactForm = document.getElementById("contactForm");
  const interestSelect = document.getElementById("interest");
  const toast = document.getElementById("toast");
  const heroArt = document.getElementById("heroArt");
  const cursorGlow = document.querySelector(".cursor-glow");

  let toastTimer;
  let atmosphereChanged = false;
  let motionPaused = false;

  // Display short notifications.
  function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2800);
  }

  // Mobile navigation.
  function closeNavigation() {
    navigation.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  }

  menuToggle.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation" : "Open navigation"
    );
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNavigation);
  });

  // Launch modal.
  function openModal() {
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    body.classList.add("modal-open");
    closeModalButton.focus();
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    body.classList.remove("modal-open");
    launchButton.focus();
  }

  launchButton.addEventListener("click", openModal);
  closeModalButton.addEventListener("click", closeModal);

  modal.querySelectorAll("[data-close-modal]").forEach((element) => {
    element.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("open")) {
      closeModal();
    }
  });

  modalExplore.addEventListener("click", () => {
    closeModal();
    document.getElementById("systems").scrollIntoView({
      behavior: "smooth"
    });
  });

  // Pause or resume the website's CSS animations.
  motionToggle.addEventListener("click", () => {
    motionPaused = !motionPaused;
    body.classList.toggle("motion-paused", motionPaused);

    motionToggle.setAttribute("aria-pressed", String(motionPaused));
    motionToggle.textContent = motionPaused
      ? "▶ RESUME MOTION"
      : "Ⅱ PAUSE MOTION";

    showToast(
      motionPaused
        ? "Motion paused."
        : "Motion systems reactivated."
    );
  });

  // Change the visual lab's atmosphere.
  labButton.addEventListener("click", () => {
    atmosphereChanged = !atmosphereChanged;
    labStage.classList.toggle("atmosphere-two", atmosphereChanged);

    labButton.textContent = atmosphereChanged
      ? "Restore original atmosphere ↗"
      : "Change the atmosphere ↗";

    showToast(
      atmosphereChanged
        ? "Atmosphere changed: violet spectrum."
        : "Original cyan spectrum restored."
    );
  });

  // Feature cards preselect the relevant contact topic.
  document.querySelectorAll(".inspect-button").forEach((button) => {
    button.addEventListener("click", () => {
      const topic = button.dataset.topic;
      const matchingOption = Array.from(interestSelect.options).find(
        (option) => option.textContent.trim() === topic
      );

      if (matchingOption) {
        interestSelect.value = matchingOption.value;
      }

      document.getElementById("contact").scrollIntoView({
        behavior: "smooth"
      });

      showToast(`${topic} selected. Tell us about your idea.`);
    });
  });

  // Cursor glow and gentle hero parallax on mouse devices.
  if (window.matchMedia("(pointer: fine)").matches) {
    document.addEventListener("pointermove", (event) => {
      if (cursorGlow) {
        cursorGlow.style.left = `${event.clientX}px`;
        cursorGlow.style.top = `${event.clientY}px`;
      }

      if (heroArt && !motionPaused) {
        const rect = heroArt.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const rotateY = ((event.clientX - centerX) / rect.width) * 5;
        const rotateX = ((centerY - event.clientY) / rect.height) * 5;

        heroArt.style.transform =
          `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      }
    });

    heroArt.addEventListener("pointerleave", () => {
      heroArt.style.transform = "";
    });
  }

  // Reveal elements as they enter the viewport.
  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealElements.forEach((element) => revealObserver.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add("visible"));
  }

  // Highlight the current navigation section while scrolling.
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-link");

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navLinks.forEach((link) => {
              link.classList.toggle(
                "active",
                link.getAttribute("href") === `#${entry.target.id}`
              );
            });
          }
        });
      },
      {
        rootMargin: "-25% 0px -60% 0px"
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  // Automatically update the copyright year.
  document.getElementById("currentYear").textContent =
    new Date().getFullYear();

  // Validate the form and prepare an email draft.
  // Replace the placeholder address with your actual recipient email.
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!contactForm.reportValidity()) {
      return;
    }

    const formData = new FormData(contactForm);
    const name = String(formData.get("name")).trim();
    const email = String(formData.get("email")).trim();
    const interest = String(formData.get("interest")).trim();
    const message = String(formData.get("message")).trim();

    const subject = encodeURIComponent(`NEXORA enquiry: ${interest}`);
    const bodyText = encodeURIComponent(
      `Name: ${name}\n` +
      `Email: ${email}\n` +
      `Area of interest: ${interest}\n\n` +
      `Message:\n${message}`
    );

    // This opens the visitor's default email application.
    // Change hello@example.com to the real recipient address.
    const recipient = "hello@example.com";
    const mailtoURL =
      `mailto:${recipient}?subject=${subject}&body=${bodyText}`;

    showToast("Preparing your email draft...");

    window.location.href = mailtoURL;
  });

  console.log("NEXORA initialized successfully.");
});
