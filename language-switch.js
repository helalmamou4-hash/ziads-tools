(function () {
  'use strict';

  var nav = document.querySelector('.main-nav');
  if (!nav) return;

  var pageName = location.pathname.split('/').filter(Boolean).pop() || 'index.html';
  if (!/\.html$/i.test(pageName)) pageName = 'index.html';
  var supportedPages = {
    'index.html': true,
    'app-applock.html': true,
    'app-baqti.html': true,
    'app-dialer.html': true,
    'app-kameen.html': true,
    'app-khazna.html': true,
    'app-motasfa7.html': true,
    'app-mushaf.html': true,
    'app-neoplayer.html': true,
    'app-salat.html': true,
    'app-scanpdf.html': true,
    'app-shir-2.html': true,
    'app-speed.html': true,
    'app-status-saver.html': true,
    'app-taqweemi.html': true,
    'app-wa-cleaner.html': true,
    'app-zaka.html': true
  };
  if (!supportedPages[pageName]) return;

  var storageKey = 'ziads-tools-language';
  var url = new URL(window.location.href);
  var requested = url.searchParams.get('lang');
  var language = requested === 'en' || requested === 'ar' ? requested : 'ar';
  try {
    if (requested === 'en' || requested === 'ar') {
      window.localStorage.setItem(storageKey, requested);
    } else {
      language = window.localStorage.getItem(storageKey) === 'en' ? 'en' : 'ar';
    }
  } catch (e) {
    language = requested === 'en' ? 'en' : 'ar';
  }

  if (requested !== language) {
    if (language === 'en') url.searchParams.set('lang', 'en');
    else url.searchParams.delete('lang');
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  }

  var picker = document.createElement('select');
  picker.className = 'language-picker';
  picker.setAttribute('aria-label', language === 'en' ? 'Language' : 'اللغة');
  picker.title = language === 'en' ? 'Choose language' : 'اختار اللغة';
  picker.style.cssText = 'appearance:none;-webkit-appearance:none;background:rgba(255,255,255,.055);color:inherit;border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:7px 10px;font:inherit;font-size:11px;font-weight:700;line-height:1.2;min-width:78px;text-align:center;cursor:pointer;outline:none;';
  var arabicOption = document.createElement('option');
  arabicOption.value = 'ar';
  arabicOption.textContent = 'العربية';
  var englishOption = document.createElement('option');
  englishOption.value = 'en';
  englishOption.textContent = 'English';
  picker.appendChild(arabicOption);
  picker.appendChild(englishOption);
  picker.value = language;
  nav.appendChild(picker);

  picker.addEventListener('change', function () {
    var nextLanguage = picker.value === 'en' ? 'en' : 'ar';
    try { window.localStorage.setItem(storageKey, nextLanguage); } catch (e) {}
    var nextUrl = new URL(window.location.href);
    if (nextLanguage === 'en') nextUrl.searchParams.set('lang', 'en');
    else nextUrl.searchParams.delete('lang');
    window.location.assign(nextUrl.pathname + nextUrl.search + nextUrl.hash);
  });

  if (language !== 'en') return;

  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
  var directionStyle = document.createElement('style');
  directionStyle.textContent = 'html[dir="ltr"] .menu a,html[dir="ltr"] .menu button{text-align:left}html[dir="ltr"] .detail-updated,html[dir="ltr"] .detail-layout .dl,html[dir="ltr"] .detail-layout .facts dd.ltr{text-align:left}html[dir="ltr"] .detail-layout ul.feat li{padding:8px 9px 8px 24px}html[dir="ltr"] .detail-layout ul.feat li:before{right:auto;left:10px}@media(max-width:720px){html[dir="ltr"] .detail-layout ul.feat li{padding:7px 7px 7px 20px}html[dir="ltr"] .detail-layout ul.feat li:before{left:8px}}';
  document.head.appendChild(directionStyle);

  var scriptUrl = document.currentScript && document.currentScript.src
    ? document.currentScript.src
    : new URL('language-switch.js', document.baseURI).href;
  fetch(new URL('languages/en.json', scriptUrl), { cache: 'no-cache' })
    .then(function (response) {
      if (!response.ok) throw new Error('English text unavailable');
      return response.json();
    })
    .then(function (pack) {
      var dictionary = pack.translations || {};
      var keys = Object.keys(dictionary).sort(function (a, b) { return b.length - a.length; });

      function westernDigits(value) {
        return value.replace(/[٠-٩۰-۹]/g, function (digit) {
          var code = digit.charCodeAt(0);
          return String(code >= 0x06f0 && code <= 0x06f9 ? code - 0x06f0 : code - 0x0660);
        });
      }

      function translate(value) {
        if (Object.prototype.hasOwnProperty.call(dictionary, value)) return dictionary[value];
        var result = value;
        for (var i = 0; i < keys.length; i++) {
          if (result.indexOf(keys[i]) !== -1) result = result.split(keys[i]).join(dictionary[keys[i]]);
        }
        result = result.replace(/^\s*(\d+)\s+تطبيقات?\s*$/, '$1 apps');
        result = result.replace(/^\s*(\d+)\s+تطبيق\s*$/, '$1 apps');
        return westernDigits(result);
      }

      function translateTextNode(node) {
        if (!node || !node.parentElement) return;
        var parent = node.parentElement;
        if (parent.closest('script,style,noscript,template,iframe,ins.adsbygoogle,.adsbygoogle,.ad-box,[data-ad-client],[data-ad-slot]')) return;
        var original = node.nodeValue;
        var trimmed = original.trim();
        if (!trimmed) return;
        var result = translate(trimmed);
        if (result !== trimmed) node.nodeValue = original.replace(trimmed, result);
      }

      function translateAttributes(root) {
        var elements = root.nodeType === 1 ? [root] : [];
        if (root.querySelectorAll) elements = elements.concat(Array.from(root.querySelectorAll('*')));
        var attributes = ['alt', 'aria-label', 'placeholder', 'title', 'content', 'data-search', 'data-name'];
        elements.forEach(function (element) {
          if (element.closest('iframe,ins.adsbygoogle,.adsbygoogle,.ad-box,[data-ad-client],[data-ad-slot]')) return;
          attributes.forEach(function (name) {
            if (!element.hasAttribute(name)) return;
            var original = element.getAttribute(name);
            var result = translate(original);
            if (result !== original) element.setAttribute(name, result);
          });
        });
      }

      function translatePage() {
        var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        var nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.forEach(translateTextNode);
        translateAttributes(document.documentElement);
      }

      translatePage();

      var observer = new MutationObserver(function (records) {
        records.forEach(function (record) {
          if (record.type === 'characterData') translateTextNode(record.target);
          if (record.type === 'childList') {
            record.addedNodes.forEach(function (node) {
              if (node.nodeType === 3) translateTextNode(node);
              else if (node.nodeType === 1) {
                var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
                var textNodes = [];
                while (walker.nextNode()) textNodes.push(walker.currentNode);
                textNodes.forEach(translateTextNode);
                translateAttributes(node);
              }
            });
          }
        });
      });
      observer.observe(document.body, { subtree: true, childList: true, characterData: true });

      document.querySelectorAll('a[href]').forEach(function (link) {
        var target;
        try { target = new URL(link.href, window.location.href); } catch (e) { return; }
        if (target.origin !== window.location.origin) return;
        if (!/\.html$/.test(target.pathname) && !/\/ziads-tools\/?$/.test(target.pathname)) return;
        target.searchParams.set('lang', 'en');
        link.href = target.href;
      });
      window.__ziadsToolsLocale = { language: 'en', translatedStrings: keys.length };
    })
    .catch(function () {
      window.__ziadsToolsLocale = { language: 'en', error: 'Translation data did not load' };
    });
})();
