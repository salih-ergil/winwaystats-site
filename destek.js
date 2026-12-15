// Duruş sayfası destek kutusu (Salih, 2026-12-15): kurum okuyucunun ülkesine göre gösterilir, uygulamadaki gibi.
// Ülke cihazın saat diliminden bulunur; IP'ye bakılmaz, hiçbir yere istek gitmez, seçim saklanmaz. Yanlışsa okuyucu listeden değiştirir.
(() => {
  const box = document.getElementById('destek');
  const data = document.getElementById('destek-veri');
  if (!box || !data) return;
  const D = JSON.parse(data.textContent);
  const $ = (id) => document.getElementById(id);

  function ulke() {
    let tz = '';
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch {}
    if (D.zones[tz]) return D.zones[tz];
    // Listede olmayan bir ülke (Asia/Tokyo gibi): uluslararası hizmet
    if (tz.includes('/') && !tz.startsWith('Etc/')) return 'OTHER';
    const region = (navigator.language || '').split('-').pop().toUpperCase();
    return region.length === 2 && navigator.language.includes('-') && D.orgs[region] ? region : D.def;
  }

  function goster(code) {
    const o = D.orgs[code];
    $('destek-ad').textContent = o.name;
    $('destek-not').textContent = o.note;
    $('destek-not').hidden = !o.note;
    const btn = $('destek-no');
    btn.href = o.tel || o.url;
    btn.classList.toggle('uzun', !o.phone || o.phone.length > 4);
    if (o.tel) {
      btn.removeAttribute('target');
      btn.removeAttribute('rel');
    } else {
      btn.target = '_blank';
      btn.rel = 'noopener';
    }
    btn.querySelector('b').textContent = o.phone || D.site;
    btn.querySelector('span').textContent = o.phone ? D.call : '';
    const web = $('destek-web');
    web.hidden = !(o.phone && o.url);
    if (o.url) web.href = o.url;
  }

  const sel = $('destek-ulke');
  sel.value = ulke();
  goster(sel.value);
  sel.addEventListener('change', () => goster(sel.value));
  $('destek-sec').hidden = false;
})();
