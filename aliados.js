// Vigía — programa de aliados (aliados.html) y página de beneficio para la comunidad de cada aliado (beneficio.html?de=id)
(function () {
  'use strict';
  const S = window.VIGIA_SITE || {};
  const $$ = s => Array.from(document.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lang = () => document.documentElement.dataset.lang === 'en' ? 'en' : 'es';
  const correo = /^[^@\s]+@[^@\s]+$/.test(S.correo || '') ? S.correo : 'soporte@vigiacompras.com';

  // Botones «Quiero ser aliado»: correo con asunto y una guía corta
  function mails() {
    const en = lang() === 'en';
    const subj = en ? 'I want to partner with Vigía' : 'Quiero ser aliado de Vigía';
    const body = en
      ? 'Hi Santiago,\n\nI would like to offer Vigía to our community.\n\nOrganization:\nType (employee fund, cooperative, university, company, media, creator):\nApproximate number of people:\nCountry and city:\nPhone or WhatsApp:\n\nThank you!'
      : 'Hola Santiago,\n\nMe gustaría ofrecer Vigía a nuestra comunidad.\n\nOrganización:\nTipo (caja de compensación, fondo, cooperativa, universidad, empresa, medio, creador):\nNúmero aproximado de personas:\nPaís y ciudad:\nTeléfono o WhatsApp:\n\n¡Gracias!';
    $$('[data-ally-mail]').forEach(a => { a.href = 'mailto:' + correo + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body); });
  }

  // Página de beneficio: ?de=id del aliado (lista en ajustes.js → aliadosComunidad)
  function beneficio() {
    const box = document.getElementById('ally');
    if (!box) return;
    const raw = (new URLSearchParams(location.search).get('de') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40);
    let id = raw;
    try { if (id) localStorage.setItem('vigia_aliado', id); else id = localStorage.getItem('vigia_aliado') || ''; } catch (e) {}
    const list = Array.isArray(S.aliadosComunidad) ? S.aliadosComunidad : [];
    const ally = list.find(a => a && a.id === id);
    const en = lang() === 'en';
    if (ally) {
      const logo = /^https:\/\//.test(ally.logo || '') ? `<img src="${esc(ally.logo)}" alt="" class="ally-logo">` : '';
      box.innerHTML = `${logo}<span>${en ? 'A gift from' : 'Un regalo de'} <b>${esc(ally.nombre || id)}</b> ${en ? 'for you' : 'para ti'}</span>`;
      box.hidden = false;
      document.title = (en ? 'Vigía — a gift from ' : 'Vigía — un regalo de ') + (ally.nombre || id);
    } else box.hidden = true;
    // Enlaces con seguimiento: así sabemos cuántas personas llegaron por cada aliado (Chrome Web Store muestra las instalaciones por "utm_source")
    if (id) {
      $$('.store-link').forEach(a => {
        try { const u = new URL(a.href, location.href); if (!/chromewebstore\.google\.com/.test(u.host)) return; u.searchParams.set('utm_source', 'aliado-' + id); u.searchParams.set('utm_medium', 'aliado'); a.href = u.toString(); } catch (e) {}
      });
      $$('a[data-app-web]').forEach(a => { a.href = 'app.html?fuente=aliado-' + encodeURIComponent(id); });
    }
  }

  function run() { mails(); beneficio(); }
  run();
  // sitio.js vuelve a pintar textos y enlaces al cambiar de idioma: repetimos después
  $$('[data-set]').forEach(b => b.addEventListener('click', () => setTimeout(run, 0)));
})();
