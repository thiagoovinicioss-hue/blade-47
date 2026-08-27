(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ==========================================================
     NAVBAR
     ========================================================== */
  const nav = $("#nav");
  const onScroll = () => {
    if (window.scrollY > 24) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ==========================================================
     MOBILE DRAWER
     ========================================================== */
  const burger = $("#navBurger");
  const drawer = $("#navDrawer");
  let drawerOpen = false;

  function toggleDrawer(open) {
    drawerOpen = open;
    burger.classList.toggle("open", open);
    drawer.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("modal-open", open);
  }

  burger.addEventListener("click", () => toggleDrawer(!drawerOpen));
  $$(".nav__drawer a", drawer).forEach((a) =>
    a.addEventListener("click", () => toggleDrawer(false))
  );

  /* ==========================================================
     SCROLL ANIMATIONS (IntersectionObserver)
     ========================================================== */
  const animEls = $$("[data-anim]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    animEls.forEach((el) => el.classList.add("in-view"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    animEls.forEach((el) => io.observe(el));
  }

  /* ==========================================================
     HERO ENTRANCE
     ========================================================== */
  const hero = $(".hero");
  const heroTitle = $(".hero__title");

  if (heroTitle) {
    $$(".hero__line", heroTitle).forEach((line, i) => {
      line.innerHTML = `<span data-split style="--d:${0.15 + i * 0.18}s">${line.innerHTML
        .trim()}</span>`;
    });
  }

  const heroObs = new IntersectionObserver((e) => {
    if (e[0].isIntersecting) {
      hero.classList.add("entered");
      heroObs.disconnect();
    }
  });
  if (hero) heroObs.observe(hero);

  /* ==========================================================
     BOOKING MODAL
     ========================================================== */
  const modal = $("#bookingModal");
  const success = $("#bookingSuccess");
  const form = $("#bookingForm");

  function openModal(e) {
    if (e) e.preventDefault();
    if (drawerOpen) toggleDrawer(false);
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    // reset to form view if a success was previously shown
    if (success && !success.hidden) {
      success.hidden = true;
      form.hidden = false;
      form.reset();
      clearErrors();
    }
    setTimeout(() => {
      const first = $("input, select", form);
      if (first) first.focus({ preventScroll: true });
    }, 400);
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  $$(".js-book").forEach((el) => el.addEventListener("click", openModal));
  $$(".js-book-close").forEach((el) => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
  });

  /* ==========================================================
     FORM VALIDATION
     ========================================================== */
  function setError(input, msg) {
    const field = input.closest(".field");
    field.classList.add("error");
    let err = $(".error-msg", field);
    if (!err) {
      err = document.createElement("span");
      err.className = "error-msg";
      field.appendChild(err);
    }
    err.textContent = msg;
  }

  function clearError(input) {
    const field = input.closest(".field");
    field.classList.remove("error");
    const err = $(".error-msg", field);
    if (err) err.remove();
  }

  function clearErrors() {
    $$(".field.error", form).forEach((f) => {
      f.classList.remove("error");
      const err = $(".error-msg", f);
      if (err) err.remove();
    });
  }

  $$("input, select", form).forEach((input) =>
    input.addEventListener("input", () => clearError(input))
  );

  function todayStr() {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${m}-${day}`;
  }

  const dateInput = $('input[name="data"]', form);
  if (dateInput) dateInput.min = todayStr();

  const telInput = $('input[name="telefone"]', form);
  telInput?.addEventListener("input", (e) => {
    e.target.value = e.target.value.replace(/[^\d()\-+ ]/g, "").slice(0, 15);
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let valid = true;
    clearErrors();

    $$("select", form).forEach((sel) => {
      if (!sel.value) {
        setError(sel, "Selecione uma opção.");
        valid = false;
      }
    });

    $$('input[required]', form).forEach((inp) => {
      if (!inp.value.trim()) {
        setError(inp, "Preencha este campo.");
        valid = false;
      }
    });

    const nome = $('input[name="nome"]', form).value.trim();
    if (valid && nome.length < 3) {
      setError($('input[name="nome"]', form), "Informe o nome completo.");
      valid = false;
    }

    if (valid && telInput && telInput.value.replace(/\D/g, "").length < 10) {
      setError(telInput, "Informe um telefone válido com DDD.");
      valid = false;
    }

    if (valid && dateInput && dateInput.value < todayStr()) {
      setError(dateInput, "Escolha uma data futura.");
      valid = false;
    }

    if (!valid) {
      const firstErr = $(".field.error, input.error, select.error", form);
      if (firstErr && firstErr.scrollIntoView) {
        firstErr.scrollIntoView({ block: "center", behavior: "smooth" });
      }
      return;
    }

    // Sucesso
    const servico = $('select[name="servico"]', form).value;
    const barbeiro = $('select[name="barbeiro"]', form).value;
    const data = dateInput.value.split("-").reverse().join("/");
    const horario = $('select[name="horario"]', form).value;

    const msg = $("#successMessage");
    const who = barbeiro === "" ? "qualquer especialista" : `com ${barbeiro}`;
    msg.textContent = `Solicitação recebida: ${servico}, ${who}, em ${data} às ${horario}. Confirmaremos por WhatsApp.`;

    form.hidden = true;
    success.hidden = false;
    if (success.scrollIntoView) success.scrollIntoView({ block: "center" });
  });
})();
