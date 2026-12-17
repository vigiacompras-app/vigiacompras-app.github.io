// Vigía — sitio web. No hace falta tocar este archivo: lo editable está en ajustes.js (o usa editor.html).
(function () {
  const DEF = {
    colores: { marca: '#2F80ED', marcaOscuro: '#1E3A8A', acento: '#E11D74', dorado: '#F5B301' },
    fuente: 'Inter', esquinas: 16, secciones: {}, textos: {}, precios: {},
    regiones: { alto: [], bajo: [] }, compra: { activo: true, enlaces: {} }, apps: {},
    obrasBeneficasPct: 10, tiendaChrome: '', sitio: 'https://vigiacompras.com',
    correo: 'soporte@vigiacompras.com', redes: {}, blackFriday: '2026-11-27'
  };
  const merge = (a, b) => { const o = Object.assign({}, a); for (const k in (b || {})) o[k] = (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) ? merge(a[k] || {}, b[k]) : b[k]; return o; };
  let S = merge(DEF, window.VIGIA_SITE || {});

  // ----- Región de precios (igual que la extensión: alto / medio / bajo según el país) -----
  const TZC = { 'America/Bogota': 'CO', 'America/Mexico_City': 'MX', 'America/Monterrey': 'MX', 'America/Tijuana': 'MX', 'America/Cancun': 'MX', 'America/Santiago': 'CL', 'America/Lima': 'PE', 'America/Guayaquil': 'EC', 'America/Caracas': 'VE', 'America/Montevideo': 'UY', 'America/Asuncion': 'PY', 'America/La_Paz': 'BO', 'America/Costa_Rica': 'CR', 'America/Panama': 'PA', 'America/Guatemala': 'GT', 'America/El_Salvador': 'SV', 'America/Tegucigalpa': 'HN', 'America/Managua': 'NI', 'America/Santo_Domingo': 'DO', 'America/Puerto_Rico': 'PR', 'America/Sao_Paulo': 'BR', 'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US', 'America/Phoenix': 'US', 'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'Europe/Madrid': 'ES', 'Europe/Lisbon': 'PT', 'Europe/Paris': 'FR', 'Europe/Berlin': 'DE', 'Europe/Rome': 'IT', 'Europe/London': 'GB', 'Europe/Amsterdam': 'NL', 'Europe/Zurich': 'CH', 'Europe/Oslo': 'NO', 'Europe/Stockholm': 'SE', 'Atlantic/Reykjavik': 'IS', 'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA', 'Asia/Qatar': 'QA', 'Asia/Kuwait': 'KW', 'Asia/Muscat': 'OM', 'Asia/Bahrain': 'BH', 'Asia/Amman': 'JO', 'Europe/Helsinki': 'FI', 'Europe/Copenhagen': 'DK', 'Asia/Kolkata': 'IN', 'Asia/Tokyo': 'JP', 'Australia/Sydney': 'AU' };
  function guessCountry() {
    try { const q = new URLSearchParams(location.search).get('pais'); if (q && /^[a-z]{2}$/i.test(q)) return q.toUpperCase(); } catch (e) {}
    try { const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; if (TZC[tz]) return TZC[tz]; if (tz.startsWith('America/Argentina')) return 'AR'; } catch (e) {}
    const m = (navigator.languages || [navigator.language || '']).join(' ').match(/-([A-Z]{2})\b/);
    return m ? m[1] : '';
  }
  const COUNTRY = guessCountry();
  function tier() {
    try { const q = new URLSearchParams(location.search).get('region'); if (['alto', 'medio', 'bajo'].includes(q)) return q; } catch (e) {}
    const r = S.regiones || {};
    if ((r.alto || []).includes(COUNTRY)) return 'alto';
    if ((r.bajo || []).includes(COUNTRY)) return 'bajo';
    return 'medio';
  }
  // Precios: formato nuevo { alto: {plan: [mes, año]}, medio: …, bajo: … } o el antiguo { plan: [mes, año] }
  function priceOf(plan) {
    const p = S.precios || {}, t = tier();
    if (p[t] && p[t][plan]) return p[t][plan];
    if (p.medio && p.medio[plan]) return p.medio[plan];
    return Array.isArray(p[plan]) ? p[plan] : null;
  }

  const html = document.documentElement;
  const $$ = s => document.querySelectorAll(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const FACT = {}; // textos de fábrica
  $$('[data-txt] [data-l]').forEach(el => { FACT[el.parentElement.dataset.txt + '_' + el.dataset.l] = el.innerHTML; });
  // 14 idiomas: español e inglés vienen en cada página; los demás se cargan de idiomas/<código>.js
  const ALL_LANGS = { es: 'Español', en: 'English', pt: 'Português', fr: 'Français', de: 'Deutsch', it: 'Italiano', zh: '中文', ja: '日本語', ko: '한국어', hi: 'हिन्दी', id: 'Bahasa Indonesia', ru: 'Русский', tr: 'Türkçe', ar: 'العربية' };
  const LISTOS = ['es','en','pt','fr','de','it','zh','ja','ko','hi','id','ru','tr','ar']; // idiomas ya traducidos (se agregan a medida que quedan listos)
  const LANGS = Object.fromEntries(Object.entries(ALL_LANGS).filter(([k]) => LISTOS.includes(k)));
  let lang = 'es', per = 'm';
  try {
    const ql = (new URLSearchParams(location.search).get('l') || '').toLowerCase();
    const saved = LANGS[ql] ? ql : localStorage.getItem('vigia-lang');
    const nav = (navigator.languages || [navigator.language || 'es']).map(x => String(x).slice(0, 2).toLowerCase()).find(x => LANGS[x]);
    lang = LANGS[saved] ? saved : (nav || 'en');
  } catch (e) {}
  const norm = s => String(s).replace(/\s+/g, ' ').trim();
  function key(s) { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(norm(s))) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16); }
  const dict = () => (window.VIGIA_IDIOMAS || {})[lang] || null;
  const T = (es, en) => { if (lang === 'es') return es; if (lang === 'en') return en; const d = dict(); return (d && d[key(es)]) || en; };
  // Cambia los textos en inglés por los del idioma elegido (o los devuelve al inglés)
  let applying = false;
  function apply(root) {
    applying = true;
    const d = (lang === 'es' || lang === 'en') ? null : dict();
    (root || document).querySelectorAll('[data-l="en"]').forEach(el => {
      const es = el.previousElementSibling && el.previousElementSibling.dataset.l === 'es' ? el.previousElementSibling : (el.parentElement && el.parentElement.querySelector(':scope > [data-l="es"]'));
      if (!es) return;
      if (el._tr && el._tr.l === lang && el.innerHTML === el._tr.h) return; // ya traducido
      if (el.dataset.orig === undefined || (el._tr && el.innerHTML !== el._tr.h)) el.dataset.orig = el.innerHTML;
      const box = el.closest('[data-txt]');
      const own = box && S.textos ? (S.textos[box.dataset.txt + '_' + lang] || '').trim() : '';
      if (!d) { if (el.dataset.tr) { if (el._tr && el.innerHTML === el._tr.h) el.innerHTML = el.dataset.orig; delete el.dataset.tr; el._tr = null; } return; }
      const v = own ? esc(own).replace(/\*([^*]+)\*/g, '<em>$1</em>') : d[es.dataset.k || key(es.innerHTML)];
      if (v) { el.innerHTML = v; el.dataset.tr = '1'; el._tr = { l: lang, h: el.innerHTML }; }
    });
    legalNote();
    applying = false;
  }
  function legalNote() {
    const legal = /(terminos|privacidad|reembolsos|anunciate)\.html/.test(location.pathname);
    let n = document.getElementById('legal-note');
    const d = (lang === 'es' || lang === 'en') ? null : dict();
    if (!legal || !d || !d.__legal) { if (n) n.remove(); return; }
    if (!n) { n = document.createElement('p'); n.id = 'legal-note'; n.className = 'legal-note'; const m = document.querySelector('main') || document.body; m.insertBefore(n, m.firstChild); }
    if (n.textContent !== d.__legal) n.textContent = d.__legal;
  }
  function loadLang(l) {
    return new Promise(res => {
      if (l === 'es' || l === 'en' || (window.VIGIA_IDIOMAS || {})[l]) return res();
      const s = document.createElement('script'); s.src = 'idioma-' + l + '.js?v=' + (window.VIGIA_IDIOMAS_V || 2); s.onload = res; s.onerror = res; document.head.appendChild(s);
    });
  }
  window.VigiaWeb = { lang: () => lang, key, tr: T, apply, langs: LANGS };

  // ----- Apariencia -----
  function theme() {
    const c = S.colores, st = html.style;
    st.setProperty('--brand', c.marca); st.setProperty('--brand-d', c.marcaOscuro);
    st.setProperty('--accent', c.acento); st.setProperty('--gold', c.dorado);
    st.setProperty('--r', Math.max(0, Math.min(32, +S.esquinas || 0)) + 'px');
    const f = S.fuente || 'Inter';
    st.setProperty('--font', `'${f}'`);
    if (f !== 'Inter' && !document.getElementById('font-' + f)) {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.id = 'font-' + f;
      l.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(f) + ':wght@400;500;600;700;800&display=swap';
      document.head.appendChild(l);
    }
    $$('[data-sec]').forEach(el => { el.hidden = S.secciones[el.dataset.sec] === false; });
    $$('[data-txt]').forEach(box => box.querySelectorAll('[data-l]').forEach(el => {
      const v = (S.textos[box.dataset.txt + '_' + el.dataset.l] || '').trim();
      el.innerHTML = v ? esc(v).replace(/\*([^*]+)\*/g, '<em>$1</em>') : FACT[box.dataset.txt + '_' + el.dataset.l];
    }));
    $$('.firma').forEach(el => { el.textContent = S.textos.firma || 'Santiago'; });
    $$('.price[data-p]').forEach(el => { const p = priceOf(el.dataset.p); if (p) { el.dataset.m = p[0]; el.dataset.y = p[1]; } });
    apps();
    $$('.pct').forEach(b => { b.textContent = S.obrasBeneficasPct + ' %'; });
    $$('a.mail').forEach(a => { a.href = 'mailto:' + S.correo; a.textContent = S.correo; });
    const soc = document.getElementById('social');
    if (soc) { const n = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook' }; soc.innerHTML = Object.entries(S.redes || {}).filter(([, u]) => /^https:\/\//.test(u || '')).map(([k, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${n[k] || k}</a>`).join(''); }
    $$('.store-link').forEach(a => {
      if (S.tiendaChrome) { a.href = S.tiendaChrome + (S.tiendaChrome.includes('?') ? '&' : '?') + 'utm_source=vigiacompras&utm_campaign=' + encodeURIComponent(SRC); a.target = '_blank'; a.rel = 'noopener'; }
      if (a.closest('.hero, .final, .mbar')) a.querySelectorAll('[data-l]').forEach(s => {
        if (!s.dataset.orig) s.dataset.orig = s.textContent;
        s.textContent = S.tiendaChrome ? s.dataset.orig : (s.dataset.l === 'es' ? 'Muy pronto en Chrome Web Store' : 'Coming soon to the Chrome Web Store');
      });
    });
  }

  // ----- 1.0.6: campañas. Solo suma visitas y toques por día; sin cookies ni identificadores -----
  const MOVIL = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const SRV = Object.assign({ url: 'https://iawhorusinrnkxmnsnwi.supabase.co', key: 'sb_publishable_G3nkWdS47XaIoVmHOXAPnw_dzUQzyX_' }, S.servidor || {});
  const SRC = (() => {
    const clean = x => String(x || '').toLowerCase().replace(/[^a-z0-9_.-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    let v = '';
    try {
      const q = new URLSearchParams(location.search);
      v = clean(q.get('c') || q.get('utm_campaign') || q.get('utm_source')) || sessionStorage.getItem('vigia-src') || '';
      if (!v && document.referrer) { const h = new URL(document.referrer).hostname.replace(/^www\./, ''); if (h !== location.hostname) v = (/(google|bing|facebook|instagram|tiktok|youtube|t\.me|telegram|whatsapp|linkedin|pinterest|reddit)/.exec(h) || [])[1] || 'otra-web'; }
      v = v || 'directo';
      sessionStorage.setItem('vigia-src', v);
    } catch (e) { v = v || 'directo'; }
    return v;
  })();
  function hit(ev, src) {
    if (S.secciones.medicion === false || window.top !== window || location.protocol === 'file:') return;
    try { fetch(SRV.url.replace(/\/$/, '') + '/rest/v1/rpc/vigia_web_hit', { method: 'POST', keepalive: true, credentials: 'omit', headers: { apikey: SRV.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_ev: ev, p_src: src || SRC, p_lang: lang, p_country: COUNTRY, p_dev: MOVIL ? 'celular' : 'pc' }) }).catch(() => {}); } catch (e) {}
  }
  window.VigiaWeb.hit = hit;
  function visit() {
    if (/adios\.html|editor\.html/.test(location.pathname)) return;
    try { if (sessionStorage.getItem('vigia-visit')) return; sessionStorage.setItem('vigia-visit', '1'); } catch (e) { return; }
    hit('visita');
  }
  // ----- 1.0.6: quien entra desde el celular no puede instalar la extensión: se le ofrece lo que sí puede usar -----
  function relabel(box, es, en) {
    box.querySelectorAll('[data-l]').forEach(x => { const v = x.dataset.l === 'es' ? es : en; x.innerHTML = v; x.dataset.orig = v; if (x.dataset.l === 'es') x.dataset.k = key(es); else { x._tr = null; delete x.dataset.tr; } });
  }
  function movil() {
    const on = MOVIL && S.secciones.movil !== false;
    html.toggleAttribute('data-movil', on);
    $$('.mob').forEach(x => { x.hidden = !on; });
    if (!on) return;
    $$('.store-link').forEach(a => {
      const pc = a.matches('.app') || a.closest('.plan');
      a.classList.toggle('al-pc', !!pc); a.classList.toggle('usar-web', !pc);
      a.removeAttribute('target'); a.href = pc ? '#' : 'app.html';
      const box = a.querySelector('.st') || a;
      if (pc) relabel(box, "Enviar a mi computador", "Send to my computer"); else relabel(box, "Comparar un producto ahora", "Compare a product now");
    });
  }
  async function sendToPc() {
    const url = (S.sitio || 'https://vigiacompras.com').replace(/\/$/, '') + '/?c=al-pc', text = T("Abre este enlace en tu computador para instalar Vigía gratis:", "Open this link on your computer to install Vigía for free:");
    hit('al_pc');
    try { if (navigator.share) { await navigator.share({ title: 'Vigía', text, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    location.href = 'mailto:?subject=' + encodeURIComponent('Vigía') + '&body=' + encodeURIComponent(text + ' ' + url);
  }
  document.addEventListener('click', ev => {
    const a = ev.target.closest && ev.target.closest('a, button');
    if (!a) return;
    if (a.matches('.al-pc')) { ev.preventDefault(); sendToPc(); return; }
    if (a.matches('.usar-web')) hit('usar_web');
    else if (a.matches('.store-link')) hit('instalar');
    else if (a.matches('[data-app="telegram"][href]')) hit('telegram');
    else if (a.matches('[data-buy]')) hit('comprar');
    else if (a.matches('[data-share]')) hit('compartir');
  });

  async function setLang(l) {
    lang = LANGS[l] ? l : 'es';
    await loadLang(lang);
    html.dataset.lang = lang === 'es' ? 'es' : 'en'; html.lang = lang; html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $$('[data-set]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.set === lang)));
    $$('.lang-sel').forEach(x => { x.value = lang; });
    try { localStorage.setItem('vigia-lang', lang); } catch (e) {}
    apply(document);
    setPer(per); calc(); promo(); shareLinks(); apps();
  }
  // Selector de 14 idiomas en lugar de los botones ES / EN
  $$('.langs').forEach(box => {
    box.innerHTML = '<select class="lang-sel" aria-label="Idioma / Language">' + Object.entries(LANGS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('') + '</select>';
    box.querySelector('select').addEventListener('change', e => setLang(e.target.value));
  });
  $$('[data-set]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.set)));
  // Lo que otras partes de la página dibujan después también se traduce
  try { new MutationObserver(ms => { if (applying || lang === 'es' || lang === 'en') return; const seen = new Set(); ms.forEach(m => { if (m.addedNodes.length && m.target.nodeType === 1 && !seen.has(m.target)) { seen.add(m.target); apply(m.target); } }); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}

  // ----- Precios mensual / anual -----
  function money(n) { return 'US$' + (Number.isInteger(+n) ? String(+n) : (+n).toFixed(2)).replace('.', lang === 'en' || lang === 'zh' || lang === 'ja' || lang === 'ko' || lang === 'hi' ? '.' : ','); }
  function setPer(p) {
    per = p;
    $$('[data-per]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.per === per)));
    const unit = per === 'm' ? T('/mes', '/mo') : T('/año', '/yr');
    $$('.price[data-m]').forEach(el => { el.innerHTML = money(per === 'm' ? el.dataset.m : el.dataset.y) + ` <span class="per">${unit}</span>`; });
    buyLinks();
  }
  // ----- "Cómpralo ya": pago directo en Polar con el plan, la región y el periodo elegidos -----
  function buyLinks() {
    const c = S.compra || {}, t = tier();
    $$('[data-buy]').forEach(a => {
      const url = (c.enlaces || {})[a.dataset.buy + '-' + t + (per === 'y' ? '-anual' : '')] || '';
      const ok = c.activo !== false && /^https:\/\//.test(url);
      a.hidden = !ok;
      if (ok) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
    });
    const rn = document.getElementById('regnote');
    if (rn) {
      let name = '';
      try { if (COUNTRY) name = new Intl.DisplayNames([lang], { type: 'region' }).of(COUNTRY); } catch (e) {}
      rn.textContent = name ? T(`Precios para ${name}.`, `Prices for ${name}.`) : '';
    }
  }
  // ----- Vigía en el celular: botones solo con enlaces reales -----
  function apps() {
    const A = S.apps || {};
    $$('[data-app]').forEach(a => {
      const url = A[a.dataset.app] || '';
      const ok = /^https:\/\//.test(url);
      a.classList.toggle('soon', !ok);
      if (ok) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.removeAttribute('aria-disabled'); }
      else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); }
      const st = a.querySelector('.st');
      if (st) st.textContent = ok ? (a.dataset.app === 'telegram' ? T('Abrir en Telegram', 'Open in Telegram') : T('Descargar', 'Download')) : T('Muy pronto', 'Coming soon');
    });
    // Botón «Apoya a Vigía» al pie de la página (solo si hay un enlace https en ajustes → apps.apoyo)
    const ap = /^https:\/\//.test(A.apoyo || '') ? A.apoyo : '';
    const nav = document.querySelector('footer nav');
    let b = document.querySelector('footer a.apoyo');
    if (nav && ap && !b) {
      b = document.createElement('a'); b.className = 'apoyo'; b.target = '_blank'; b.rel = 'noopener';
      b.innerHTML = '<span data-l="es">☕ Apoya a Vigía</span><span data-l="en">☕ Support Vigía</span>';
      nav.prepend(b);
    }
    if (b) {
      if (!ap) b.remove();
      else { b.href = ap; b.title = T('Tu aporte ayuda a mantener Vigía gratis y sin anuncios.', 'Your support helps keep Vigía free and ad-free.'); }
    }
  }
  $$('[data-per]').forEach(b => b.addEventListener('click', () => setPer(b.dataset.per)));

  // ----- Calculadora (ejemplo ilustrativo) -----
  const RATE = { COP: 4000, MXN: 18, USD: 1, EUR: 0.92, PEN: 3.7, CLP: 930, ARS: 1000, BRL: 5.4 }; // aproximado
  const DEFS = { COP: 500000, MXN: 2500, USD: 150, EUR: 150, PEN: 500, CLP: 120000, ARS: 150000, BRL: 700 };
  const cur = document.getElementById('cur'), spend = document.getElementById('spend'), pct = document.getElementById('pct');
  try { const g = (navigator.language || '').split('-')[1]; const m = { CO: 'COP', MX: 'MXN', US: 'USD', ES: 'EUR', PE: 'PEN', CL: 'CLP', AR: 'ARS', BR: 'BRL' }[g]; if (m && cur) { cur.value = m; spend.value = DEFS[m]; } } catch (e) {}
  function fmt(n, c) { try { return new Intl.NumberFormat(lang === 'es' ? 'es-CO' : lang === 'en' ? 'en-US' : lang, { style: 'currency', currency: c, maximumFractionDigits: 0 }).format(n); } catch (e) { return c + ' ' + Math.round(n); } }
  function calc() {
    if (!cur) return;
    const c = cur.value, s = Math.max(0, +spend.value || 0), p = +pct.value;
    document.getElementById('pctv').textContent = p + ' %';
    const save = s * 12 * p / 100, plus = ((priceOf('plus') || [4.99, 49.9])[1]) * RATE[c];
    document.getElementById('save').textContent = fmt(save, c);
    document.getElementById('roi').textContent = save > plus
      ? T(`Vigía Plus cuesta cerca de ${fmt(plus, c)} al año: el ahorro sería unas ${Math.max(1, Math.round(save / plus))} veces lo que pagas.`, `Vigía Plus costs about ${fmt(plus, c)} a year: savings would be about ${Math.max(1, Math.round(save / plus))}× what you pay.`)
      : T('Con el plan gratis ya tienes nota, descuentos falsos y tiendas dudosas sin pagar nada.', 'With the free plan you already get the score, fake discounts and risky stores at no cost.');
  }
  if (cur) { cur.addEventListener('change', () => { spend.value = DEFS[cur.value]; calc(); }); spend.addEventListener('input', calc); pct.addEventListener('input', calc); }

  // ----- Aviso de Black Friday (solo en las fechas reales) -----
  function promo() {
    const el = document.getElementById('promo'); if (!el) return;
    const bf = new Date(S.blackFriday + 'T00:00:00'), end = new Date(bf.getTime() + 4 * 86400000), now = new Date();
    if (S.secciones.promo === false || now >= end || bf - now > 21 * 86400000) { el.hidden = true; return; }
    el.hidden = false;
    const d = Math.ceil((bf - now) / 86400000);
    el.querySelectorAll('.cd').forEach(s => { s.textContent = d > 1 ? T(`(faltan ${d} días)`, `(${d} days left)`) : d === 1 ? T('(es mañana)', '(tomorrow)') : T('(¡es hoy!)', '(today!)'); });
  }

  // ----- Compartir -----
  const SITE_SHARE = () => (S.sitio || 'https://vigiacompras.com').replace(/\/$/, '') + '/?c=amigos';
  function shareLinks() {
    const url = SITE_SHARE(); // 1.0.6: se comparte la web (sirve también a quien abre desde el celular)
    const msg = T('Uso Vigía para saber si un descuento es real y encontrar el mismo producto más barato. Es gratis: ', 'I use Vigía to check if a deal is real and find the same product cheaper. It\'s free: ');
    const e = encodeURIComponent;
    const L = { wa: `https://wa.me/?text=${e(msg + url)}`, fb: `https://www.facebook.com/sharer/sharer.php?u=${e(url)}`, x: `https://twitter.com/intent/tweet?text=${e(msg)}&url=${e(url)}`, tg: `https://t.me/share/url?url=${e(url)}&text=${e(msg)}` };
    $$('[data-share]').forEach(a => { if (L[a.dataset.share]) a.href = L[a.dataset.share]; });
  }
  $$('[data-share="copy"]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(SITE_SHARE()); const o = b.innerHTML; b.textContent = T('¡Copiado!', 'Copied!'); setTimeout(() => { b.innerHTML = o; }, 1600); } catch (e) {}
  }));

  // ----- Vista previa en vivo desde editor.html -----
  window.addEventListener('message', ev => {
    if (ev.source !== window.parent || (ev.origin !== location.origin && location.protocol !== 'file:') || !ev.data || ev.data.type !== 'vigia-preview') return;
    S = merge(DEF, ev.data.settings || {}); if (ev.data.lang) lang = ev.data.lang;
    theme(); movil(); setLang(lang);
  });

  theme(); movil(); setLang(lang).then(visit);
})();
