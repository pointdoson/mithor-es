// ============================================================
// Configuración de la vaquinha — EDITA ESTOS VALORES
// ============================================================
const CAMPAIGN = {
  raised: 14095,      // cantidad recaudada actual (€)
  goal: 15000,       // objetivo total (€)
  title: "Ayudemos a Matilde a operarse de su escoliosis",
  url: window.location.href.replace(/donar\.html.*$/, "") || window.location.href
};

// ============================================================
// Utilidades
// ============================================================
function formatEuro(n) {
  return "€" + n.toLocaleString("es-ES");
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("show"), 2200);
}

async function shareCampaign() {
  const shareData = {
    title: CAMPAIGN.title,
    text: CAMPAIGN.title + " — cada aportación cuenta 🥑",
    url: window.location.origin + window.location.pathname.replace(/donar\.html$/, "index.html")
  };
  if (navigator.share) {
    try { await navigator.share(shareData); }
    catch (e) { /* usuario canceló, no hacemos nada */ }
  } else if (navigator.clipboard) {
    await navigator.clipboard.writeText(shareData.url);
    showToast("Enlace copiado 📋");
  }
}

// ============================================================
// Donut de progreso (páginas con #donutValue)
// ============================================================
function initDonut() {
  const donut = document.getElementById("donutValue");
  const label = document.getElementById("donutLabel");
  if (!donut) return;

  const pct = Math.max(0, Math.min(100, Math.round((CAMPAIGN.raised / CAMPAIGN.goal) * 100)));
  const circumference = 2 * Math.PI * 18; // r=18
  const value = (pct / 100) * circumference;

  requestAnimationFrame(() => {
    donut.style.strokeDasharray = `${value} ${circumference}`;
  });
  if (label) label.textContent = pct + "%";

  const raisedEl = document.getElementById("raisedAmount");
  if (raisedEl) raisedEl.textContent = formatEuro(CAMPAIGN.raised);

  const stickyRaised = document.getElementById("stickyRaised");
  if (stickyRaised) stickyRaised.textContent = formatEuro(CAMPAIGN.raised);

  const stickyPercent = document.getElementById("stickyPercent");
  if (stickyPercent) stickyPercent.textContent = pct + "%";
}

// ============================================================
// Resumen con barra simple (donar.html)
// ============================================================
function initSummaryBar() {
  const bar = document.getElementById("summaryBar");
  if (!bar) return;
  const pct = Math.max(0, Math.min(100, Math.round((CAMPAIGN.raised / CAMPAIGN.goal) * 100)));
  requestAnimationFrame(() => { bar.style.width = pct + "%"; });

  const raisedEl = document.getElementById("summaryRaised");
  if (raisedEl) raisedEl.textContent = formatEuro(CAMPAIGN.raised);
}

// ============================================================
// Carrusel del hero (index.html)
// ============================================================
function initHeroCarousel() {
  const track = document.getElementById("heroTrack");
  const dotsWrap = document.getElementById("heroDots");
  if (!track || !dotsWrap) return;

  const slides = Array.from(track.children);
  if (slides.length <= 1) return;

  slides.forEach((_, i) => {
    const dot = document.createElement("span");
    if (i === 0) dot.classList.add("active");
    dotsWrap.appendChild(dot);
  });
  const dots = Array.from(dotsWrap.children);

  let current = 0;
  let startX = 0;
  let dragging = false;

  function goTo(index) {
    current = Math.max(0, Math.min(slides.length - 1, index));
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle("active", i === current));
  }

  track.addEventListener("touchstart", (e) => {
    startX = e.touches[0].clientX;
    dragging = true;
    track.style.transition = "none";
  }, { passive: true });

  track.addEventListener("touchmove", (e) => {
    if (!dragging) return;
    const dx = e.touches[0].clientX - startX;
    track.style.transform = `translateX(calc(-${current * 100}% + ${dx}px))`;
  }, { passive: true });

  track.addEventListener("touchend", (e) => {
    dragging = false;
    track.style.transition = "";
    const dx = e.changedTouches[0].clientX - startX;
    if (dx < -50) goTo(current + 1);
    else if (dx > 50) goTo(current - 1);
    else goTo(current);
  });

  // Autoplay suave
  setInterval(() => goTo((current + 1) % slides.length), 6000);
}

// ============================================================
// Donaciones: feed que "llega" fila a fila al entrar en pantalla
// ============================================================
function initDonationsFeed() {
  const list = document.getElementById("donationsList");
  if (!list) return;

  // Revela filas una a una, como si fueran llegando donaciones.
  function revealRows(rows) {
    rows.forEach((row, i) => {
      row.style.display = "flex";
      setTimeout(() => {
        row.classList.add("is-visible");
      }, i * 140);
    });
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        revealRows(Array.from(list.querySelectorAll(".donation-row:not(.extra)")));
        observer.disconnect();
      }
    },
    { threshold: 0.2 }
  );
  observer.observe(list);

  const verMasBtn = document.getElementById("verMasDonaciones");
  if (!verMasBtn) return;

  let expanded = false;
  verMasBtn.addEventListener("click", () => {
    expanded = !expanded;
    const extraRows = Array.from(list.querySelectorAll(".donation-row.extra"));

    if (expanded) {
      revealRows(extraRows);
      verMasBtn.textContent = "Ver menos";
    } else {
      extraRows.forEach((row) => {
        row.classList.remove("is-visible");
        row.style.display = "none";
      });
      verMasBtn.textContent = "Ver más donaciones";
      list.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });
}

