/* ============================================================
   ПРОТОТИП 1 — «Корпоративный минимализм»
   Vanilla JS: меню, модальные окна, формы, фильтры,
   аккордеоны, карусель, scrollspy, расписание
   ============================================================ */
(function () {
  "use strict";

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Тост ---------- */
  var toastEl = null;
  var toastTimer = null;
  function toast(message) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-visible"); }, 3400);
  }
  window.stbToast = toast;

  /* ---------- Бургер-меню ---------- */
  $$(".burger").forEach(function (burger) {
    burger.addEventListener("click", function () {
      var nav = $("#" + burger.getAttribute("aria-controls"));
      var open = burger.getAttribute("aria-expanded") === "true";
      burger.setAttribute("aria-expanded", String(!open));
      if (nav) nav.classList.toggle("is-open", !open);
    });
  });

  /* ---------- Поиск (прототип-заглушка) ---------- */
  $$(".search").forEach(function (search) {
    var toggle = $(".search__toggle", search);
    var box = $(".search__box", search);
    var input = $(".search__input", search);
    if (!toggle || !box) return;
    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = search.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      if (open && input) input.focus();
    });
    document.addEventListener("click", function (e) {
      if (!search.contains(e.target)) {
        search.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    var form = $("form", box);
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        toast("Поиск по сайту появится в следующей итерации прототипа");
        search.classList.remove("is-open");
      });
    }
  });

  /* ---------- Неактивные пункты меню (заглушки разделов) ---------- */
  $$("a.is-disabled, button.is-disabled").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      toast("Раздел «" + (el.getAttribute("data-section") || el.textContent.trim()) + "» появится в следующей итерации прототипа");
    });
  });

  /* ---------- Файлы-заглушки ---------- */
  $$("[data-file-stub]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      toast("Файл «" + el.getAttribute("data-file-stub") + "» будет доступен в финальной версии сайта");
    });
  });

  /* ---------- Модальное окно ---------- */
  var lastFocused = null;

  function openModal(modal, context) {
    lastFocused = document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    var ctxBox = $(".modal__context", modal);
    if (ctxBox) {
      if (context) {
        ctxBox.textContent = context;
        ctxBox.classList.add("is-visible");
      } else {
        ctxBox.classList.remove("is-visible");
      }
    }
    // Сброс формы к исходному состоянию
    var form = $("form", modal);
    if (form && form.classList.contains("is-sent")) {
      form.classList.remove("is-sent");
      form.reset();
      var success = $(".form__success", modal);
      if (success) success.classList.remove("is-visible");
    }
    var first = $("input, select, textarea, button", modal);
    if (first) first.focus();
  }

  function closeModal(modal) {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocused) lastFocused.focus();
  }

  $$("[data-modal-open]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      var modal = $("#" + btn.getAttribute("data-modal-open"));
      if (!modal) return;
      var context = btn.getAttribute("data-modal-context") || "";
      // Подстановка скрытого поля «тема заявки»
      var topicField = $("input[name='topic']", modal);
      if (topicField) topicField.value = context;
      openModal(modal, context);
    });
  });

  $$(".modal").forEach(function (modal) {
    $$("[data-modal-close]", modal).forEach(function (btn) {
      btn.addEventListener("click", function () { closeModal(modal); });
    });
    $(".modal__overlay", modal).addEventListener("click", function () { closeModal(modal); });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      $$(".modal.is-open").forEach(closeModal);
    }
  });

  /* ---------- Валидация и отправка форм ---------- */
  function validateField(input) {
    var field = input.closest(".field");
    var valid = true;
    var value = input.value.trim();

    if (input.hasAttribute("required") && !value) valid = false;

    if (valid && value && input.type === "email") {
      valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
    }
    if (valid && value && input.dataset.validate === "phone") {
      valid = /^[+\d][\d\s()\-]{9,17}$/.test(value);
    }
    if (valid && value && input.dataset.validate === "inn") {
      valid = /^\d{10}(\d{2})?$/.test(value);
    }
    if (input.type === "checkbox" && input.hasAttribute("required")) {
      valid = input.checked;
    }

    if (field) {
      field.classList.toggle("has-error", !valid);
      input.classList.toggle("is-invalid", !valid);
      input.setAttribute("aria-invalid", String(!valid));
    }
    return valid;
  }

  $$("form.form").forEach(function (form) {
    // Живая валидация после первой ошибки
    $$("input, textarea, select", form).forEach(function (input) {
      input.addEventListener("blur", function () {
        if (input.classList.contains("is-invalid") || input.value) validateField(input);
      });
      input.addEventListener("input", function () {
        if (input.classList.contains("is-invalid")) validateField(input);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var inputs = $$("input, textarea, select", form).filter(function (i) {
        return i.type !== "hidden" && !i.disabled;
      });
      var allValid = inputs.map(validateField).every(Boolean);
      if (!allValid) {
        var firstError = $(".is-invalid", form) || $(".has-error input", form);
        if (firstError) firstError.focus();
        toast("Проверьте выделенные поля формы");
        return;
      }
      // Прототип: имитация успешной отправки
      var success = $(".form__success", form.parentElement) || $(".form__success", form);
      form.classList.add("is-sent");
      if (success) {
        success.classList.add("is-visible");
        success.setAttribute("tabindex", "-1");
        success.focus();
      }
    });
  });

  /* ---------- Аккордеон ---------- */
  $$(".accordion").forEach(function (accordion) {
    $$(".accordion__btn", accordion).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var expanded = btn.getAttribute("aria-expanded") === "true";
        var panel = $("#" + btn.getAttribute("aria-controls"));
        // Закрываем остальные в этом аккордеоне
        $$(".accordion__btn", accordion).forEach(function (other) {
          if (other !== btn) {
            other.setAttribute("aria-expanded", "false");
            var p = $("#" + other.getAttribute("aria-controls"));
            if (p) p.style.maxHeight = "0px";
          }
        });
        btn.setAttribute("aria-expanded", String(!expanded));
        if (panel) panel.style.maxHeight = expanded ? "0px" : panel.scrollHeight + "px";
      });
    });
  });

  /* ---------- Карусель ---------- */
  $$(".carousel").forEach(function (carousel) {
    var track = $(".carousel__track", carousel);
    var slides = $$(".carousel__slide", carousel);
    var prev = $(".carousel__btn--prev", carousel);
    var next = $(".carousel__btn--next", carousel);
    var dotsWrap = $(".carousel__dots", carousel);
    var index = 0;

    slides.forEach(function (_, i) {
      var dot = document.createElement("button");
      dot.className = "carousel__dot";
      dot.type = "button";
      dot.setAttribute("aria-label", "Слайд " + (i + 1));
      dot.addEventListener("click", function () { goTo(i); });
      dotsWrap.appendChild(dot);
    });
    var dots = $$(".carousel__dot", carousel);

    function goTo(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      dots.forEach(function (d, di) { d.setAttribute("aria-current", String(di === index)); });
      slides.forEach(function (s, si) { s.setAttribute("aria-hidden", String(si !== index)); });
    }
    if (prev) prev.addEventListener("click", function () { goTo(index - 1); });
    if (next) next.addEventListener("click", function () { goTo(index + 1); });
    goTo(0);
  });

  /* ---------- Фильтры каталога программ ---------- */
  var catalog = $("[data-catalog]");
  if (catalog) {
    var cards = $$(".program-card", catalog);
    var chips = $$(".chip[data-filter-group]", catalog);
    var openOnly = $("#filter-open", catalog);
    var countEl = $("[data-results-count]");
    var emptyState = $(".empty-state", catalog);
    var state = {};

    function applyFilters() {
      var visible = 0;
      cards.forEach(function (card) {
        var show = true;
        Object.keys(state).forEach(function (group) {
          var wanted = state[group];
          if (wanted === "all") return;
          var values = (card.getAttribute("data-" + group) || "").split(" ");
          if (values.indexOf(wanted) === -1) show = false;
        });
        if (show && openOnly && openOnly.checked) {
          if (card.getAttribute("data-open") !== "yes") show = false;
        }
        card.style.display = show ? "" : "none";
        if (show) visible++;
      });
      if (countEl) countEl.textContent = "Найдено: " + visible + " " + plural(visible, "программа", "программы", "программ");
      if (emptyState) emptyState.classList.toggle("is-visible", visible === 0);
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var group = chip.getAttribute("data-filter-group");
        var value = chip.getAttribute("data-filter-value");
        state[group] = value;
        $$('.chip[data-filter-group="' + group + '"]', catalog).forEach(function (c) {
          c.setAttribute("aria-pressed", String(c === chip));
        });
        applyFilters();
      });
    });

    if (openOnly) openOnly.addEventListener("change", applyFilters);

    // Выпадающие фильтры (например, «Дата начала»)
    $$("select[data-filter-select]", catalog).forEach(function (select) {
      select.addEventListener("change", function () {
        state[select.getAttribute("data-filter-select")] = select.value;
        applyFilters();
      });
    });

    var resetBtn = $("[data-filters-reset]", catalog);
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        state = {};
        chips.forEach(function (c) {
          c.setAttribute("aria-pressed", String(c.getAttribute("data-filter-value") === "all"));
        });
        if (openOnly) openOnly.checked = false;
        var sort = $("#sort-select");
        if (sort) { sort.value = "date"; sort.dispatchEvent(new Event("change")); }
        applyFilters();
      });
    }

    // Сортировка
    var sortSelect = $("#sort-select");
    if (sortSelect) {
      sortSelect.addEventListener("change", function () {
        var list = $(".program-list", catalog);
        var sorted = cards.slice().sort(function (a, b) {
          if (sortSelect.value === "price-asc") {
            return (+a.getAttribute("data-price")) - (+b.getAttribute("data-price"));
          }
          if (sortSelect.value === "price-desc") {
            return (+b.getAttribute("data-price")) - (+a.getAttribute("data-price"));
          }
          return (+a.getAttribute("data-date")) - (+b.getAttribute("data-date"));
        });
        sorted.forEach(function (card) { list.appendChild(card); });
      });
    }

    applyFilters();
  }

  function plural(n, one, few, many) {
    var mod100 = Math.abs(n) % 100;
    var mod10 = mod100 % 10;
    if (mod100 > 10 && mod100 < 20) return many;
    if (mod10 > 1 && mod10 < 5) return few;
    if (mod10 === 1) return one;
    return many;
  }

  /* ---------- Расписание: фильтры и вид ---------- */
  var schedule = $("[data-schedule]");
  if (schedule) {
    var monthSelect = $("#schedule-month");
    var programSelect = $("#schedule-program");
    var availOnly = $("#schedule-available");
    var months = $$(".schedule-month", schedule);

    function applySchedule() {
      var month = monthSelect ? monthSelect.value : "all";
      var program = programSelect ? programSelect.value : "all";
      months.forEach(function (block) {
        var showMonth = month === "all" || block.getAttribute("data-month") === month;
        var rows = $$("tbody tr", block);
        var visibleRows = 0;
        rows.forEach(function (row) {
          var show = true;
          if (program !== "all" && row.getAttribute("data-program") !== program) show = false;
          if (availOnly && availOnly.checked && row.getAttribute("data-available") !== "yes") show = false;
          row.style.display = show ? "" : "none";
          if (show) visibleRows++;
        });
        block.style.display = showMonth && visibleRows > 0 ? "" : "none";
      });
    }
    if (monthSelect) monthSelect.addEventListener("change", applySchedule);
    if (programSelect) programSelect.addEventListener("change", applySchedule);
    if (availOnly) availOnly.addEventListener("change", applySchedule);

    // Вкладки Таблица / Календарь
    $$("[data-view-tab]", schedule).forEach(function (tab) {
      tab.addEventListener("click", function () {
        $$("[data-view-tab]", schedule).forEach(function (t) {
          t.setAttribute("aria-selected", String(t === tab));
        });
        var view = tab.getAttribute("data-view-tab");
        $$("[data-view]", schedule).forEach(function (panel) {
          panel.hidden = panel.getAttribute("data-view") !== view;
        });
      });
    });

    applySchedule();
  }

  /* ---------- Scrollspy для «Сведений об организации» ---------- */
  var sideNav = $(".side-nav");
  if (sideNav && "IntersectionObserver" in window) {
    var links = $$("a[href^='#']", sideNav);
    var sections = links
      .map(function (l) { return $(l.getAttribute("href")); })
      .filter(Boolean);

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          links.forEach(function (l) {
            l.classList.toggle("is-active", l.getAttribute("href") === "#" + entry.target.id);
          });
        }
      });
    }, { rootMargin: "-20% 0px -70% 0px" });

    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Появление блоков при скролле (лёгкое, для всех прототипов) ---------- */
  if ("IntersectionObserver" in window && !$("html").classList.contains("no-reveal")) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    $$("[data-reveal]").forEach(function (el) { revealObserver.observe(el); });
  } else {
    $$("[data-reveal]").forEach(function (el) { el.classList.add("is-revealed"); });
  }

  /* ---------- Кнопка «Наверх» ---------- */
  var toTop = document.createElement("button");
  toTop.type = "button";
  toTop.className = "to-top";
  toTop.setAttribute("aria-label", "Наверх");
  toTop.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>';
  document.body.appendChild(toTop);

  var toTopTicking = false;
  function toggleToTop() {
    toTop.classList.toggle("is-visible", window.scrollY > 600);
    toTopTicking = false;
  }
  window.addEventListener("scroll", function () {
    if (!toTopTicking) {
      toTopTicking = true;
      requestAnimationFrame(toggleToTop);
    }
  }, { passive: true });
  toggleToTop();

  toTop.addEventListener("click", function () {
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });

  /* ---------- Год в подвале ---------- */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Диагностика горизонтального overflow (?diag=1) ---------- */
  if (/[?&]diag=1/.test(location.search)) {
    window.addEventListener("load", function () {
      var de = document.documentElement;
      var report = ["scrollWidth=" + de.scrollWidth + " clientWidth=" + de.clientWidth];
      if (de.scrollWidth > de.clientWidth) {
        $$("*").forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.right > de.clientWidth + 1) {
            var cls = (el.className && el.className.baseVal !== undefined) ? el.className.baseVal : el.className;
            report.push(el.tagName + "." + String(cls).split(" ").join(".") + " w=" + Math.round(r.width) + " left=" + Math.round(r.left) + " right=" + Math.round(r.right));
          }
        });
        report.sort(function (a, b) {
          return (+b.match(/right=(-?\d+)/)[1]) - (+a.match(/right=(-?\d+)/)[1]);
        });
      }
      var box = document.createElement("pre");
      box.style.cssText = "position:fixed;inset:auto 0 0 0;max-height:45vh;overflow:auto;background:#14294b;color:#7fff9b;font-size:11px;padding:10px;z-index:9999;margin:0;white-space:pre-wrap;";
      box.textContent = report.slice(0, 40).join("\n");
      document.body.appendChild(box);
    });
  }

})();
