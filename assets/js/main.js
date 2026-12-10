/* ============================================================
   main.js — interações
   Sem dependências. Respeita prefers-reduced-motion.
   ============================================================ */

/* Preencha um dos dois abaixo para o formulário enviar direto.
   Enquanto estiverem vazios, o formulário copia a mensagem. */
const CONTACT_EMAIL = "";
const CONTACT_WHATSAPP = ""; // formato internacional, só dígitos

(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ── ano no rodapé ─────────────────────────────────────── */
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ── topbar + barra de progresso ───────────────────────── */
  const topbar = $("#topbar");
  const progress = $("#progress");

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      topbar?.classList.toggle("scrolled", y > 24);

      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? (y / max) * 100 : 0;
      if (progress) progress.style.width = pct + "%";

      ticking = false;
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ── reveal no scroll ──────────────────────────────────── */
  const reveals = $$(".reveal");

  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  }

  /* ── link ativo na navegação ───────────────────────────── */
  const navLinks = $$(".nav a[href^='#']");
  const sections = navLinks
    .map((a) => $(a.getAttribute("href")))
    .filter(Boolean);

  if (sections.length && "IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          navLinks.forEach((a) =>
            a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id)
          );
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ── texto rotativo no hero ────────────────────────────── */
  const typed = $("#typed");
  const phrases = [
    "construo automações com agentes de IA",
    "administro VPS Linux do banco ao Nginx",
    "desenho APIs, bancos e integrações",
    "entrego software para o setor público",
  ];

  if (typed) {
    if (reduce) {
      typed.textContent = phrases[0];
    } else {
      let phrase = 0;
      let char = 0;
      let deleting = false;

      const step = () => {
        const current = phrases[phrase];
        char += deleting ? -1 : 1;
        typed.textContent = current.slice(0, char);

        let wait = deleting ? 28 : 55;

        if (!deleting && char === current.length) {
          deleting = true;
          wait = 2100;
        } else if (deleting && char === 0) {
          deleting = false;
          phrase = (phrase + 1) % phrases.length;
          wait = 320;
        }

        setTimeout(step, wait);
      };

      setTimeout(step, 900);
    }
  }

  /* ── contadores ────────────────────────────────────────── */
  const counters = $$("[data-count]");

  const runCounter = (el) => {
    const target = Number(el.dataset.count) || 0;
    const suffix = el.dataset.suffix || "";

    if (reduce) {
      el.textContent = target + suffix;
      return;
    }

    const duration = 1100;
    const start = performance.now();

    const frame = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased) + (t === 1 ? suffix : "");
      if (t < 1) requestAnimationFrame(frame);
    };

    requestAnimationFrame(frame);
  };

  if (counters.length && "IntersectionObserver" in window) {
    const co = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          runCounter(entry.target);
          co.unobserve(entry.target);
        }
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => co.observe(el));
  } else {
    counters.forEach(runCounter);
  }

  /* ── tilt 3D nos cards ─────────────────────────────────── */
  if (fine && !reduce) {
    $$("[data-tilt]").forEach((el) => {
      const max = Number(el.dataset.tilt) || 6;

      el.addEventListener("mousemove", (e) => {
        const box = el.getBoundingClientRect();
        const x = (e.clientX - box.left) / box.width;
        const y = (e.clientY - box.top) / box.height;

        el.style.transform =
          `perspective(900px) rotateY(${(x - 0.5) * max * 2}deg) ` +
          `rotateX(${(0.5 - y) * max * 2}deg) translateY(-4px)`;
      });

      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* ── formulário de contato ─────────────────────────────── */
  const form = $("#form");
  const note = $("#sent");

  if (form && note) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = $("#f-nome").value.trim();
      const email = $("#f-email").value.trim();
      const message = $("#f-msg").value.trim();

      if (!message) {
        note.textContent = "escreva uma mensagem antes de enviar.";
        $("#f-msg").focus();
        return;
      }

      const subject = `Contato pelo site${name ? " — " + name : ""}`;
      const body = `${message}${name ? "\n\n— " + name : ""}${email ? "\n" + email : ""}`;

      if (CONTACT_EMAIL) {
        note.textContent = "abrindo seu cliente de e-mail…";
        window.location.href =
          `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}` +
          `&body=${encodeURIComponent(body)}`;
        return;
      }

      if (CONTACT_WHATSAPP) {
        note.textContent = "abrindo o WhatsApp…";
        window.open(
          `https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(body)}`,
          "_blank",
          "noopener"
        );
        return;
      }

      try {
        await navigator.clipboard.writeText(body);
        note.textContent = "mensagem copiada — me envie no GitHub.";
      } catch {
        note.textContent = "não consegui copiar. me chame pelo GitHub.";
      }
    });
  }

  /* ── suaviza o scroll quando o navegador não suporta ───── */
  if (reduce) {
    document.documentElement.style.scrollBehavior = "auto";
  }
})();
