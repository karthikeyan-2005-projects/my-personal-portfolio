/* ==========================================================================
   Karthikeyan M. — Portfolio Interactivity
   Vanilla JavaScript (no external libraries)
   ========================================================================== */

(function () {
  "use strict";

  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const siteNav = document.getElementById("site-nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const toastEl = document.getElementById("toast");

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.hidden = true;
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     Header Scroll Styling & Active Nav Link Highlighting
     ------------------------------------------------------------------------ */
  function updateHeaderState() {
    if (header) {
      header.classList.toggle("scrolled", window.scrollY > 24);
    }
  }

  window.addEventListener("scroll", updateHeaderState, { passive: true });
  updateHeaderState();

  function setActiveNav(id) {
    navLinks.forEach(function (link) {
      const target = link.getAttribute("href");
      link.classList.toggle("active", target === "#" + id);
    });
  }

  if ("IntersectionObserver" in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-40% 0px -50% 0px",
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function closeMenu() {
    if (!siteNav || !navToggle) return;
    siteNav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation menu");
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      const isOpen = siteNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
      );
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", function (event) {
      if (
        siteNav.classList.contains("open") &&
        !siteNav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     Subtle Neural Network Canvas in Hero Profile Card
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById("neural-canvas");
  if (canvas && canvas.getContext && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;

    const nodes = Array.from({ length: 18 }, function (_, index) {
      return {
        x: ((index * 73) % (width - 40)) + 20,
        y: ((index * 47) % (height - 40)) + 20,
        vx: (index % 2 === 0 ? 1 : -1) * (0.18 + (index % 3) * 0.08),
        vy: (index % 3 === 0 ? -1 : 1) * (0.15 + (index % 4) * 0.06),
        r: 2 + (index % 2)
      };
    });

    function drawNetwork() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;

        if (a.x < 10 || a.x > width - 10) a.vx *= -1;
        if (a.y < 10 || a.y > height - 10) a.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 105) {
            const alpha = (1 - dist / 105) * 0.28;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = "rgba(56, 189, 248, " + alpha.toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(96, 165, 250, 0.72)";
        ctx.fill();
      }

      window.requestAnimationFrame(drawNetwork);
    }

    window.requestAnimationFrame(drawNetwork);
  }

  /* ------------------------------------------------------------------------
     Skills Category Filter Tabs
     ------------------------------------------------------------------------ */
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const skillCards = Array.from(document.querySelectorAll(".skill-card"));

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const category = btn.getAttribute("data-filter");

      filterBtns.forEach(function (b) {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });

      skillCards.forEach(function (card) {
        const cardCat = card.getAttribute("data-category");
        const shouldShow = category === "all" || cardCat === category;
        card.classList.toggle("hidden-skill", !shouldShow);
      });
    });
  });

  /* ------------------------------------------------------------------------
     Project Details Modal
     ------------------------------------------------------------------------ */
  const projectData = {
    osteoporosis: {
      category: "Healthcare AI & Explainability",
      title: "Osteoporosis Risk Scoring using XAI",
      summary:
        "A machine learning decision-support project aimed at predicting osteoporosis risk while explaining which features drive each score. Designed with transparency in mind so risk insights remain understandable rather than operating as a black box.",
      highlights: [
        "Structured preprocessing and feature exploration with Python, NumPy, and Pandas.",
        "Predictive risk scoring pipeline built with Scikit-learn modeling workflows.",
        "Explainable AI (XAI) layer to highlight key factors influencing individual predictions.",
        "Focused on interpretability and clear communication of model outputs."
      ],
      tags: ["Python", "Machine Learning", "Explainable AI (XAI)", "Scikit-learn", "Pandas"]
    },
    nanoclean: {
      category: "Applied AI & Analytics",
      title: "NanoClean AI",
      summary:
        "An AI-focused initiative combining data analytics and intelligent automation to support smarter monitoring and cleaning workflows. Emphasizes clean data engineering, actionable insights, and maintainable architecture.",
      highlights: [
        "Applies data analytics and AI techniques to identify patterns and support decisions.",
        "Modular Python-based design structured for experimentation and iteration.",
        "Focuses on efficiency, reliability, and clear visualization of analytical outcomes.",
        "Explores scalable deep learning and automation concepts for real-world challenges."
      ],
      tags: ["Artificial Intelligence", "Data Analytics", "Python", "Deep Learning"]
    }
  };

  const modal = document.getElementById("project-modal");
  const modalCategory = document.getElementById("modal-category");
  const modalTitle = document.getElementById("modal-title");
  const modalSummary = document.getElementById("modal-summary");
  const modalHighlights = document.getElementById("modal-highlights");
  const modalTags = document.getElementById("modal-tags");
  const modalClose = document.getElementById("modal-close");
  const modalDismiss = document.getElementById("modal-dismiss");
  let lastFocusedEl = null;

  function openProjectModal(key) {
    const data = projectData[key];
    if (!data || !modal) return;

    lastFocusedEl = document.activeElement;
    modalCategory.textContent = data.category;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;

    modalHighlights.innerHTML = "";
    data.highlights.forEach(function (item) {
      const li = document.createElement("li");
      li.textContent = item;
      modalHighlights.appendChild(li);
    });

    modalTags.innerHTML = "";
    data.tags.forEach(function (tagText) {
      const span = document.createElement("span");
      span.className = "tag";
      span.textContent = tagText;
      modalTags.appendChild(span);
    });

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    if (modalClose) modalClose.focus();
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  document.querySelectorAll(".project-detail-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openProjectModal(btn.getAttribute("data-project"));
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeProjectModal);
  if (modalDismiss) modalDismiss.addEventListener("click", closeProjectModal);
  if (modal) {
    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        closeProjectModal();
      }
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeMenu();
      closeProjectModal();
    }
  });

  /* ------------------------------------------------------------------------
     Resume Download Feedback
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".resume-trigger").forEach(function (link) {
    link.addEventListener("click", function () {
      showToast("Downloading Karthikeyan_M_Resume.pdf...");
    });
  });

  /* ------------------------------------------------------------------------
     Copy Buttons (LinkedIn & GitHub URLs)
     ------------------------------------------------------------------------ */
  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(function () {
          showToast(successMsg);
        })
        .catch(function () {
          fallbackCopy(text, successMsg);
        });
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "absolute";
    temp.style.left = "-9999px";
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch (err) {
      showToast("Copy failed. Please copy the link manually.");
    }
    document.body.removeChild(temp);
  }

  document.querySelectorAll(".copy-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const value = btn.getAttribute("data-copy");
      if (value) {
        copyText(value, "Link copied to clipboard!");
      }
    });
  });
   
