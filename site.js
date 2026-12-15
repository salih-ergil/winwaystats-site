(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;
  var root = document.documentElement;

  /* Görünme animasyonu */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(function (el, i) {
    var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
    el.style.setProperty('--rd', Math.min(sib, 6) * 0.08 + 's');
    io.observe(el);
  });

  /* Menü kaydırınca koyulaşır */
  var nav = document.getElementById('nav');
  addEventListener('scroll', function () { nav.classList.toggle('solid', scrollY > 30); }, { passive: true });

  /* İmleç ışığı + giriş telefonu ve çiplerin derinlik hareketi */
  var heroPhone = document.getElementById('heroPhone');
  var chips = document.querySelectorAll('.chip');
  var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  function frame() {
    cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
    if (heroPhone) {
      heroPhone.style.transform = 'rotateY(' + (cx * 16) + 'deg) rotateX(' + (-cy * 12) + 'deg)';
      heroPhone.style.setProperty('--glare', String(0.35 + (cx + 1) * 0.3));
    }
    chips.forEach(function (c) {
      var d = parseFloat(c.dataset.depth || '1');
      c.style.transform = 'translate3d(' + (cx * 22 * d) + 'px,' + (cy * 18 * d) + 'px,0)';
    });
    if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) raf = requestAnimationFrame(frame); else raf = 0;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  if (!reduce) {
    if (fine) {
      addEventListener('pointermove', function (e) {
        root.style.setProperty('--mx', e.clientX + 'px');
        root.style.setProperty('--my', e.clientY + 'px');
        tx = (e.clientX / innerWidth) * 2 - 1;
        ty = (e.clientY / innerHeight) * 2 - 1;
        kick();
      }, { passive: true });
    } else {
      // Telefonda imleç yok: kaydırdıkça hafif dönüş, ışık ekranın ortasında gezinir
      addEventListener('scroll', function () {
        var p = Math.min(scrollY / innerHeight, 1);
        tx = Math.sin(p * Math.PI) * 0.6; ty = p * 0.5;
        root.style.setProperty('--mx', (50 + Math.sin(scrollY / 400) * 30) + 'vw');
        root.style.setProperty('--my', (30 + p * 30) + 'vh');
        kick();
      }, { passive: true });
      var t0 = performance.now();
      (function idle(t) {
        if (scrollY < 10) { tx = Math.sin((t - t0) / 1800) * 0.35; ty = Math.cos((t - t0) / 2300) * 0.2; kick(); }
        requestAnimationFrame(idle);
      })(t0);
    }
  }

  /* Mıknatıslı düğmeler */
  if (fine && !reduce) {
    document.querySelectorAll('.magnet').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.2) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.3) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* Kartlar imlece göre eğilir, ışık imleci izler */
  if (fine && !reduce) {
    document.querySelectorAll('.tiltc').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--cx', x * 100 + '%'); c.style.setProperty('--cy', y * 100 + '%');
        c.style.transform = 'rotateY(' + ((x - 0.5) * 10) + 'deg) rotateX(' + ((0.5 - y) * 10) + 'deg) translateZ(0)';
      });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });
    var pis = document.getElementById('pisPhone');
    if (pis) {
      pis.parentElement.addEventListener('pointermove', function (e) {
        var r = pis.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        pis.style.transform = 'rotateY(' + Math.max(-14, Math.min(14, x * 18)) + 'deg) rotateX(' + Math.max(-10, Math.min(10, -y * 12)) + 'deg)';
      });
    }
  }

  /* Manifesto: kaydırdıkça kelime kelime yanar */
  var words = document.getElementById('words');
  if (words) {
    var hl = (words.dataset.hl || '').split('|');
    words.innerHTML = words.textContent.trim().split(/\s+/).map(function (w) {
      return '<span' + (hl.indexOf(w) >= 0 ? ' data-hl' : '') + '>' + w + '</span> ';
    }).join('');
    var spans = words.querySelectorAll('span');
    var lightWords = function () {
      var r = words.getBoundingClientRect();
      var p = (innerHeight * 0.8 - r.top) / (r.height + innerHeight * 0.35);
      var n = Math.round(Math.max(0, Math.min(1, p)) * spans.length);
      spans.forEach(function (s, i) { s.classList.toggle('lit', i < n); s.classList.toggle('hl', i < n && s.hasAttribute('data-hl')); });
    };
    if (reduce) spans.forEach(function (s) { s.classList.add('lit'); });
    else { addEventListener('scroll', lightWords, { passive: true }); lightWords(); }
  }

  /* Nasıl çalışır: adım ekrana gelince telefon ekranı değişir */
  var shots = document.querySelectorAll('#storyPhone img');
  var steps = document.querySelectorAll('.step');
  var sio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      steps.forEach(function (s) { s.classList.toggle('active', s === e.target); });
      var k = e.target.dataset.shot;
      shots.forEach(function (im) { im.classList.toggle('on', im.dataset.key === k); });
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  steps.forEach(function (s) { sio.observe(s); });

  /* Sayılar sayarak artar */
  var fmt = new Intl.NumberFormat(root.lang || 'tr');
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      var el = e.target, to = +el.dataset.count, pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
      if (reduce) { el.textContent = pre + fmt.format(to) + suf; return; }
      var t0 = performance.now(), dur = 1600;
      (function step(t) {
        var p = Math.min(1, (t - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - p, 3)));
        el.textContent = pre + fmt.format(v) + suf;
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach(function (el) { cio.observe(el); });

  /* Canlı maç sayacı (herkese açık maç tablosundan; okunamazsa kutu gizli kalır) */
  var cfg = window.WW_LIVE;
  if (cfg && window.fetch) {
    var h = { apikey: cfg.key, Prefer: 'count=exact', Range: '0-0' };
    var count = function (q) {
      return fetch(cfg.url + '/rest/v1/football_fixtures?select=id&' + q, { headers: h }).then(function (r) {
        var cr = r.headers.get('content-range') || ''; var n = parseInt(cr.split('/')[1], 10); return isNaN(n) ? null : n;
      });
    };
    var d0 = new Date(); d0.setHours(0, 0, 0, 0); var d1 = new Date(d0.getTime() + 864e5);
    var load = function () {
      Promise.all([
        count('status=in.(1H,2H,HT,ET,BT,P,LIVE)'),
        count('kickoff=gte.' + d0.toISOString() + '&kickoff=lt.' + d1.toISOString()),
      ]).then(function (r) {
        if (r[0] == null || r[1] == null) return;
        document.getElementById('liveNow').textContent = fmt.format(r[0]);
        document.getElementById('liveToday').textContent = fmt.format(r[1]);
        document.getElementById('live').hidden = false;
      }).catch(function () {});
    };
    load(); setInterval(load, 60000);
  }

  // Ekran galerisi: kendiliğinden kayar; parmakla / fareyle sürüklenir, bırakınca kayarak yavaşlar, 1,5 sn sonra devam eder
  var gv = document.getElementById('gView'), gt = document.getElementById('gTrack');
  if (gv && gt) {
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var x = 0, vel = 0, drag = null, hover = false, resumeAt = 0, last = 0, visible = false, half = 0;
    var measure = function () { half = gt.scrollWidth / 2; };
    measure(); addEventListener('resize', measure); addEventListener('load', measure);
    var wrap = function () { if (half > 0) x = ((x % half) + half) % half; };
    var paint = function () { gt.style.transform = 'translate3d(' + (-x).toFixed(2) + 'px,0,0)'; };
    gv.addEventListener('pointerdown', function (e) {
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x0: x, lx: e.clientX, lt: e.timeStamp, on: e.pointerType === 'mouse' };
      vel = 0;
      if (drag.on) { try { gv.setPointerCapture(e.pointerId); } catch (_) {}; gv.classList.add('drag'); }
    });
    gv.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!drag.on) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
        drag.on = true; try { gv.setPointerCapture(e.pointerId); } catch (_) {};
      }
      x = drag.x0 - dx; wrap();
      var dt = e.timeStamp - drag.lt; if (dt > 0) vel = -(e.clientX - drag.lx) / dt * 16;
      drag.lx = e.clientX; drag.lt = e.timeStamp; paint();
    });
    var end = function (e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      drag = null; gv.classList.remove('drag'); resumeAt = performance.now() + 1500;
    };
    gv.addEventListener('pointerup', end); gv.addEventListener('pointercancel', end); gv.addEventListener('lostpointercapture', end);
    if (matchMedia('(hover:hover)').matches) {
      gv.addEventListener('mouseenter', function () { hover = true; });
      gv.addEventListener('mouseleave', function () { hover = false; resumeAt = performance.now() + 600; });
    }
    // Görseller galeriye yaklaşınca topluca iner (sayfanın açılışını yavaşlatmaz, kayarken boşluk olmaz)
    var pre = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { pre.disconnect(); gt.querySelectorAll('img').forEach(function (im) { im.loading = 'eager'; }); } }, { rootMargin: '1800px 0px' });
    pre.observe(gv);
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { rootMargin: '200px 0px' }).observe(gv);
    var tick = function (t) {
      var dt = last ? Math.min(t - last, 50) : 16; last = t;
      if (visible && !drag) {
        if (Math.abs(vel) > 0.05) { x += vel * dt / 16; vel *= Math.pow(0.94, dt / 16); wrap(); paint(); }
        else if (!reduce && !hover && t > resumeAt) { x += dt * 0.035; wrap(); paint(); }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // Sabit menü
  var mb = document.getElementById('menuBtn'), mn = document.getElementById('menu');
  if (mb && mn) {
    var setMenu = function (open) { mn.hidden = !open; mb.setAttribute('aria-expanded', String(open)); mb.setAttribute('aria-label', open ? mb.dataset.close : mb.dataset.open); };
    mb.addEventListener('click', function () { setMenu(mn.hidden); });
    mn.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('click', function (e) { if (!mn.hidden && !mn.contains(e.target) && !mb.contains(e.target)) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mn.hidden) { setMenu(false); mb.focus(); } });
  }

  // Yasal metinler: geniş ekranda içindekiler açık durur, okunan bölüm işaretlenir
  var toc = document.getElementById('toc');
  if (toc) {
    var wide = matchMedia('(min-width:1000px)');
    var fit = function () { toc.open = wide.matches; };
    fit(); wide.addEventListener('change', fit);
    var tl = toc.querySelectorAll('a');
    toc.querySelector('summary').addEventListener('click', function (e) { if (wide.matches) e.preventDefault(); });
    tl.forEach(function (a) { a.addEventListener('click', function () { if (!wide.matches) toc.open = false; }); });
    var tio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        tl.forEach(function (a) {
          var on = a.hash === '#' + e.target.id;
          a.classList.toggle('on', on);
          if (on && wide.matches) { var n = a.parentElement; n.scrollTop = a.offsetTop - n.clientHeight / 2; }
        });
      });
    }, { rootMargin: '-15% 0px -75% 0px' });
    document.querySelectorAll('.legal section').forEach(function (x) { tio.observe(x); });
  }
})();
