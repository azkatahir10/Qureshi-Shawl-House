document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile Navigation Toggle
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Shawl Category Filtering
  const filterButtons = document.querySelectorAll(".filter-btn");
  const shawlCards = document.querySelectorAll(".shawl-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.dataset.filter;

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      shawlCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(/\s+/);
        const matches = selected === "all" || categories.includes(selected);
        card.classList.toggle("is-hidden", !matches);
      });
    });
  });

  // 3. Pre-select Shawl Type When Clicking "Inquiry Form" on a Card
  const shawlSelect = document.getElementById("shawlType");
  const inquiryLinks = document.querySelectorAll("[data-inquiry]");

  inquiryLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const item = link.dataset.inquiry;
      if (shawlSelect && item) {
        shawlSelect.value = item;
      }
    });
  });

  // 4. Copy Phone / Email Helper
  const copyButtons = document.querySelectorAll(".copy-btn");

  copyButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      if (!value) return;

      const originalLabel = btn.textContent;
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = "Copied";
      } catch {
        const temp = document.createElement("textarea");
        temp.value = value;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
        btn.textContent = "Copied";
      }

      setTimeout(() => {
        btn.textContent = originalLabel;
      }, 1600);
    });
  });

  // 5. WhatsApp & Email Inquiry Form Handlers
  const inquiryForm = document.getElementById("inquiryForm");
  const sendWhatsappBtn = document.getElementById("sendWhatsappBtn");
  const formFeedback = document.getElementById("formFeedback");

  function getFormValues() {
    return {
      name: document.getElementById("senderName").value.trim(),
      contact: document.getElementById("senderPhone").value.trim(),
      shawl: document.getElementById("shawlType").value,
      waNumber: document.getElementById("whatsappLine").value,
      msg: document.getElementById("message").value.trim(),
    };
  }

  // Send via WhatsApp
  if (inquiryForm && sendWhatsappBtn && formFeedback) {
    sendWhatsappBtn.addEventListener("click", () => {
      if (!inquiryForm.reportValidity()) return;

      const { name, contact, shawl, waNumber, msg } = getFormValues();
      const text = encodeURIComponent(
        `Assalam-o-Alaikum Mubashar Hafeez Qureshi,\n\n` +
          `*Shawl Inquiry — Qureshi Shawl House*\n` +
          `Name: ${name}\n` +
          `Contact: ${contact}\n` +
          `Category: ${shawl}\n\n` +
          `Message:\n${msg}`
      );

      window.open(`https://wa.me/${waNumber}?text=${text}`, "_blank", "noopener,noreferrer");
      formFeedback.textContent = "Opening WhatsApp with your pre-filled shawl inquiry...";
    });

    // Send via Email
    inquiryForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const { name, contact, shawl, msg } = getFormValues();
      const subject = encodeURIComponent(`Shawl Inquiry: ${shawl} — from ${name}`);
      const body = encodeURIComponent(
        `Assalam-o-Alaikum Mubashar Hafeez Qureshi,\n\n` +
          `Name: ${name}\n` +
          `Contact: ${contact}\n` +
          `Shawl Category: ${shawl}\n\n` +
          `Message:\n${msg}\n\n` +
          `Sent via Qureshi Shawl House website`
      );

      window.location.href = `mailto:mubashar050@yahoo.com?subject=${subject}&body=${body}`;
      formFeedback.textContent =
        "Your email client should open with a pre-filled inquiry to mubashar050@yahoo.com.";
    });
  }
});