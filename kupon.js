// winwaystats.com/k/?c=KOD: paylaşılan kupon (Salih, 2026-12-05). Kod sunucuda (public_coupon) kupona çevrilir; giriş gerekmez.
// "Uygulamada aç": winwaystats://kupon/<kimlik> (uygulama yüklüyse açılır). Tarayıcı dili Türkçe değilse kendi dilindeki sayfaya geçilir.
const W = window.WWC;
const s = W.s;
const $ = (id) => document.getElementById(id);
const LANGS = ['tr', 'en', 'de', 'ru', 'es', 'fr', 'pt', 'it', 'pl'];
const LOCALES = { tr: 'tr-TR', en: 'en-GB', de: 'de-DE', ru: 'ru-RU', es: 'es-ES', fr: 'fr-FR', pt: 'pt-BR', it: 'it-IT', pl: 'pl-PL' };
const locale = LOCALES[W.lang] || 'tr-TR';
const esc = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const num = (v, d = 2) => Number(v).toLocaleString(locale, { minimumFractionDigits: d, maximumFractionDigits: d });
const code = new URLSearchParams(location.search).get('c') || '';

// Türkçe sayfaya gelen, tarayıcısı başka bir dilde olan ziyaretçi kendi diline (bir kez)
if (W.lang === 'tr') {
  const want = (navigator.language || 'tr').slice(0, 2).toLowerCase();
  if (want !== 'tr' && LANGS.includes(want) && !sessionStorage.getItem('ww-k-lang')) {
    try { sessionStorage.setItem('ww-k-lang', '1'); } catch { /* yok */ }
    location.replace(`/${want}/k/?c=${encodeURIComponent(code)}`);
  }
}

const RESULT = { won: '✓', lost: '✗', void: '↺', pending: '…' };
async function load() {
  const box = $('k-card');
  if (!/^[0-9A-Za-z]{4,12}$/.test(code)) {
    box.innerHTML = `<p class="muted">${esc(s.notFound)}</p>`;
    return;
  }
  try {
    const r = await fetch(`${W.url}/rest/v1/rpc/public_coupon`, { method: 'POST', headers: { apikey: W.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_code: code }) });
    const c = await r.json();
    if (!r.ok || !c || !c.id) throw new Error('yok');
    const legs = c.selections || [];
    $('k-by').textContent = s.by.replace('{{user}}', c.username);
    const rows = legs
      .map((l) => {
        const when = l.kickoff ? new Date(l.kickoff).toLocaleString(locale, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
        return `<li class="k-leg k-${esc(l.result)}"><div class="k-match"><b>${esc(l.home)} - ${esc(l.away)}</b><span class="muted">${esc(when)}</span></div>
<div class="k-pick"><span class="k-chip">${esc(l.market)}</span><span class="k-chip k-sel">${esc(l.pick)}</span><span class="k-odds">${num(l.odds)}</span><span class="k-res" aria-hidden="true">${RESULT[l.result] || ''}</span></div></li>`;
      })
      .join('');
    const kind = legs.length > 1 ? s.combo.replace('{{n}}', legs.length) : s.single;
    box.innerHTML = `<div class="k-head"><span class="k-badge k-${esc(c.status)}">${esc(s.status[c.status] || '')}</span><span class="muted">${esc(new Date(c.created_at).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' }))}</span><span class="k-badge">${esc(kind)}</span></div>
<ul class="k-legs">${rows}</ul>
<div class="k-tiles"><div><span>${esc(s.totalOdds)}</span><b>${num(c.total_odds)}</b></div><div><span>${esc(s.stake)}</span><b>₵${num(c.stake, 0)}</b></div><div><span>${esc(s.potential)}</span><b>₵${num(c.potential_payout, 0)}</b></div></div>
<p class="muted k-likes">♥ ${esc(s.likes.replace('{{n}}', num(c.likes, 0)))}</p>`;
    $('k-open').href = `winwaystats://kupon/${c.id}`;
    $('k-open').hidden = false;
  } catch {
    box.innerHTML = `<p class="muted">${esc(s.notFound)}</p>`;
  }
}
load();
