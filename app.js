/* ==========================================================
   KODRAH — Lightweight Shared Script
   Handles: Theme Toggle (Light/Dark + System Sync), Mobile Nav,
            Python Filter, Solution Toggle & Copy,
            Telegram Order/Collab Modal & Toast
   ========================================================== */
(function () {
  'use strict';

  var TELEGRAM_URL = 'https://t.me/omix777';
  var THEME_KEY = 'kodrah-theme';

  // ============ THEME (LIGHT / DARK) ============
  var root = document.documentElement;
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function getPreferredTheme() {
    try {
      var saved = localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (e) {}
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function applyTheme(theme, persist) {
    var next = theme === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    if (themeMeta) {
      themeMeta.setAttribute('content', next === 'dark' ? '#0b1120' : '#0a4d5c');
    }
    var toggle = document.getElementById('theme-toggle');
    if (toggle) {
      var label = next === 'dark' ? 'تغییر به تم روشن' : 'تغییر به تم تیره';
      toggle.setAttribute('aria-label', label);
      toggle.setAttribute('title', label);
      toggle.setAttribute('aria-pressed', String(next === 'dark'));
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {}
    }
  }

  applyTheme(getPreferredTheme(), false);

  var themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
      showToast(next === 'dark' ? 'تم تیره فعال شد' : 'تم روشن فعال شد');
    });
  }

  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onSystemChange = function (e) {
      var hasSaved = false;
      try {
        hasSaved = Boolean(localStorage.getItem(THEME_KEY));
      } catch (err) {}
      if (!hasSaved) applyTheme(e.matches ? 'dark' : 'light', false);
    };
    if (mq.addEventListener) mq.addEventListener('change', onSystemChange);
    else if (mq.addListener) mq.addListener(onSystemChange);
  }

  // ============ MOBILE NAVIGATION ============
  var navToggle = document.getElementById('nav-toggle');
  var mainNav = document.getElementById('main-nav');
  function closeNav() {
    if (!mainNav || !navToggle) return;
    mainNav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.textContent = '☰';
  }
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var isOpen = mainNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.textContent = isOpen ? '✕' : '☰';
    });
    document.addEventListener('click', function (e) {
      if (mainNav.classList.contains('open') && !mainNav.contains(e.target) && e.target !== navToggle) {
        closeNav();
      }
    });
  }

  // ============ TOAST ============
  function showToast(text) {
    var t = document.getElementById('toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast';
      t.className = 'toast';
      t.setAttribute('role', 'status');
      t.setAttribute('aria-live', 'polite');
      document.body.appendChild(t);
    }
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () {
      t.classList.remove('show');
    }, 2800);
  }

  // ============ CLIPBOARD HELPER ============
  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg);
      }).catch(function () {
        fallbackCopy(text, successMsg);
      });
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(successMsg);
    } catch (e) {
      showToast('کپی خودکار انجام نشد');
    }
  }

  // ============ PYTHON LEVEL FILTER ============
  var filterBar = document.getElementById('filter-bar');
  var exercisesGrid = document.getElementById('exercises-grid');
  var emptyState = document.getElementById('empty-state');

  if (filterBar && exercisesGrid) {
    filterBar.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter-btn');
      if (!btn) return;

      filterBar.querySelectorAll('.filter-btn').forEach(function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      var level = btn.dataset.filter;
      var visibleCount = 0;
      exercisesGrid.querySelectorAll('.card[data-level]').forEach(function (card) {
        var match = level === 'all' || card.dataset.level === level;
        card.style.display = match ? '' : 'none';
        if (match) visibleCount++;
      });

      if (emptyState) {
        emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
      }
    });
  }

  // ============ PYTHON SOLUTION TOGGLE & COPY ============
  var solToggle = document.getElementById('solution-toggle');
  var solWrapper = document.getElementById('solution-wrapper');
  if (solToggle && solWrapper) {
    solToggle.addEventListener('click', function () {
      solWrapper.classList.add('show');
      solToggle.style.display = 'none';
    });
  }

  var copySolBtn = document.getElementById('copy-solution');
  if (copySolBtn) {
    copySolBtn.addEventListener('click', function () {
      var codeEl = document.getElementById('solution-code');
      if (!codeEl) return;
      copyText(codeEl.textContent, 'کد راه‌حل کپی شد');
      var prev = copySolBtn.textContent;
      copySolBtn.textContent = 'کپی شد ✓';
      setTimeout(function () {
        copySolBtn.textContent = prev;
      }, 2000);
    });
  }

  // ============ TELEGRAM MODAL (BUY COURSE & COLLAB) ============
  var activeMessage = '';

  function openModal(title, subtitle, message, copyLabel) {
    closeModal();
    activeMessage = message;

    var overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'kodrah-modal';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');

    overlay.innerHTML =
      '<div class="modal">' +
        '<h3>' + title + '</h3>' +
        '<p class="modal-sub">' + subtitle + '</p>' +
        '<button class="platform-btn" type="button" data-modal-action="telegram">' +
          '<span>✈️ ارسال به تلگرام</span>' +
          '<span class="platform-hint">@OMIX777</span>' +
        '</button>' +
        '<button class="copy-btn" type="button" data-modal-action="copy">' + copyLabel + '</button>' +
        '<div class="modal-note">' +
          'اگر تلگرام باز نشد، <strong>VPN خود را روشن کنید</strong> یا متن را کپی کرده و به <strong>@OMIX777</strong> ارسال کنید.' +
        '</div>' +
        '<button class="modal-close" type="button" data-modal-action="close">انصراف</button>' +
      '</div>';

    document.body.appendChild(overlay);
    requestAnimationFrame(function () {
      overlay.classList.add('active');
    });

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) {
        closeModal();
        return;
      }
      var act = e.target.closest('[data-modal-action]');
      if (!act) return;
      var action = act.dataset.modalAction;
      if (action === 'telegram') {
        showToast('در حال باز کردن تلگرام...');
        var url = TELEGRAM_URL + '?text=' + encodeURIComponent(activeMessage);
        setTimeout(function () {
          window.open(url, '_blank', 'noopener,noreferrer');
        }, 250);
      } else if (action === 'copy') {
        copyText(activeMessage, 'متن با موفقیت کپی شد');
      } else if (action === 'close') {
        closeModal();
      }
    });
  }

  function closeModal() {
    var modal = document.getElementById('kodrah-modal');
    if (modal) modal.remove();
  }

  document.addEventListener('click', function (e) {
    var buyBtn = e.target.closest('[data-buy]');
    if (buyBtn) {
      var course = buyBtn.dataset.course || '';
      var price = buyBtn.dataset.price || '';
      var msg = price.indexOf('رایگان') !== -1
        ? 'سلام. میخوام دوره «' + course + '» رو دریافت کنم.'
        : 'سلام. میخوام دوره «' + course + '» رو با مبلغ ' + price + ' خریداری کنم.';
      openModal('خرید دوره', 'سفارش خود را از طریق تلگرام ثبت کنید', msg, 'کپی متن سفارش');
      return;
    }

    var collabBtn = e.target.closest('[data-collab-open]');
    if (collabBtn) {
      e.preventDefault();
      openModal(
        'درخواست همکاری',
        'برای شروع، از طریق تلگرام پیام بدهید',
        'سلام. آماده همکاری در تولید محتوا هستم.',
        'کپی متن درخواست'
      );
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeModal();
      closeNav();
    }
  });
})();
