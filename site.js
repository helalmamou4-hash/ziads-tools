(function () {
  'use strict';

  /* ===== القائمة ===== */
  var btn = document.querySelector('.menubtn');
  var menu = document.getElementById('mainmenu');

  function closeMenu() {
    if (!menu) return;
    menu.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  if (btn && menu) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      menu.hidden = !menu.hidden;
      btn.setAttribute('aria-expanded', menu.hidden ? 'false' : 'true');
    });
    document.addEventListener('click', function (e) {
      if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    menu.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a') : null;
      if (a) closeMenu();
    });
  }

  /* ===== التثبيت ===== */
  var installItem = document.querySelector('[data-install]');
  var hint = document.querySelector('.menu-hint');
  var deferredPrompt = null;

  function showHint(text) {
    if (!hint) return;
    hint.textContent = text;
    hint.hidden = false;
  }
  function markInstalled() {
    if (!installItem) return;
    installItem.textContent = 'التطبيق متثبت على جهازك';
    installItem.classList.add('is-done');
    installItem.setAttribute('aria-disabled', 'true');
  }
  function fallbackMessage() {
    var ua = navigator.userAgent || '';
    var isIOS = /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var isFirefox = /Firefox|FxiOS/i.test(ua);
    var isSafari = /Safari/i.test(ua) && !/Chrome|CriOS|Chromium|Edg|OPR|Firefox|FxiOS/i.test(ua);

    if (isIOS) return 'من زرار المشاركة في سفاري اختار «إضافة إلى الشاشة الرئيسية».';
    if (isFirefox) return 'فايرفوكس مش بيدعم تثبيت المواقع. افتح الموقع في كروم عشان تثبته.';
    if (isSafari) return 'من زرار المشاركة في المتصفح اختار «إضافة إلى الشاشة الرئيسية».';
    return 'المتصفح مش بيدعم تثبيت الموقع من هنا. افتح الموقع في كروم على أندرويد عشان تثبته.';
  }

  if (installItem) {
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
      markInstalled();
    }
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredPrompt = e;
      if (hint) hint.hidden = true;
    });
    installItem.addEventListener('click', function () {
      if (installItem.classList.contains('is-done')) return;
      if (!deferredPrompt) {
        showHint(fallbackMessage());
        return;
      }
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () {
        deferredPrompt = null;
        if (hint) hint.hidden = true;
      });
    });
    window.addEventListener('appinstalled', function () {
      deferredPrompt = null;
      markInstalled();
      if (hint) hint.hidden = true;
    });
  }

  /* ===== إيميل المطور (بيتجمع وقت التحميل) ===== */
  var em = document.querySelector('[data-email]');
  if (em) {
    var user = (em.getAttribute('data-u1') || '') + (em.getAttribute('data-u2') || '');
    var domain = (em.getAttribute('data-d') || '') + '.' + (em.getAttribute('data-t') || '');
    if (user && domain) {
      var addr = user + '@' + domain;
      em.textContent = addr;
      em.setAttribute('href', 'mailto:' + addr);
      em.setAttribute('title', 'ابعت إيميل للمطور');
    }
  }

  /* ===== service worker ===== */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
