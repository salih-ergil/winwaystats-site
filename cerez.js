// winwaystats.com çerez izni ve Meta pikseli (Salih, 2026-12-12). Piksel yalnızca "Kabul et"ten sonra yüklenir; "Reddet"te hiçbir
// reklam çerezi yüklenmez. Seçim tarayıcıda saklanır (ws-cerez: kabul / red); alt bilgideki "Çerez tercihleri" bandı yeniden açar.
// Sadece piksel açık sayfalarda yüklenir (ana sayfa, yasal metinler, yazılar); kayıt, Verilerim, Hesap Silme, kupon ve Partners'ta yok.
// Meta'nın otomatik yapılandırması (düğme / form bilgisi toplama) kapalı; sayfa görüntüleme (PageView) ve mağaza düğmesi tıklaması
// (StoreClick, store: app_store / google_play) gönderilir.
(function () {
  var KEY = 'ws-cerez';
  var script = document.currentScript;
  var id = script && script.getAttribute('data-pixel');
  var loaded = false;

  function get() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function set(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
  }
  function bar() { return document.getElementById('cerez-bant'); }
  function show() { var b = bar(); if (b) b.hidden = false; }
  function hide() { var b = bar(); if (b) b.hidden = true; }

  function load() {
    if (loaded || !id) return;
    loaded = true;
    /* Meta'nın resmi yükleme kodu */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0;
      t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('set', 'autoConfig', false, id);
    window.fbq('init', id);
    window.fbq('track', 'PageView');
  }

  // Rıza geri alınınca Meta çerezleri silinir; sayfa yenilenince piksel yüklenmez
  function clearMeta() {
    var host = location.hostname.replace(/^www\./, '');
    ['_fbp', '_fbc'].forEach(function (n) {
      document.cookie = n + '=; Max-Age=0; path=/';
      document.cookie = n + '=; Max-Age=0; path=/; domain=.' + host;
    });
  }

  function init() {
    var c = get();
    if (c === 'kabul') load();
    else if (c !== 'red') show();
    // Mağaza düğmesi: izin verilmişse Meta'ya "StoreClick" olayı (bağlantı yeni sekmede açılır, sayfa olayı gönderebilir)
    document.addEventListener('click', function (e) {
      var m = e.target && e.target.closest ? e.target.closest('[data-magaza]') : null;
      if (m && loaded && window.fbq) window.fbq('trackCustom', 'StoreClick', { store: m.getAttribute('data-magaza') });
    });
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-cerez]') : null;
      if (!t) return;
      e.preventDefault();
      var a = t.getAttribute('data-cerez');
      if (a === 'kabul') {
        set('kabul');
        hide();
        load();
      } else if (a === 'red') {
        var was = get() === 'kabul' || loaded;
        set('red');
        hide();
        if (was) {
          clearMeta();
          location.reload();
        }
      } else if (a === 'ayar') {
        show();
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
