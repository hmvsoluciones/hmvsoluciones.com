/* HMV Soluciones — interacciones del sitio (sin dependencias) */
(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var nav = document.getElementById("nav");
  var toggle = document.querySelector(".nav-toggle");

  /* header sólido al hacer scroll */
  function onScroll() {
    if (!header) return;
    var solid = window.scrollY > 40;
    header.classList.toggle("is-solid", solid);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* menú móvil */
  function closeNav() {
    if (!nav) return;
    nav.classList.remove("is-open");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    }
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });
  }

  /* animación de entrada */
  var revealItems = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && revealItems.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var el = entry.target;
            var delay = el.getAttribute("data-reveal-delay") || 0;
            el.style.transitionDelay = delay + "ms";
            el.classList.add("is-in");
            io.unobserve(el);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    revealItems.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealItems.forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  /* año del footer */
  var yearEls = document.querySelectorAll("[data-current-year]");
  yearEls.forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* formulario: arma el mensaje y lo envía por WhatsApp o correo */
  var form = document.getElementById("contact-form");
  if (form) {
    var status = document.getElementById("form-status");

    function buildMessage(data) {
      var lines = [
        "Hola HMV Soluciones, quiero información.",
        "",
        "Nombre: " + data.name,
        "Empresa: " + (data.company || "—"),
        "Correo: " + data.email,
        "WhatsApp: " + (data.phone || "—"),
        "Tema: " + data.topic,
        "",
        "Mensaje:",
        data.message,
      ];
      return lines.join("\n");
    }

    function collect(channel) {
      var data = {
        name: form.name.value.trim(),
        company: form.company ? form.company.value.trim() : "",
        email: form.email.value.trim(),
        phone: form.phone ? form.phone.value.trim() : "",
        topic: form.topic.value,
        message: form.message.value.trim(),
        channel: channel,
      };
      return data;
    }

    function validate(data) {
      if (!data.name || !data.email || !data.message) {
        return "Escribe tu nombre, correo y un breve mensaje para poder responderte.";
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) {
        return "Revisa tu correo, parece incompleto.";
      }
      return "";
    }

    function send(channel) {
      var data = collect(channel);
      var error = validate(data);
      if (error) {
        if (status) {
          status.textContent = error;
          status.style.color = "#a2321f";
        }
        return;
      }
      var text = buildMessage(data);
      if (status) {
        status.style.color = "";
      }

      if (channel === "whatsapp") {
        window.open(
          "https://wa.me/5215518172592?text=" + encodeURIComponent(text),
          "_blank",
          "noopener"
        );
        if (status) status.textContent = "Abrimos WhatsApp con tu mensaje listo para enviar.";
      } else {
        var subject = "Solicitud de información — " + data.topic + " (" + data.name + ")";
        window.location.href =
          "mailto:servicio@hmvsoluciones.com?subject=" +
          encodeURIComponent(subject) +
          "&body=" +
          encodeURIComponent(text);
        if (status) status.textContent = "Abrimos tu cliente de correo con el mensaje listo.";
      }
    }

    form.addEventListener("submit", function (e) {
      var submitter = e.submitter;
      var channel = submitter && submitter.dataset.channel ? submitter.dataset.channel : "whatsapp";
      if (channel === "whatsapp") {
        e.preventDefault();
        send("whatsapp");
      }
    });

    form.querySelectorAll("[data-channel='email']").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        send("email");
      });
    });
  }
})();