/* ------------------------------------------------------------------------
   Supabase Backend Connection
   ------------------------------------------------------------------------ */

const SUPABASE_URL = "https://ecdontdvkrvsgjwmwcoc.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_FY60JsT86PWaWLwXUhZrXg_LiLCLCjt";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);


  /* ------------------------------------------------------------------------
     Contact Form Validation & Local Confirmation
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contact-form");
  const feedbackBox = document.getElementById("form-feedback");
  const feedbackText = document.getElementById("feedback-text");
  const copyDraftBtn = document.getElementById("copy-draft-btn");
  let lastDraftMessage = "";

  const fields = {
    name: {
      input: document.getElementById("contact-name"),
      error: document.getElementById("error-name"),
      validate: function (val) {
        if (!val.trim()) return "Please enter your name.";
        if (val.trim().length < 2) return "Name should be at least 2 characters.";
        return "";
      }
    },
    email: {
      input: document.getElementById("contact-email"),
      error: document.getElementById("error-email"),
      validate: function (val) {
        if (!val.trim()) return "Please enter your email address.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim())) {
          return "Please enter a valid email address.";
        }
        return "";
      }
    },
    subject: {
      input: document.getElementById("contact-subject"),
      error: document.getElementById("error-subject"),
      validate: function (val) {
        if (!val.trim()) return "Please add a short subject.";
        return "";
      }
    },
    message: {
      input: document.getElementById("contact-message"),
      error: document.getElementById("error-message"),
      validate: function (val) {
        if (!val.trim()) return "Please write a message.";
        if (val.trim().length < 10) {
          return "Message should be at least 10 characters long.";
        }
        return "";
      }
    }
  };

  Object.keys(fields).forEach(function (key) {
    const field = fields[key];
    if (!field.input) return;
    field.input.addEventListener("input", function () {
      const msg = field.validate(field.input.value);
      field.error.textContent = msg;
      field.input.classList.toggle("invalid", Boolean(msg));
    });
  });
   
if (contactForm) {
  contactForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    let firstInvalid = null;
    let hasErrors = false;

    Object.keys(fields).forEach(function (key) {
      const field = fields[key];
      const msg = field.validate(field.input.value);

      field.error.textContent = msg;
      field.input.classList.toggle("invalid", Boolean(msg));

      if (msg) {
        hasErrors = true;
        if (!firstInvalid) firstInvalid = field.input;
      }
    });

    if (hasErrors) {
      if (firstInvalid) firstInvalid.focus();
      showToast("Please fix the highlighted fields.");
      return;
    }

    const nameVal = fields.name.input.value.trim();
    const emailVal = fields.email.input.value.trim();
    const subjectVal = fields.subject.input.value.trim();
    const messageVal = fields.message.input.value.trim();

    const submitButton = contactForm.querySelector(
      '[type="submit"]'
    );

    if (submitButton && submitButton.disabled) return;

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending...";
    }

    lastDraftMessage =
      "Subject: " + subjectVal + "\n" +
      "From: " + nameVal + " (" + emailVal + ")\n\n" +
      messageVal;

    try {
      const { error } = await supabaseClient
        .from("visitor_messages")
        .insert([
          {
            name: nameVal,
            email: emailVal,
            subject: subjectVal,
            message: messageVal
          }
        ]);

      if (error) {
        throw error;
      }

      feedbackText.textContent =
        "Thank you, " + nameVal +
        "! Your message has been successfully saved to our database. " +
        "Your submitted message: " + messageVal;

      feedbackBox.hidden = false;
      contactForm.reset();

      Object.keys(fields).forEach(function (key) {
        fields[key].error.textContent = "";
        fields[key].input.classList.remove("invalid");
      });

      showToast("Message saved successfully!");

    } catch (error) {
      console.error("Supabase error:", error);

      showToast(
        "Unable to save your message. Please try again."
      );

    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Send Message";
      }
    }
  });
}

   

 
      });

      if (hasErrors) {
        if (firstInvalid) firstInvalid.focus();
        showToast("Please fix the highlighted fields.");
        return;
      }

      const nameVal = fields.name.input.value.trim();
      const emailVal = fields.email.input.value.trim();
      const subjectVal = fields.subject.input.value.trim();
      const messageVal = fields.message.input.value.trim();

      lastDraftMessage =
        "Subject: " + subjectVal + "\n" +
        "From: " + nameVal + " (" + emailVal + ")\n\n" +
        messageVal;

      try {
        const saved = JSON.parse(localStorage.getItem("portfolio_messages") || "[]");
        saved.push({
          name: nameVal,
          email: emailVal,
          subject: subjectVal,
          message: messageVal,
          createdAt: new Date().toISOString()
        });
        localStorage.setItem("portfolio_messages", JSON.stringify(saved.slice(-10)));
      } catch (err) {
        // Ignore storage restrictions
      }

      feedbackText.textContent =
        "Thanks, " + nameVal + "! Your message was validated and saved locally. Copy it below to send via LinkedIn.";
      feedbackBox.hidden = false;
      contactForm.reset();
      showToast("Message validated and prepared!");
    });
  }

  if (copyDraftBtn) {
    copyDraftBtn.addEventListener("click", function () {
      if (lastDraftMessage) {
        copyText(lastDraftMessage, "Message copied to clipboard!");
      }
    });
  }

  /* ------------------------------------------------------------------------
     Dynamic Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(Math.max(2027, new Date().getFullYear()));
  }
})();
