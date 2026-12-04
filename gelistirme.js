// winwaystats.com/gelistirme: haftalık geliştirme takvimi + görüş formu (Salih, 2026-12-04).
// Takvim herkese açık (dev_updates, yayınlanmış haftalar). Görüş, uygulamadaki kartın verdiği 1 saatlik biletle gönderilir:
// bilet adresin # kısmında gelir (#t=...), okununca adresten silinir ve bu sekmenin oturumunda tutulur.
const W = window.WWD;
const s = W.s;
const $ = (id) => document.getElementById(id);
const LOCALES = { tr: 'tr-TR', en: 'en-GB', de: 'de-DE', ru: 'ru-RU', es: 'es-ES', fr: 'fr-FR', pt: 'pt-BR', it: 'it-IT', pl: 'pl-PL' };
const locale = LOCALES[W.lang] || 'tr-TR';
const headers = { apikey: W.key, 'Content-Type': 'application/json' };
const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const weekLabel = (iso) => s.week.replace('{{date}}', new Date(`${iso}T12:00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }));

// ---- Bilet ----
let ticket = null;
try {
  const m = location.hash.match(/(?:^#|&)t=([0-9a-f-]{36})/i);
  if (m) {
    ticket = m[1];
    sessionStorage.setItem('ww-dev-ticket', ticket);
    history.replaceState(null, '', location.pathname + location.search);
  } else ticket = sessionStorage.getItem('ww-dev-ticket');
} catch {
  /* tarayıcı depolamayı engelliyorsa bilet sadece bu açılışta */
}

// ---- Takvim ----
function list(rows, kind) {
  const items = rows.filter((r) => r.kind === kind);
  if (!items.length) return '';
  const mark = kind === 'done' ? '✓' : '→';
  return `<h3>${esc(kind === 'done' ? s.done : s.next)}</h3><ul class="dev-list ${kind}">${items
    .map((r) => {
      // "8 Ekim · ..." biçiminde tarih kalın yazılır (Salih, 2026-12-04)
      const txt = r.text?.[W.lang] || r.text?.tr || '';
      const i = txt.indexOf(' · ');
      const body = i > 0 && i < 14 ? `<b>${esc(txt.slice(0, i))}</b> · ${esc(txt.slice(i + 3))}` : esc(txt);
      return `<li><span class="dev-mark">${mark}</span><span>${body}</span></li>`;
    })
    .join('')}</ul>`;
}
async function loadCalendar() {
  const box = $('dev-weeks');
  try {
    const r = await fetch(`${W.url}/rest/v1/dev_updates?select=week,kind,sort,text&published=eq.true&order=week.desc,sort.asc&limit=60`, { headers });
    if (!r.ok) throw new Error(String(r.status));
    const rows = await r.json();
    const weeks = [...new Set(rows.map((x) => x.week))].slice(0, 4);
    if (!weeks.length) {
      box.innerHTML = `<p class="muted">${esc(s.empty)}</p>`;
      return;
    }
    // Son hafta en üstte; görüş formu onun altında; önceki haftalar formun altında (Salih, 2026-12-04)
    const card = (w, current) => {
      const wr = rows.filter((x) => x.week === w);
      return `<section class="card panel dev-week${current ? ' current' : ''}"><h2>${esc(weekLabel(w))}</h2>${list(wr, 'done')}${list(wr, 'next')}</section>`;
    };
    box.innerHTML = card(weeks[0], true);
    const older = weeks.slice(1);
    $('dev-older').innerHTML = older.length ? `<h2 class="dev-older">${esc(s.older)}</h2>${older.map((w) => card(w, false)).join('')}` : '';
  } catch {
    box.innerHTML = `<p class="msg error">${esc(s.loadError)}</p>`;
  }
}

// ---- Görüş formu ----
function setupForm() {
  const form = $('dev-form');
  const msg = $('dev-msg');
  if (!ticket) {
    $('dev-noticket').hidden = false;
    form.hidden = true;
    return;
  }
  let kind = 'oneri';
  form.querySelectorAll('[data-kind]').forEach((b) =>
    b.addEventListener('click', () => {
      kind = b.dataset.kind;
      form.querySelectorAll('[data-kind]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }),
  );
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = $('dev-text').value.trim();
    const btn = $('dev-send');
    msg.textContent = '';
    msg.className = 'msg';
    if (text.length < 5) {
      msg.textContent = s.err.too_short;
      msg.className = 'msg error';
      return;
    }
    btn.disabled = true;
    try {
      const r = await fetch(`${W.url}/rest/v1/rpc/send_feedback_ticket`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ p_ticket: ticket, p_kind: kind, p_message: text, p_lang: W.lang }),
      });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        const code = ['ticket', 'too_short', 'too_long', 'too_many'].find((c) => String(j.message || '').includes(c)) || 'other';
        msg.textContent = s.err[code];
        msg.className = 'msg error';
        return;
      }
      $('dev-text').value = '';
      msg.textContent = s.sent;
      msg.className = 'msg ok';
    } catch {
      msg.textContent = s.err.other;
      msg.className = 'msg error';
    } finally {
      btn.disabled = false;
    }
  });
}

loadCalendar();
setupForm();
