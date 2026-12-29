/* DWT Digital — tracker d'audience cookieless.
   Envoie un "bip" au Worker a chaque page + evenements cles (form, audit).
   Aucun cookie, aucune donnee perso cote client. Fire-and-forget : n'impacte jamais la page. */
(function () {
  "use strict";
  var ENDPOINT = "https://dwt-admin.darellwilliampro1.workers.dev/track";
  // Sites clients : <script src="https://dwtdigital.fr/tracker.js" data-mode="exempt" defer></script>
  // Mode « exempt » = mesure d'audience exemptée de consentement (CNIL) : aucun cookie, aucun stockage
  // sur l'appareil, IP jamais conservée (hash du jour côté serveur), statistiques anonymes pour CE site uniquement.
  var SCRIPT = document.currentScript;
  var EXEMPT = !!(SCRIPT && SCRIPT.getAttribute("data-mode") === "exempt");
  // Les aperçus privés hébergés sur dwtdigital.fr (/apercu-…) ne sont jamais comptés.
  if (/^\/apercu-/.test(location.pathname || "")) return;

  function source() {
    try {
      var u = new URL(location.href);
      var utm = u.searchParams.get("utm_source");
      if (utm) return utm.toLowerCase().slice(0, 40);
      var ref = document.referrer || "";
      if (!ref) return "direct";
      var h = new URL(ref).hostname.replace(/^www\./, "").toLowerCase();
      if (/instagram|l\.instagram|ig\./.test(h)) return "instagram";
      if (/linkedin|lnkd\.in/.test(h)) return "linkedin";
      if (/facebook|fb\.me|m\.facebook|fb\./.test(h)) return "facebook";
      if (/google\./.test(h)) return "google";
      if (/bing\./.test(h)) return "bing";
      if (/t\.co|twitter|x\.com/.test(h)) return "twitter";
      if (/tiktok/.test(h)) return "tiktok";
      if (/youtube|youtu\.be/.test(h)) return "youtube";
      if (h === location.hostname) return "interne";
      return h.slice(0, 60);
    } catch (e) { return "direct"; }
  }

  // Source lue UNE fois à l'arrivée (avant de nettoyer l'adresse) : les clics et commandes
  // faits ensuite sur la même page gardent la bonne source (TikTok, Instagram…).
  var SOURCE0 = source();
  // Campagne de pub (lien « ?utm_campaign=… ») : lue une fois aussi, pour savoir quelle pub a amené le visiteur.
  var CAMPAGNE0 = null;
  try { var c0 = new URL(location.href).searchParams.get("utm_campaign"); if (c0) CAMPAGNE0 = c0.toLowerCase().replace(/[^a-z0-9àâçéèêëîïôûùüÿñæœ _.-]/g, "").slice(0, 60) || null; } catch (e) {}
  // Le visiteur ne voit jamais « ?utm_source=… » : on l'efface de la barre d'adresse (sans recharger).
  try {
    var u0 = new URL(location.href), sale = false;
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (k) {
      if (u0.searchParams.has(k)) { u0.searchParams.delete(k); sale = true; }
    });
    if (sale && history.replaceState) history.replaceState(history.state, "", u0.pathname + (u0.search === "?" ? "" : u0.search) + u0.hash);
  } catch (e) {}

  function device() {
    try {
      var w = window.innerWidth || document.documentElement.clientWidth || 0;
      if (w && w < 768) return "mobile";
      if (w && w < 1024) return "tablet";
      return "desktop";
    } catch (e) { return "desktop"; }
  }

  // Respecte le bandeau de consentement : on ne mesure QUE si le visiteur a cliqué « Tout accepter ».
  // Refus ("essential") ou choix non fait (null) => aucune mesure.
  function consentOK() {
    if (EXEMPT) return true;
    try {
      var c = (typeof window !== "undefined" && window.dwtConsent) ? window.dwtConsent : (localStorage.getItem("dwt-consent") || "");
      return c === "all";
    } catch (e) { return false; }
  }

  // Nom lisible du bouton cliqué : repère posé dans le site (data-repere), sinon texte du bouton + zone de la page.
  function nomBouton(a) {
    try {
      var r = a.closest("[data-repere]");
      if (r) return r.getAttribute("data-repere").replace(/\s+/g, " ").trim().slice(0, 80);
      var t = (a.getAttribute("aria-label") || a.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40);
      var zone = a.closest("header, nav") ? "en-tête" : a.closest("footer") ? "pied de page" : "";
      if (!zone) {
        var sec = a.closest("section, article, form, main");
        var h = sec && sec.querySelector("h1, h2, h3");
        zone = h ? "« " + h.textContent.replace(/\s+/g, " ").trim().slice(0, 30) + " »" : "";
      }
      return (t + (zone ? " · " + zone : "")).slice(0, 80) || null;
    } catch (e) { return null; }
  }

  function send(event, detail) {
    if (!consentOK()) return;
    try {
      var payload = JSON.stringify({
        event: event || "pageview",
        site: (location.hostname || "").replace(/^www\./, ""),
        page: location.pathname || "/",
        referrer: (document.referrer || "").slice(0, 300),
        source: SOURCE0,
        device: device(),
        detail: detail || null,
        campagne: CAMPAGNE0
      });
      // text/plain => requete CORS "simple" (pas de preflight) => sendBeacon fiable au unload
      var blob = new Blob([payload], { type: "text/plain;charset=UTF-8" });
      if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, blob)) return;
      fetch(ENDPOINT, { method: "POST", body: payload, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(function () {});
    } catch (e) {}
  }

  // Retrait / gestion du consentement (droit RGPD) : efface le choix et réaffiche la bannière.
  // Appelable depuis un lien « Gérer mes cookies ». Dispo sur toutes les pages (tracker.js global).
  if (!EXEMPT) window.dwtManageCookies = function () {
    try { localStorage.removeItem("dwt-consent"); } catch (e) {}
    try { window.dwtConsent = null; } catch (e) {}
    location.reload();
  };

  // API pour les pages : window.dwtTrack("commande") après un envoi réussi.
  window.dwtTrack = function (ev) { send(String(ev || "").slice(0, 40) || "pageview"); };

  // 1) vue de page — une seule fois par page, et seulement avec le consentement
  var pageComptee = false;
  function pageview() {
    if (pageComptee || !consentOK()) return;
    pageComptee = true;
    send("pageview");
  }
  pageview();
  // Le visiteur clique sur « Tout accepter » dans le bandeau : la page qu'il regarde est comptée tout de suite
  // (avant, seules les pages vues APRÈS l'acceptation étaient comptées). On attend que le bandeau ait enregistré le choix.
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest('.ck-btn[data-v="all"]') : null;
    if (b) setTimeout(pageview, 0);
  }, true);

  // 2) evenements cles — delegation, sans toucher aux handlers existants
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f) return;
    // Sites clients : un formulaire qui confirme lui-même son succès appelle window.dwtTrack("commande")
    // (data-dwt-succes sur le <form>) → on ne compte pas la simple tentative.
    if (EXEMPT) { if (!f.hasAttribute("data-dwt-succes")) send("form_submit"); return; }
    if (f.id === "contactForm" || (f.querySelector && f.querySelector("#consentement, [name='consentement']"))) send("form_submit");
  }, true);

  // Entonnoir : le visiteur commence à remplir un vrai formulaire (3 champs ou plus, pas une barre de recherche).
  // Une seule fois par page. Rien n'est lu dans les champs.
  var formCommence = false;
  document.addEventListener("focusin", function (e) {
    if (formCommence) return;
    var t = e.target, f = t && t.closest ? t.closest("form") : null;
    if (!f || f.getAttribute("role") === "search" || !/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
    if (f.querySelectorAll("input:not([type=hidden]), select, textarea").length < 3) return;
    formCommence = true;
    send("form_debut");
  }, true);

  // Sites clients : les gestes qui comptent pour un commerçant (appel, email, réseaux, bouton « Commander »…)
  if (EXEMPT) document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a, button") : null;
    if (!a) return;
    var href = (a.getAttribute("href") || "").toLowerCase();
    var txt = (a.textContent || "").toLowerCase();
    if (href.indexOf("tel:") === 0) return send("appel", nomBouton(a));
    if (href.indexOf("mailto:") === 0) return send("email", nomBouton(a));
    if (/instagram\.com|facebook\.com|tiktok\.com|linkedin\.com|youtube\.com|pinterest\./.test(href)) return send("reseau", nomBouton(a));
    if (/maps\.app|google\.[a-z.]+\/maps|waze\.com/.test(href)) return send("itineraire", nomBouton(a));
    if (a.tagName === "A" && /commander|r[ée]server|devis|prendre rendez-vous/.test(txt + " " + href)) return send("cta_clic", nomBouton(a));
  }, true);

  if (!EXEMPT) document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest ? e.target.closest("a, button") : null;
    if (!el) return;
    var t = ((el.textContent || "") + " " + (el.getAttribute("href") || "") + " " + (el.getAttribute("data-dwt") || "")).toLowerCase();
    if (t.indexOf("audit") >= 0) send("audit_click", nomBouton(el));
  }, true);
})();