// ============================================================
// Barra fija inferior: aparece al salir del hero
// ============================================================
function initStickyBar() {
  const bar = document.getElementById("stickyBar");
  const hero = document.getElementById("hero");
  if (!bar || !hero) return;

  const observer = new IntersectionObserver(
    ([entry]) => bar.classList.toggle("visible", !entry.isIntersecting),
    { threshold: 0 }
  );
  observer.observe(hero);
}

// ============================================================
// Botones de compartir
// ============================================================
function initShareButtons() {
  ["shareBtnTop", "shareBtnSticky"].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener("click", shareCampaign);
  });
}

// ============================================================
// Página donar.html: elegir importe → revelar Bizum/IBAN
// ============================================================
function initDonarPage() {
  const grid = document.getElementById("amountGrid");
  if (!grid) return; // no estamos en donar.html

  const chips = Array.from(grid.querySelectorAll(".amount-chip"));
  const otherBtn = document.getElementById("otherAmountBtn");
  const customWrap = document.getElementById("customAmountWrap");
  const customInput = document.getElementById("customAmount");
  const continueBtn = document.getElementById("continueBtn");
  const amountSection = document.getElementById("amountSection");
  const paymentStep = document.getElementById("paymentStep");
  const changeAmountBtn = document.getElementById("changeAmountBtn");
  const chosenLabel = document.getElementById("chosenAmountLabel");
  const methodChoice = document.getElementById("methodChoice");
  const methodBizum = document.getElementById("methodBizum");
  const methodTransfer = document.getElementById("methodTransfer");

  function showMethodChoice() {
    methodBizum.classList.add("hidden");
    methodTransfer.classList.add("hidden");
    methodChoice.classList.remove("hidden");
  }

  let selected = null; // número, o "custom"

  function currentAmount() {
    if (selected === "custom") {
      const v = parseFloat(customInput.value);
      return v > 0 ? v : null;
    }
    return selected;
  }

  function refreshContinueState() {
    continueBtn.disabled = currentAmount() == null;
  }

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("active"));
      if (otherBtn) otherBtn.classList.remove("active");
      chip.classList.add("active");
      selected = parseFloat(chip.dataset.amount);
      customWrap.classList.add("hidden");
      refreshContinueState();
    });
  });

  if (otherBtn) {
    otherBtn.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("active"));
      otherBtn.classList.add("active");
      selected = "custom";
      customWrap.classList.remove("hidden");
      customInput.focus();
      refreshContinueState();
    });
  }

  if (customInput) {
    customInput.addEventListener("input", () => {
      selected = "custom";
      refreshContinueState();
    });
  }

  if (continueBtn) {
    continueBtn.addEventListener("click", () => {
      const amt = currentAmount();
      if (!amt) return;
      const formatted = formatEuro(amt);
      if (chosenLabel) chosenLabel.textContent = formatted;
      document.querySelectorAll(".concept-amount").forEach((el) => { el.textContent = formatted; });

      amountSection.classList.add("hidden");
      paymentStep.classList.remove("hidden");
      showMethodChoice();
      paymentStep.scrollIntoView({ behavior: "smooth", block: "start" });

      if (typeof fbq === "function") {
        fbq("track", "Purchase", {
          value: amt,
          currency: "EUR",
          content_name: "Donación Matilde"
        });
      }
    });
  }

  if (changeAmountBtn) {
    changeAmountBtn.addEventListener("click", () => {
      paymentStep.classList.add("hidden");
      amountSection.classList.remove("hidden");
      amountSection.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  document.querySelectorAll(".method-option").forEach((option) => {
    option.addEventListener("click", () => {
      const target = option.dataset.method === "bizum" ? methodBizum : methodTransfer;
      methodChoice.classList.add("hidden");
      target.classList.remove("hidden");
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  document.querySelectorAll("[data-back-to-method]").forEach((btn) => {
    btn.addEventListener("click", () => {
      showMethodChoice();
      methodChoice.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy");
      try {
        await navigator.clipboard.writeText(text);
      } catch (e) {
        const tmp = document.createElement("textarea");
        tmp.value = text;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        document.body.removeChild(tmp);
      }
      const original = btn.textContent;
      btn.textContent = "¡Copiado!";
      btn.classList.add("copied");
      showToast("Copiado al portapapeles ✅");
      setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove("copied");
      }, 1800);
    });
  });
}

// ============================================================
// Init
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
  initDonut();
  initSummaryBar();
  initDonationsFeed();
  initHeroCarousel();
  initStickyBar();
  initShareButtons();
  initDonarPage();
});
