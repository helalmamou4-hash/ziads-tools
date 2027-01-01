(function () {
  'use strict';

  /* ===== القائمة ===== */
  var btn = document.querySelector('.menubtn');
  var menu = document.getElementById('mainmenu');
  function closeMenu(){ if(!menu) return; menu.hidden = true; if(btn) btn.setAttribute('aria-expanded','false'); }
  if (btn && menu) {
    btn.addEventListener('click', function (e) { e.stopPropagation(); menu.hidden = !menu.hidden; btn.setAttribute('aria-expanded', menu.hidden ? 'false':'true'); });
    document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    menu.addEventListener('click', function (e) { var a = e.target.closest ? e.target.closest('a') : null; if (a) closeMenu(); });
  }

  /* ===== بحث + تصنيفات ===== */
  var q = document.getElementById('q');
  var grid = document.getElementById('grid');
  var cats = document.getElementById('cats');
  var empty = document.getElementById('empty');
  var count = document.getElementById('count');
  var title = document.getElementById('sec-title');
  var activeCat = 'all';

  function apply() {
    if (!grid) return;
    var term = (q && q.value ? q.value : '').trim().toLowerCase();
    var cards = grid.querySelectorAll('.app-card');
    var shown = 0;
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      var okCat = activeCat === 'all' || (c.getAttribute('data-cat') || c.getAttribute('data-category')) === activeCat;
      var okTxt = !term || (c.getAttribute('data-name') || c.getAttribute('data-search') || '').toLowerCase().indexOf(term) !== -1;
      var show = okCat && okTxt;
      c.style.display = show ? '' : 'none';
      if (show) shown++;
    }
    if (empty) empty.hidden = shown !== 0;
    if (count) count.textContent = shown === 1 ? 'تطبيق واحد' : (shown === 2 ? 'تطبيقين' : (shown >= 3 && shown <= 10 ? shown + ' تطبيقات' : shown + ' تطبيق'));
    if (title) {
      var t = { all:'كل التطبيقات', games:'ألعاب', islamic:'إسلاميات', tools:'أدوات' }[activeCat] || 'كل التطبيقات';
      title.textContent = term ? 'نتايج البحث' : t;
    }
  }
  if (q) q.addEventListener('input', apply);
  if (cats) cats.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.chip') : null;
    if (!b) return;
    activeCat = b.getAttribute('data-cat') || 'all';
    var all = cats.querySelectorAll('.chip');
    for (var i = 0; i < all.length; i++) all[i].classList.toggle('is-on', all[i] === b);
    function fromHash(){
    var h = (location.hash || '').replace('#','');
    if (!h) return;
    var map = { games:'games', islamic:'islamic', tools:'tools', apps:'all' };
    var k = map[h];
    if (!k || !cats) return;
    activeCat = k;
    var all = cats.querySelectorAll('.chip');
    for (var i=0;i<all.length;i++) all[i].classList.toggle('is-on', all[i].getAttribute('data-cat') === k);
  }
  fromHash();
  window.addEventListener('hashchange', function(){ fromHash(); apply(); });
  apply();
  });
  apply();

  /* ===== التثبيت على الشاشة الرئيسية ===== */
  var installItem = document.querySelector('[data-install]');
  var hint = document.querySelector('.menu-hint');
  var deferredPrompt = null;
  function showHint(t){ if(!hint) return; hint.textContent = t; hint.hidden = false; }
  function markInstalled(){ if(!installItem) return; installItem.textContent = 'المتجر متثبت على جهازك'; installItem.classList.add('is-done'); installItem.setAttribute('aria-disabled','true'); }
  function fallbackMessage(){
    var ua = navigator.userAgent || '';
    var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var isFirefox = /Firefox|FxiOS/i.test(ua);
    if (isIOS) return 'من زرار المشاركة في سفاري اختار «إضافة إلى الشاشة الرئيسية».';
    if (isFirefox) return 'فايرفوكس مش بيدعم تثبيت المواقع. افتح المتجر في كروم عشان تثبته.';
    return 'افتح المتجر في كروم على أندرويد واستخدم «إضافة إلى الشاشة الرئيسية» من القائمة.';
  }
  if (installItem) {
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) markInstalled();
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredPrompt = e; if (hint) hint.hidden = true; });
    installItem.addEventListener('click', function () {
      if (installItem.classList.contains('is-done')) return;
      if (!deferredPrompt) { showHint(fallbackMessage()); return; }
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function(){ deferredPrompt = null; if (hint) hint.hidden = true; });
    });
    window.addEventListener('appinstalled', function(){ deferredPrompt = null; markInstalled(); if (hint) hint.hidden = true; });
  }

  /* ===== إيميل المطور ===== */
  var em = document.querySelector('[data-email]');
  if (em) {
    var user = (em.getAttribute('data-u1')||'') + (em.getAttribute('data-u2')||'');
    var domain = (em.getAttribute('data-d')||'') + '.' + (em.getAttribute('data-t')||'');
    if (user && domain) { var addr = user + '@' + domain; em.textContent = addr; em.setAttribute('href','mailto:' + addr); }
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); });
  }
  var localeLoader = document.createElement('script');
  localeLoader.src = new URL('language-switch.js', document.currentScript.src).href;
  document.head.appendChild(localeLoader);
})();
