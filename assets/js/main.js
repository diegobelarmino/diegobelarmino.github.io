/* ============================================================
   main.js — interações
   Sem dependências. Respeita prefers-reduced-motion e oferece
   um botão para ligar/desligar as animações.
   ============================================================ */

/* Preencha um dos dois abaixo para o formulário enviar direto.
   Enquanto estiverem vazios, o formulário copia a mensagem. */
const CONTACT_EMAIL = "";
const CONTACT_WHATSAPP = ""; // formato internacional, só dígitos

(() => {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;

  /* Movimento ligado por padrão para quem não pediu redução.
     O botão "motion" guarda a escolha em localStorage. */
  const storage = (() => {
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  })();

  const saved = storage ? storage.getItem("motion") : null;
  const motion = saved ? saved === "on" : !prefersReduced;

  document.documentElement.dataset.motion = motion ? "on" : "off";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ── ano no rodapé ─────────────────────────────────────── */
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ── botão de animação ─────────────────────────────────── */
  const motionBtn = $("#motion");
  if (motionBtn) {
    const label = $(".motion-label", motionBtn);
    if (label) label.textContent = motion ? "motion: on" : "motion: off";

    motionBtn.setAttribute("aria-pressed", String(motion));
    motionBtn.setAttribute(
      "aria-label",
      motion ? "Desativar animações" : "Ativar animações"
    );

    motionBtn.addEventListener("click", () => {
      if (storage) storage.setItem("motion", motion ? "off" : "on");
      window.location.reload();
    });
  }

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

  if (!motion || !("IntersectionObserver" in window)) {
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
    "construo produtos full stack com Next.js, Python e Node",
    "opero Docker, Kubernetes e CI/CD em produção",
    "aplico segurança: JWT, OWASP, CSP, LGPD e hardening",
    "automatizo com IA e estudo apps em Swift",
  ];

  if (typed) {
    if (!motion) {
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

    if (!motion) {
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
  if (fine && motion) {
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

  /* ── brilho que segue o cursor no hero ────────────────── */
  const hero = $(".hero");

  if (hero && fine && motion) {
    let queued = false;
    let px = 0;
    let py = 0;

    hero.addEventListener("pointermove", (e) => {
      px = e.clientX;
      py = e.clientY;
      if (queued) return;
      queued = true;

      requestAnimationFrame(() => {
        const box = hero.getBoundingClientRect();
        hero.style.setProperty("--mx", ((px - box.left) / box.width) * 100 + "%");
        hero.style.setProperty("--my", ((py - box.top) / box.height) * 100 + "%");
        queued = false;
      });
    });
  }

  /* ── chuva de código no hero ──────────────────────────── */
  const canvas = $("#rain");

  if (canvas && motion) {
    const ctx = canvas.getContext("2d");
    const glyphs = "01<>{}[]()=/\\+*#$%&|_~^;:.";
    const gap = 18;
    const trail = 9;

    let cols = [];
    let w = 0;
    let h = 0;
    let visible = true;
    let last = 0;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const box = canvas.parentElement.getBoundingClientRect();

      w = Math.max(1, Math.floor(box.width));
      h = Math.max(1, Math.floor(box.height));

      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const n = Math.ceil(w / gap);
      cols = Array.from({ length: n }, (_, i) => ({
        x: i * gap,
        y: Math.random() * h,
        speed: 0.5 + Math.random() * 1.2,
        chars: Array.from({ length: trail }, () =>
          glyphs[(Math.random() * glyphs.length) | 0]
        ),
        bright: Math.random() > 0.82,
      }));
    };

    const frame = (now) => {
      if (!visible || document.hidden || now - last < 45) {
        requestAnimationFrame(frame);
        return;
      }
      last = now;

      ctx.clearRect(0, 0, w, h);
      ctx.font = '12px "JetBrains Mono", monospace';

      for (const col of cols) {
        col.y += col.speed * 2.2;
        if (col.y - trail * 15 > h) {
          col.y = -Math.random() * 120;
          col.speed = 0.5 + Math.random() * 1.2;
          col.bright = Math.random() > 0.82;
        }

        for (let i = 0; i < trail; i++) {
          const y = col.y - i * 15;
          if (y < -20 || y > h + 20) continue;

          const alpha = (1 - i / trail) * (col.bright ? 0.5 : 0.26);
          ctx.fillStyle = col.bright
            ? `rgba(200, 247, 81, ${alpha})`
            : `rgba(120, 190, 120, ${alpha})`;
          ctx.fillText(col.chars[i], col.x, y);
        }
      }

      requestAnimationFrame(frame);
    };

    size();

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) => {
          visible = entries[0].isIntersecting;
        },
        { threshold: 0 }
      ).observe(canvas);
    }

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(size, 200);
    });

    requestAnimationFrame(frame);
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
  if (!motion) {
    document.documentElement.style.scrollBehavior = "auto";
  }
})();
