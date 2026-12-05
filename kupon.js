// winwaystats.com/k/?c=KOD: paylaşılan kupon (Salih, 2026-12-05). Kart uygulamadaki tasarımın aynısı: kombine kupon kartı ya da tekli
// tahminlerde tahmin kartı (kişinin o maçtaki bütün tahminleri). Yazılar uygulamanın metinlerinden (W.a). Kod sunucuda (public_coupon) çözülür.
// "Uygulamada aç": winwaystats://kupon/<kimlik>. Tarayıcı dili Türkçe değilse kendi dilindeki sayfaya geçilir.
const W = window.WWC;
const s = W.s;
const A = W.a;
const $ = (id) => document.getElementById(id);
const LANGS = ['tr', 'en', 'de', 'ru', 'es', 'fr', 'pt', 'it', 'pl'];
const LOCALES = { tr: 'tr-TR', en: 'en-GB', de: 'de-DE', ru: 'ru-RU', es: 'es-ES', fr: 'fr-FR', pt: 'pt-BR', it: 'it-IT', pl: 'pl-PL' };
const locale = LOCALES[W.lang] || 'tr-TR';
const esc = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const num = (v, d = 2) => Number(v || 0).toLocaleString(locale, { minimumFractionDigits: d, maximumFractionDigits: d });
const lbl = (k) => String(A[k] ?? '').replace(/:$/, '');
const code = new URLSearchParams(location.search).get('c') || '';
const region = (() => { try { return new Intl.DisplayNames([locale], { type: 'region' }); } catch { return null; } })();

if (W.lang === 'tr') {
  const want = (navigator.language || 'tr').slice(0, 2).toLowerCase();
  let seen = false;
  try { seen = !!sessionStorage.getItem('ww-k-lang'); sessionStorage.setItem('ww-k-lang', '1'); } catch { /* yok */ }
  if (want !== 'tr' && LANGS.includes(want) && !seen) location.replace(`/${want}/k/?c=${encodeURIComponent(code)}`);
}

// Tarih ve saat uygulamadaki gibi: Bugün / Yarın / Dün 12:00, değilse "5 Ara 12:00"
const hhmm = (d) => d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
function shortKickoff(iso) {
  const d = new Date(iso);
  const day = (x) => Math.floor((new Date(x.getFullYear(), x.getMonth(), x.getDate()) - 0) / 86400000);
  const diff = day(d) - day(new Date());
  if (diff === 0) return `${A['date.today']} ${hhmm(d)}`;
  if (diff === 1) return `${A['date.tomorrow']} ${hhmm(d)}`;
  if (diff === -1) return `${A['date.yesterday']} ${hhmm(d)}`;
  return `${String(A['date.shortDay']).replace('{{day}}', d.getDate()).replace('{{month}}', (A['date.monthsShort'] || [])[d.getMonth()] || '')} ${hhmm(d)}`;
}
const fullDate = (iso) => { const d = new Date(iso); return `${d.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' })} ${hhmm(d)}`; };
function comboTag(n) {
  const pr = new Intl.PluralRules(locale).select(n);
  const t = A[`predictions.comboTag_${pr}`] || A['predictions.comboTag'] || '';
  return t.replace('{{count}}', n);
}
const LIVE = ['1H', '2H', 'ET', 'BT', 'P', 'LIVE', 'INT'];
// Maç durumu: canlıda dakika (yeşil), devre arası, bitmişte skor
function matchState(m) {
  if (!m || m.gh == null) return { score: '', note: '', live: false };
  const score = `${m.gh}-${m.ga}`;
  if (m.status === 'HT') return { score, note: A['matches.halfTimeBreak'], live: true };
  if (LIVE.includes(m.status)) return { score, note: m.elapsed ? `${m.elapsed}${m.extra ? '+' + m.extra : ''}′` : '', live: true };
  return { score, note: m.hth != null ? `${A['score.htShort']} ${m.hth}-${m.hta}` : '', live: false };
}
// Ülke adı tarayıcının dilinde (ülke kodundan); İngiltere / İskoçya gibi alt bölge kodlarında sunucudaki ad
const GB = { 'GB-ENG': { tr: 'İngiltere', de: 'England', ru: 'Англия', es: 'Inglaterra', fr: 'Angleterre', pt: 'Inglaterra', it: 'Inghilterra', pl: 'Anglia' },
  'GB-SCT': { tr: 'İskoçya', de: 'Schottland', ru: 'Шотландия', es: 'Escocia', fr: 'Écosse', pt: 'Escócia', it: 'Scozia', pl: 'Szkocja' },
  'GB-WLS': { tr: 'Galler', de: 'Wales', ru: 'Уэльс', es: 'Gales', fr: 'Pays de Galles', pt: 'País de Gales', it: 'Galles', pl: 'Walia' },
  'GB-NIR': { tr: 'Kuzey İrlanda', de: 'Nordirland', ru: 'Северная Ирландия', es: 'Irlanda del Norte', fr: 'Irlande du Nord', pt: 'Irlanda do Norte', it: 'Irlanda del Nord', pl: 'Irlandia Północna' } };
