/* Résilience 2045 — mesure d'audience avec consentement.
   Un seul fichier pour tout le site : Google Analytics n'est chargé qu'après « Accepter ». */
(function () {
  'use strict';
  var ID = 'G-1J0GBHR98B';
  var CLE = 'r2045-mesure';
  var DUREE_CHOIX = 182 * 24 * 3600 * 1000;   /* le choix est redemandé après 6 mois */
  var charge = false;

  function lire() {
    try {
      var c = JSON.parse(localStorage.getItem(CLE));
      if (c && (c.v === 'oui' || c.v === 'non') && Date.now() - c.t < DUREE_CHOIX) return c.v;
    } catch (e) {}
    return null;
  }
  function ecrire(v) {
    try { localStorage.setItem(CLE, JSON.stringify({ v: v, t: Date.now() })); } catch (e) {}
  }
  function charger() {
    if (charge) return;
    charge = true;
    window['ga-disable-' + ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ID, {
      cookie_expires: 33696000,               /* 13 mois au plus */
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }
  function arreter() {
    window['ga-disable-' + ID] = true;
    var hote = location.hostname, domaines = ['', hote, '.' + hote, '.' + hote.split('.').slice(-2).join('.')];
    document.cookie.split(';').forEach(function (c) {
      var nom = c.split('=')[0].trim();
      if (nom.indexOf('_ga') !== 0) return;
      domaines.forEach(function (d) {
        document.cookie = nom + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }
  function bouton(texte, action) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = texte;
    b.style.cssText = 'all:unset;box-sizing:border-box;cursor:pointer;flex:1 1 130px;text-align:center;padding:10px 18px;' +
      'background:#fff;color:#0B1F3A;border:2px solid #fff;border-radius:4px;font:700 14px/1.3 Arial,sans-serif;';
    b.onfocus = function () { b.style.outline = '3px solid #F39C12'; };
    b.onblur = function () { b.style.outline = 'none'; };
    b.onclick = action;
    return b;
  }
  function bandeau() {
    if (document.getElementById('r2045-bandeau')) return;
    var d = document.createElement('div');
    d.id = 'r2045-bandeau';
    d.setAttribute('role', 'region');
    d.setAttribute('aria-label', "Mesure d'audience");
    d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:#0B1F3A;color:#fff;' +
      'border-top:3px solid #1A5F9C;padding:16px 20px;font:14px/1.5 Arial,sans-serif;text-align:left;';
    var i = document.createElement('div');
    i.style.cssText = 'max-width:900px;margin:0 auto;display:flex;flex-wrap:wrap;gap:14px 24px;align-items:center;';
    var t = document.createElement('div');
    t.style.cssText = 'flex:1 1 320px;color:#fff;';
    t.appendChild(document.createTextNode("Ce site aimerait mesurer sa fréquentation avec Google Analytics, qui dépose des cookies. " +
      "Aucune publicité. Vous pouvez refuser : le site fonctionne de la même façon. "));
    var a = document.createElement('a');
    a.href = 'confidentialite.html';
    a.textContent = 'En savoir plus';
    a.style.cssText = 'color:#fff;text-decoration:underline;';
    t.appendChild(a);
    var bs = document.createElement('div');
    bs.style.cssText = 'flex:0 1 300px;display:flex;gap:10px;';
    bs.appendChild(bouton('Refuser', function () { ecrire('non'); arreter(); d.remove(); }));
    bs.appendChild(bouton('Accepter', function () { ecrire('oui'); d.remove(); window['ga-disable-' + ID] = false; charger(); }));
    i.appendChild(t); i.appendChild(bs); d.appendChild(i);
    document.body.appendChild(d);
  }
  function lien() {
    var p = document.createElement('div');
    p.style.cssText = 'background:#0B1F3A;text-align:center;padding:10px;font:12px/1.5 Arial,sans-serif;clear:both;';
    var b = document.createElement('a');
    b.href = '#';
    b.id = 'r2045-gerer';
    b.textContent = 'Gérer les cookies';
    b.style.cssText = 'color:#fff;text-decoration:underline;margin:0 10px;';
    b.onclick = function (e) { e.preventDefault(); bandeau(); };
    var c = document.createElement('a');
    c.href = 'confidentialite.html';
    c.textContent = 'Confidentialité';
    c.style.cssText = b.style.cssText;
    p.appendChild(b); p.appendChild(c);
    document.body.appendChild(p);
  }

  /* Ouverture d'un PDF ou d'un document Word : comptée comme une page vue, sous le titre « PDF — nom du fichier ». */
  function compterDocument(e) {
    if (!charge || lire() !== 'oui' || (e.type === 'auxclick' && e.button !== 1)) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var m = /\/([^\/]+)\.(pdf|docx)$/i.exec(a.pathname || '');
    if (!m) return;
    var nom = m[1];
    try { nom = decodeURIComponent(nom); } catch (x) {}
    window.gtag('event', 'page_view', {
      page_title: m[2].toUpperCase() + ' — ' + nom,
      page_location: a.href.split('#')[0],
      page_referrer: location.href
    });
  }
  document.addEventListener('click', compterDocument, true);
  document.addEventListener('auxclick', compterDocument, true);

  var choix = lire();
  if (choix === 'oui') charger();
  function pret() { lien(); if (!lire()) bandeau(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pret); else pret();
})();