function countryOf(m) {
  if (GB[m.cc]) return GB[m.cc][W.lang] || m.country || '';
  try { return m.cc && region ? region.of(m.cc) : m.country || ''; } catch { return m.country || ''; }
}
const leagueOf = (m) => (m ? [countryOf(m), m.league].filter(Boolean).join(' · ') : '');
const STATUS_TAG = { pending: 'predictions.pending', won: 'predictions.won', lost: 'predictions.lost', void: 'predictions.void' };
function avatar(r) {
  const img = r.avatar ? `<img src="${W.url}/storage/v1/object/public/avatarlar/${esc(r.avatar)}" alt="">` : esc((r.username || '?').slice(0, 1).toUpperCase());
  return `<div class="wc-author"><div class="wc-av">${img}</div><div class="wc-name">${esc(r.username)}</div><div class="wc-brand">WINWAY</div></div>`;
}
const tile = (label, value, color) => `<div class="wc-tile"><span>${esc(label)}</span><b${color ? ` style="color:${color}"` : ''}>${esc(value)}</b></div>`;
const tone = (v) => (v > 0 ? '#5CB85F' : v < 0 ? '#EF5B51' : undefined);

// Kombine (ya da tek) kupon kartı: durum, tarih, "Kombine (n maç)", üç kutu, maç satırları
function couponCard(r) {
  const c = r.coupons[0];
  const legs = c.legs.map((l, i) => {
    const m = r.matches[l.matchId];
    const st = matchState(m);
    const right = st.score ? `<span class="${st.live ? 'wc-live' : 'wc-fin'}">${esc([st.note, st.score].filter(Boolean).join(' · '))}</span>` : '';
    return `<div class="wc-leg ${esc(l.result)}"><div class="wc-no">${i + 1}</div><div><div class="wc-l1"><b>${esc(l.home)} - ${esc(l.away)}</b>${right}</div>
<div class="wc-sub">${esc([leagueOf(m), shortKickoff(l.kickoff)].filter(Boolean).join(' · '))}</div>
<div class="wc-chips"><span class="wc-chip">${esc(l.market)}</span><span class="wc-chip wc-pick">${esc(l.pick)}</span><span class="wc-odds">${num(l.odds)}</span></div></div></div>`;
  }).join('');
  const tiles = [tile(lbl('predictions.totalOdds'), num(c.total_odds)), tile(lbl('predictions.stake'), `₵${num(c.stake, 0)}`), tile(lbl('predictions.potential'), `₵${num(c.stake * c.total_odds, 0)}`)];
  if (c.points != null) tiles.push(tile(A['myCoupons.points'], `${c.points > 0 ? '+' : ''}${num(c.points)}`, tone(c.points)));
  return `<div class="wc ${esc(c.status)}">${avatar(r)}
<div class="wc-head"><span class="wc-tag ${esc(c.status)}">${esc(lbl(STATUS_TAG[c.status]))}</span><span class="wc-date">${esc(fullDate(c.created_at))}</span>${c.legs.length > 1 ? `<span class="wc-tag">${esc(comboTag(c.legs.length))}</span>` : ''}</div>
<div class="wc-tiles">${tiles.join('')}</div><div class="wc-legs">${legs}</div></div>`;
}

// Tahmin kartı: kişinin bir maçtaki tekli tahminleri (uygulamadaki MatchGroupCard)
function placedAt(c) {
  const clock = c.legs[0]?.clock;
  if (clock == null) return hhmm(new Date(c.created_at));
  if (clock === 4599) return A['pisagolGroup.atHalfTime'];
  const min = Math.floor(clock / 100), ex = clock % 100;
  return ex ? `${min}+${ex}'` : `${min}'`;
}
function groupCard(r) {
  const list = r.coupons;
  const first = list[0].legs[0];
  const m = r.matches[first.matchId];
  const st = matchState(m);
  const open = list.filter((c) => c.status === 'pending');
  const pending = open.length > 0;
  const netOf = (c) => (c.status === 'won' ? c.payout - c.stake : c.status === 'lost' ? -c.stake : 0);
  const net = list.reduce((a, c) => a + netOf(c), 0);
  const won = list.filter((c) => c.status === 'won').length;
  const voided = list.filter((c) => c.status === 'void').length;
  const points = list.reduce((a, c) => a + (c.points || 0), 0);
  const settled = open.length < list.length;
  const tiles = pending
    ? [tile(A['pisagolGroup.tips'], String(list.length)), tile(A['pisagolGroup.atStake'], `${num(open.reduce((a, c) => a + c.stake, 0), 0)} ₵`),
       tile(A['pisagolGroup.potential'], `${num(Math.round(open.reduce((a, c) => a + c.stake * c.total_odds, 0)), 0)} ₵`),
       tile(A['pisagolGroup.netSoFar'], settled ? `${net > 0 ? '+' : ''}${num(Math.round(net), 0)} ₵` : '—', settled ? tone(net) : undefined)]
    : [tile(A['pisagolGroup.tips'], String(list.length)), tile(A['pisagolGroup.won'], `${won}/${list.length - voided}`),
       tile(A['pisagolGroup.points'], `${points > 0 ? '+' : ''}${num(points)}`, tone(points)), tile(A['pisagolGroup.net'], `${net > 0 ? '+' : ''}${num(Math.round(net), 0)} ₵`, tone(net))];
  const rows = list.map((c, i) => {
    const l = c.legs[0];
    const tail = c.status === 'pending' ? lbl('predictions.pending') : c.points != null ? `${c.points > 0 ? '+' : ''}${num(c.points)}` : lbl(STATUS_TAG[c.status]);
    return `<div class="wc-leg ${esc(c.status)}"><div class="wc-no">${i + 1}</div><div><div class="wc-chips" style="margin-top:0"><span class="wc-chip">${esc(l.market)}</span><span class="wc-chip wc-pick">${esc(l.pick)}</span></div>
<div class="wc-chips"><span class="wc-sub" style="margin:0">${esc([placedAt(c), `${num(c.stake, 0)} ₵`, tail].join(' · '))}</span><span class="wc-odds">${num(l.odds)}</span></div></div></div>`;
  }).join('');
  const edge = pending ? '' : net > 0 ? ' won' : net < 0 ? ' lost' : '';
  return `<div class="wc${edge}">${avatar(r)}
<div class="wc-title"><div><b>${esc(first.home)} -<br>${esc(first.away)}</b><div class="wc-sub">${esc([leagueOf(m), shortKickoff(first.kickoff)].filter(Boolean).join(' · '))}</div></div>
${st.score ? `<div class="wc-score${st.live ? ' live' : ''}"><b>${esc(st.score)}</b><span>${esc(st.note)}</span></div>` : ''}</div>
<div class="wc-tiles">${tiles.join('')}</div><div class="wc-legs">${rows}</div></div>`;
}

async function load() {
  const box = $('k-card');
  if (!/^[0-9A-Za-z]{4,12}$/.test(code)) {
    box.innerHTML = `<p class="muted">${esc(s.notFound)}</p>`;
    return;
  }
  try {
    const res = await fetch(`${W.url}/rest/v1/rpc/public_coupon`, { method: 'POST', headers: { apikey: W.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_code: code }) });
    const r = await res.json();
    if (!res.ok || !r || !r.id || !Array.isArray(r.coupons) || !r.coupons.length) throw new Error('yok');
    $('k-by').textContent = s.by.replace('{{user}}', r.username);
    box.innerHTML = (r.kind === 'group' ? groupCard(r) : couponCard(r)) + `<p class="wc-likes">♥ ${esc(s.likes.replace('{{n}}', num(r.likes, 0)))}</p>`;
    $('k-open').href = `winwaystats://kupon/${r.id}`;
    $('k-open').hidden = false;
  } catch {
    box.innerHTML = `<p class="muted">${esc(s.notFound)}</p>`;
  }
}
load();
