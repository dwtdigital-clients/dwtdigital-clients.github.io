/* Écran « Commandes » de Cake Délice (espace client).
   Lit et règle tout via le serveur cake-paiement, avec la connexion Supabase du client. Aucun argent n'est déplacé d'ici : les remboursements se font dans Stripe. */
(function () {
  "use strict";
  var API = "https://cake-paiement-reel.darellwilliampro1.workers.dev";
  var N = "\u00a0", E = null, opt = null, vue = "avenir", ouverts = {}, mois = null, jourSel = null, form = null, cree = null, occupe = false, annul = null, dernier = 0;

  var CSS = [
    '.cm-top{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:flex-end;justify-content:space-between;margin-bottom:18px}',
    '.cm-top h2{font-family:var(--disp);font-weight:800;font-size:1.5rem;line-height:1.15;margin:0}',
    '.cm-top p{margin:4px 0 0;color:var(--mut);font-size:.9rem}',
    '.cm-act{display:flex;flex-wrap:wrap;gap:10px}',
    '.cm-b{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 18px;border-radius:999px;border:1px solid var(--border);background:rgba(255,255,255,.05);color:var(--ink);font:600 .88rem var(--body);cursor:pointer;text-decoration:none;transition:background .18s,transform .18s}',
    '.cm-b:hover{background:rgba(255,255,255,.1)}.cm-b:active{transform:scale(.98)}.cm-b:disabled{opacity:.55;cursor:default}',
    '.cm-b.p{border-color:transparent;background:linear-gradient(120deg,var(--v),#4c8a1c);color:#fff}',
    '.cm-b.r{border-color:rgba(255,139,139,.45);color:#ffb3b3}',
    '.cm-b:focus-visible,.cm-t:focus-visible,.cm-h:focus-visible,.cm-d:focus-visible,.cm input:focus-visible,.cm select:focus-visible,.cm textarea:focus-visible{outline:2px solid var(--acc);outline-offset:2px}',
    '.cm-test{margin:0 0 16px;padding:10px 14px;border-radius:12px;background:rgba(232,163,61,.12);border:1px solid rgba(232,163,61,.4);color:#ffcf86;font-size:.86rem}',
    '.cm-k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:20px}',
    '.cm-k .card{padding:16px 18px}.cm-k b{display:block;font-family:var(--disp);font-weight:800;font-size:1.7rem;line-height:1.1}.cm-k span{color:var(--mut);font-size:.84rem}',
    '.cm-g{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:20px;align-items:start}',
    '.cm-tabs{display:flex;gap:6px;margin-bottom:14px;padding:4px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid var(--border)}',
    '.cm-t{flex:1;min-height:40px;border:0;border-radius:10px;background:none;color:var(--mut);font:600 .85rem var(--body);cursor:pointer;padding:0 8px}',
    '.cm-t[aria-selected=true]{background:rgba(123,31,162,.5);color:#fff}',
    '.cm-j{font-family:var(--disp);font-weight:700;font-size:1rem;margin:20px 0 8px}.cm-j:first-child{margin-top:0}.cm-j::first-letter{text-transform:uppercase}',
    '.cm-c{border:1px solid var(--border);border-radius:16px;background:rgba(20,4,32,.5);margin-bottom:10px;overflow:hidden}',
    '.cm-h{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 14px;width:100%;padding:14px 16px;border:0;background:none;color:inherit;text-align:left;font:inherit;cursor:pointer}',
    '.cm-h:hover{background:rgba(255,255,255,.03)}',
    '.cm-h .n{font-weight:600;font-size:1rem}.cm-h .q{grid-column:1;color:var(--mut);font-size:.87rem;overflow-wrap:anywhere}.cm-h .m{font-weight:700;text-align:right;white-space:nowrap}',
    '.cm-e{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
    '.cm-p{font-size:.74rem;font-weight:600;border-radius:999px;padding:3px 10px;background:rgba(255,255,255,.07);color:var(--ink)}',
    '.cm-p.v{background:rgba(99,175,33,.18);color:#a5e36b}.cm-p.o{background:rgba(232,163,61,.17);color:#ffcf86}.cm-p.x{background:rgba(255,110,110,.16);color:#ffb3b3}.cm-p.b{background:rgba(63,169,255,.16);color:#9fd7ff}',
    '.cm-x{padding:4px 16px 16px;border-top:1px solid var(--border)}',
    '.cm .cm-al{margin:12px 0;padding:11px 14px;border-radius:12px;background:rgba(232,163,61,.14);border:1px solid rgba(232,163,61,.45);color:#ffdca3;font-size:.9rem}',
    '.cm-l{list-style:none;margin:12px 0;padding:0;font-size:.9rem}.cm-l li{display:flex;justify-content:space-between;gap:14px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.07)}.cm-l li.s{color:var(--mut);padding-left:12px}.cm-l li.t{font-weight:700}.cm-l span:first-child{overflow-wrap:anywhere}.cm-l span:last-child{white-space:nowrap}',
    '.cm-i{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 14px;margin:12px 0;font-size:.9rem}.cm-i dt{color:var(--mut)}.cm-i dd{margin:0;overflow-wrap:anywhere;white-space:pre-line}.cm-i a{color:var(--acc);text-decoration:underline}',
    '.cm-pied{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}',
    '.cm-box{margin-top:14px;padding:14px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid var(--border);font-size:.9rem}.cm-box p{margin:0 0 10px}',
    '.cm-vide{padding:34px 18px;text-align:center;color:var(--mut);border:1px dashed var(--border);border-radius:16px;font-size:.92rem}',
    '.cm-m{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}.cm-m b{font-family:var(--disp);font-weight:700}.cm-m b::first-letter{text-transform:uppercase}.cm-m .cm-b{width:44px;padding:0}',
    '.cm-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.cm-cal i{font-style:normal;text-align:center;font-size:.72rem;color:var(--mut);padding-bottom:2px}',
    '.cm-d{position:relative;min-height:46px;border-radius:10px;border:1px solid transparent;background:rgba(255,255,255,.04);color:var(--ink);font:500 .88rem var(--body);cursor:pointer;padding:4px 0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}',
    '.cm-d small{font-size:.66rem;font-weight:700;line-height:1.1;color:#c9a7e8}.cm-d:disabled{opacity:.3;cursor:default}',
    '.cm-d.f{background:repeating-linear-gradient(135deg,rgba(255,110,110,.2) 0 5px,rgba(255,110,110,.08) 5px 10px)}.cm-d.f small{color:#ffb3b3}.cm-d.c small{color:#ffcf86}.cm-d.on{border-color:var(--acc);background-color:rgba(123,31,162,.4)}',
    '.cm-jr{margin-top:14px;padding-top:14px;border-top:1px solid var(--border)}.cm-jr h4{margin:0 0 4px;font-size:.98rem}.cm-jr h4::first-letter{text-transform:uppercase}.cm-jr p{margin:0 0 10px;color:var(--mut);font-size:.87rem}',
    '.cm label{display:block;font-size:.8rem;font-weight:600;color:var(--mut)}',
    '.cm input:not([type=checkbox]),.cm select,.cm textarea{width:100%;min-height:44px;margin-top:5px;padding:10px 12px;border-radius:12px;border:1px solid var(--border);background:rgba(255,255,255,.06);color:var(--ink);font:400 1rem var(--body);color-scheme:dark}.cm select option{background:#1a0b22}',
    '.cm textarea{min-height:84px;resize:vertical}',
    '.cm-f{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.cm-f .l{grid-column:1/-1}.cm-f .ck{display:flex;gap:10px;align-items:center;color:var(--ink);font-weight:500;font-size:.9rem;min-height:44px}.cm-f .ck input{width:20px;height:20px;accent-color:var(--g)}',
    '.cm .cm-err{color:#ffb3b3;font-weight:600;font-size:.88rem;margin:10px 0 0}.cm .cm-err:empty{display:none}',
    '.cm-url{display:block;padding:12px 14px;border-radius:12px;background:rgba(0,0,0,.3);font-size:.84rem;overflow-wrap:anywhere;margin:10px 0;user-select:all}',
    '.cm-form{margin-bottom:20px}.cm-form>h3{font-size:1.15rem}',
    '@media(max-width:1180px){.cm-g{grid-template-columns:1fr}}',
    '@media(max-width:560px){.cm-k{gap:8px;grid-template-columns:minmax(0,1fr) minmax(0,1.45fr) minmax(0,1fr)}.cm-k .card{padding:12px}.cm-k b{font-family:var(--body);font-weight:700;font-size:1.15rem;white-space:nowrap}.cm-k span{font-size:.75rem;line-height:1.3;display:block}.cm-f{grid-template-columns:1fr}.cm-act{width:100%}.cm-act .cm-b{flex:1}.cm-act .cm-b.p{flex:1 0 100%}}',
    '@media(min-width:1181px){.cm-act [data-a=vers-cal]{display:none}}',
    '@media(prefers-reduced-motion:reduce){.cm-b{transition:none}}'
  ].join("\n");

  function ech(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function euros(c) { var s = (Math.abs(c) / 100).toFixed(c % 100 ? 2 : 0).split("."); return s[0].replace(/\B(?=(\d{3})+$)/g, N) + (s[1] ? "," + s[1] : "") + N + "€"; }
  function dt(iso) { var p = iso.split("-"); return new Date(+p[0], p[1] - 1, +p[2]); }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function jours(a, b) { return Math.round((dt(b) - dt(a)) / 864e5); }
  function long(i) { return dt(i).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }); }
  function quand(i) { var n = jours(E.aujourdhui, i); return (n === 0 ? "aujourd'hui, " : n === 1 ? "demain, " : "") + long(i); }
  function pl(n, s, p) { return n + N + (n > 1 ? p : s); }
  function ferme(i) { for (var k = 0; k < E.fermetures.length; k++) if (i >= E.fermetures[k].du && i <= E.fermetures[k].au) return "site"; return E.jours[i] && E.jours[i].ferme ? "lise" : ""; }
  function places(i) { var j = E.jours[i]; return j && j.places != null ? j.places : E.max; }
  function reste(c) { return c.statut === "payee" && !c.annulee_le && !c.solde_le ? c.total - c.a_payer : 0; }
  function active(c) { return c.statut === "payee" && !c.annulee_le; }
  function trouver(id) { return E.commandes.filter(function (c) { return c.id === id; })[0]; }
  function lienTel(t) { return "tel:" + String(t).replace(/[^\d+]/g, ""); }

  async function appel(chemin, corps) {
    var j = await opt.jeton(); if (!j) throw { message: "Votre session a expiré. Reconnectez-vous." };
    var r; try { r = await fetch(API + chemin, { method: corps ? "POST" : "GET", headers: corps ? { "Content-Type": "application/json", Authorization: "Bearer " + j } : { Authorization: "Bearer " + j }, body: corps ? JSON.stringify(corps) : undefined }); }
    catch (e) { throw { message: "Connexion impossible. Vérifiez votre réseau, puis réessayez." }; }
    var d = await r.json().catch(function () { return null; });
    if (!r.ok) throw { statut: r.status, message: (d && d.message) || "Un souci technique est survenu. Réessayez dans un instant." };
    return d;
  }
  async function agir(chemin, corps, zone) {
    if (occupe) return null; occupe = true; opt.el.setAttribute("aria-busy", "true");
    var d = null;
    try { d = await appel(chemin, corps); E = d; dernier = Date.now(); } catch (e) { var z = zone && opt.el.querySelector(zone); if (z) z.textContent = e.message; else alert(e.message); }
    occupe = false; opt.el.removeAttribute("aria-busy");
    return d;
  }

  /* ---- Carte d'une commande ---- */
  function etiquettes(c) {
    var h = "", p = function (cl, t) { h += '<span class="cm-p ' + cl + '">' + t + "</span>"; };
    if (c.statut === "devis") p("b", "Lien envoyé, valable jusqu'au " + new Date(c.fin * 1000).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }));
    else if (c.statut === "expiree") p("x", "Lien expiré, non payé");
    else if (c.statut === "remboursee") p("x", "Remboursée");
    else if (c.annulee_le) p("x", "Annulée");
    else if (c.formule === "total") p("v", "Tout est payé");
    else if (c.solde_le) p("v", "Acompte + reste encaissés");
    else p("o", "Reste " + euros(reste(c)) + " à encaisser");
    if (c.d.allergies) p("o", "Allergie");
    if (c.surbook && active(c)) p("x", "Au-dessus de votre limite");
    if (c.rembourse && c.statut !== "remboursee") p("", euros(c.rembourse) + " remboursés");
    if (c.statut === "payee" || c.statut === "devis") p("", c.d.mode === "livraison" ? "Livraison à " + ech(c.d.commune) : "Retrait");
    return h;
  }
  function detail(c) {
    var d = c.d, h = "", li = function (cl, a, b) { return '<li class="' + cl + '"><span>' + a + "</span><span>" + b + "</span></li>"; };
    if (d.allergies) h += '<div class="cm-al"><b>Allergies' + N + ":</b> " + ech(d.allergies) + "</div>";
    h += '<ul class="cm-l">';
    d.lignes.forEach(function (l) { h += li("", ech(l.lib), euros(l.prix)); (l.sup || []).forEach(function (s) { h += li("s", ech(s.lib), s.prix ? euros(s.prix) : "Offert"); }); });
    if (d.mode === "livraison") h += li("", "Livraison, " + ech(d.commune), d.livraison ? euros(d.livraison) : d.devis ? "Comprise" : "Offerte");
    h += li("t", "Total", euros(c.total));
    if (c.statut === "payee" || c.statut === "remboursee") { h += li("", "Payé en ligne", euros(c.a_payer)); if (c.total > c.a_payer) h += li("t", c.solde_le ? "Reste encaissé" : "Reste à encaisser", euros(c.total - c.a_payer)); }
    h += '</ul><dl class="cm-i"><dt>Commande</dt><dd>' + c.numero + "</dd>";
    if (c.tel) h += '<dt>Téléphone</dt><dd><a href="' + ech(lienTel(c.tel)) + '">' + ech(c.tel) + "</a></dd>";
    h += '<dt>E-mail</dt><dd><a href="mailto:' + ech(encodeURIComponent(c.email).replace("%40", "@")) + '">' + ech(c.email) + "</a></dd>";
    if (d.adresse) h += "<dt>Adresse</dt><dd>" + ech(d.adresse) + (d.commune ? ", " + ech(d.commune) : "") + "</dd>";
    (d.precisions || []).forEach(function (p, i) { if (p) h += "<dt>Précision" + (d.precisions.length > 1 ? " " + (i + 1) : "") + "</dt><dd>" + ech(p) + "</dd>"; });
    if (d.theme) h += "<dt>Thème</dt><dd>" + ech(d.theme) + "</dd>";
    if (d.message) h += "<dt>Message</dt><dd>" + ech(d.message) + "</dd>";
    h += '</dl><div class="cm-pied">';
    var stripe = c.paiement ? "https://dashboard.stripe.com/" + (E.test ? "test/" : "") + "payments/" + encodeURIComponent(c.paiement) : "", b = function (a, t, cl) { return '<button type="button" class="cm-b ' + (cl || "") + '" data-a="' + a + '" data-id="' + c.id + '">' + t + "</button>"; };
    if (c.statut === "devis") h += b("copier", "Copier le lien", "p") + b("lien-annuler", "Annuler ce lien", "r");
    else if (c.statut === "expiree") h += b("refaire", "Refaire un lien", "p");
    else {
      if (active(c) && c.total > c.a_payer) h += b("solde", c.solde_le ? "Remettre « à encaisser »" : "J'ai encaissé " + euros(c.total - c.a_payer), c.solde_le ? "" : "p");
      if (stripe) h += '<a class="cm-b" href="' + stripe + '" target="_blank" rel="noopener">Voir dans Stripe</a>';
      if (active(c)) h += b("annuler", "Annuler la commande", "r"); else if (c.statut === "payee") h += b("retablir", "Rétablir la commande");
    }
    h += "</div>";
    if (annul === c.id && active(c)) {
      var garde = Math.round(c.total * E.acompte / 100), rendre = c.a_payer - garde;
      h += '<div class="cm-box"><p><b>Le client annule' + N + ":</b> " + (rendre > 0 ? "vous gardez l'acompte de " + euros(garde) + " et vous lui remboursez " + euros(rendre) + "." : "l'acompte de " + euros(c.a_payer) + " vous reste, rien à rembourser.") + '</p><p><b>C\'est vous qui annulez' + N + ":</b> remboursez-lui tout, soit " + euros(c.a_payer) + ".</p><p>Le remboursement se fait dans Stripe. Le bouton ci-dessous libère seulement la date.</p>" +
        '<div class="cm-pied">' + b("annuler-ok", "Annuler et libérer la date", "r") + b("annuler-non", "Garder la commande") + "</div></div>";
    }
    return h + '<p class="cm-err" role="alert" data-err="' + c.id + '"></p>';
  }
  function carte(c) {
    var o = !!ouverts[c.id], l = c.d.lignes, q = ech(l[0].lib) + (l.length > 1 ? " + " + pl(l.length - 1, "autre", "autres") : "");
    return '<article class="cm-c"><button type="button" class="cm-h" data-a="ouvrir" data-id="' + c.id + '" aria-expanded="' + o + '"><span class="n">' + ech(c.nom) + '</span><span class="m">' + euros(c.total) + '</span><span class="q">' + q + '</span><span class="cm-e">' + etiquettes(c) + "</span></button>" + (o ? '<div class="cm-x">' + detail(c) + "</div>" : "") + "</article>";
  }
  function liste() {
    var a = E.aujourdhui, l, vide;
    if (vue === "avenir") { l = E.commandes.filter(function (c) { return active(c) && c.date >= a; }); vide = "Aucune commande à préparer pour l'instant. Les commandes payées sur votre site arrivent ici."; }
    else if (vue === "liens") { l = E.commandes.filter(function (c) { return c.statut === "devis" || c.statut === "expiree"; }); vide = "Aucun lien en attente. Créez-en un après un devis, le client paie par carte."; }
    else { l = E.commandes.filter(function (c) { return (active(c) && c.date < a) || c.statut === "remboursee" || (c.statut === "payee" && c.annulee_le); }).reverse(); vide = "Rien ici pour l'instant."; }
    if (!l.length) return '<div class="cm-vide">' + vide + "</div>";
    var h = "", j = ""; l.forEach(function (c) { if (c.date !== j) { j = c.date; h += '<h3 class="cm-j">' + quand(j) + "</h3>"; } h += carte(c); });
    return h;
  }

  /* ---- Calendrier ---- */
  function calendrier() {
    var a = dt(E.aujourdhui), m = mois || (mois = new Date(a.getFullYear(), a.getMonth(), 1)), d = new Date(m.getFullYear(), m.getMonth(), 1 - (m.getDay() + 6) % 7), max = new Date(a.getFullYear(), a.getMonth() + 11, 1);
    var h = '<div class="card" id="cm-cal"><h3>Vos disponibilités</h3><div class="cm-m"><button type="button" class="cm-b" data-a="mois" data-n="-1" aria-label="Mois précédent"' + (m <= a ? " disabled" : "") + ">‹</button><b>" + m.toLocaleDateString("fr-FR", { month: "long", year: "numeric" }) + '</b><button type="button" class="cm-b" data-a="mois" data-n="1" aria-label="Mois suivant"' + (m >= max ? " disabled" : "") + '>›</button></div><div class="cm-cal">';
    ["L", "M", "M", "J", "V", "S", "D"].forEach(function (x) { h += '<i aria-hidden="true">' + x + "</i>"; });
    do {
      for (var k = 0; k < 7; k++) {
        var i = iso(d);
        if (d.getMonth() !== m.getMonth()) h += "<span></span>";
        else {
          var f = ferme(i), n = E.prises[i] || 0, p = places(i), passe = i < E.aujourdhui;
          h += '<button type="button" class="cm-d' + (f ? " f" : "") + (!f && n >= p ? " c" : "") + (jourSel === i ? " on" : "") + '" data-a="jour" data-j="' + i + '"' + (passe ? " disabled" : "") + ' aria-label="' + long(i) + (f ? ", fermé" : ", " + n + " sur " + p) + '" aria-pressed="' + (jourSel === i) + '">' + d.getDate() + "<small>" + (passe ? "" : f ? "Fermé" : n || p !== E.max ? n + "/" + p : "") + "</small></button>";
        }
        d.setDate(d.getDate() + 1);
      }
    } while (d.getMonth() === m.getMonth());
    h += "</div>";
    if (jourSel) {
      var fs = ferme(jourSel), nb = E.prises[jourSel] || 0, pr = places(jourSel);
      h += '<div class="cm-jr"><h4>' + quand(jourSel) + "</h4><p>" + (fs === "site" ? "Fermeture annoncée sur votre site. Pour la modifier, écrivez à DWT." : fs ? "Ce jour est bloqué, personne ne peut commander." : nb >= pr ? "Complet, personne ne peut plus commander." : pl(nb, "commande prise", "commandes prises") + " sur " + pr + ".") + (fs && nb ? " " + (nb > 1 ? nb + " commandes déjà prises restent" : "1 commande déjà prise reste") + " à préparer." : "") + "</p>";
      if (fs !== "site") {
        h += '<div class="cm-pied" style="margin-top:0"><button type="button" class="cm-b ' + (fs ? "p" : "r") + '" data-a="bloquer" data-v="' + (fs ? 0 : 1) + '">' + (fs ? "Rouvrir ce jour" : "Bloquer ce jour") + "</button></div>";
        if (!fs) { h += '<label style="margin-top:14px">Commandes acceptées ce jour<select data-a="places">'; for (var q = 1; q <= Math.max(10, pr); q++) h += '<option value="' + q + '"' + (q === pr ? " selected" : "") + ">" + q + (q === E.max ? " (d'habitude)" : "") + "</option>"; h += "</select></label>"; }
      }
      h += "</div>";
    } else h += '<div class="cm-jr"><p style="margin:0">Touchez un jour pour le bloquer ou changer le nombre de commandes.</p></div>';
    h += '<div class="cm-jr"><h4>Bloquer plusieurs jours</h4><div class="cm-f"><label>Du<input type="date" id="cm-du" min="' + E.aujourdhui + '"></label><label>Au (compris)<input type="date" id="cm-au" min="' + E.aujourdhui + '"></label></div><div class="cm-pied"><button type="button" class="cm-b" data-a="periode" data-v="1">Bloquer</button><button type="button" class="cm-b" data-a="periode" data-v="0">Rouvrir</button></div><p class="cm-err" id="cm-err-cal" role="alert"></p></div></div>';
    return h;
  }

  /* ---- Lien de paiement ---- */
  function formulaire() {
    if (cree) return '<div class="card cm-form"><h3>Le lien est prêt</h3><p>Commande ' + cree.numero + ". " + (cree.envoye ? "Il vient aussi de partir par e-mail." : cree.demande ? "<b>L'e-mail n'est pas parti.</b> Envoyez vous-même ce lien au client." : "Envoyez-le au client par SMS ou WhatsApp.") + '</p><code class="cm-url">' + ech(cree.lien) + '</code><div class="cm-pied"><button type="button" class="cm-b p" data-a="copier-cree">Copier le lien</button>' + (navigator.share ? '<button type="button" class="cm-b" data-a="partager">Partager</button>' : "") + '<button type="button" class="cm-b" data-a="fermer">Terminé</button></div></div>';
    if (!form) return "";
    var f = form, v = function (k) { return ech(f[k] || ""); }, liv = f.mode === "livraison";
    return '<form class="card cm-form" id="cm-form" novalidate><h3>Envoyer un lien de paiement</h3><p style="margin-bottom:16px">Après un devis' + N + ": vous fixez le prix, le client paie l'acompte de " + E.acompte + N + '% ou la totalité par carte. Sa date est gardée tant que le lien est valable.</p><div class="cm-f">' +
      '<label>Nom du client<input name="nom" maxlength="100" autocomplete="off" value="' + v("nom") + '"></label><label>E-mail du client<input name="email" type="email" maxlength="200" autocomplete="off" value="' + v("email") + '"></label>' +
      '<label>Téléphone (facultatif)<input name="tel" type="tel" maxlength="25" autocomplete="off" value="' + v("tel") + '"></label><label>Date du gâteau<input name="date" type="date" min="' + E.aujourdhui + '" value="' + v("date") + '"></label>' +
      '<label class="l">Le gâteau (le client lira ce texte)<textarea name="quoi" maxlength="300" placeholder="Ex. Layer cake 40 parts, vanille framboise, décor fleurs blanches">' + v("quoi") + "</textarea></label>" +
      '<label>Prix du gâteau, en euros<input name="prix" inputmode="decimal" maxlength="8" placeholder="180" value="' + v("prix") + '"></label><label>Remise<select name="mode"><option value="retrait">Retrait</option><option value="livraison"' + (liv ? " selected" : "") + ">Livraison</option></select></label>" +
      (liv ? '<label>Commune<input name="commune" maxlength="80" value="' + v("commune") + '"></label><label>Frais de livraison, en euros<input name="livraison" inputmode="decimal" maxlength="6" placeholder="0 = comprise" value="' + v("livraison") + '"></label><label class="l">Adresse (facultatif)<input name="adresse" maxlength="200" value="' + v("adresse") + '"></label>' : "") +
      '<label>Allergies (facultatif)<input name="allergies" maxlength="300" value="' + v("allergies") + '"></label><label>Lien valable<select name="jours">' + [3, 7, 14].map(function (n) { return '<option value="' + n + '"' + (+(f.jours || 7) === n ? " selected" : "") + ">" + n + " jours</option>"; }).join("") + "</select></label>" +
      '<label class="ck l"><input type="checkbox" name="envoyer"' + (f.envoyer === false ? "" : " checked") + '>Envoyer aussi le lien par e-mail au client</label></div><p class="cm-al" id="cm-avis" hidden></p><p class="cm-err" id="cm-err-form" role="alert"></p><div class="cm-pied"><button type="submit" class="cm-b p">Créer le lien</button><button type="button" class="cm-b" data-a="fermer">Annuler</button></div></form>';
  }
  function centimes(t) { t = String(t || "").replace(/[\s\u00a0€]/g, "").replace(",", "."); return /^\d{1,5}(\.\d{1,2})?$/.test(t) ? Math.round(parseFloat(t) * 100) : NaN; }
  function retenir() { var f = opt.el.querySelector("#cm-form"); if (!f || !form) return; Array.prototype.forEach.call(f.elements, function (x) { if (x.name) form[x.name] = x.type === "checkbox" ? x.checked : x.value; }); }
  function avis() {
    var z = opt.el.querySelector("#cm-avis"); if (!z) return; var d = form.date, t = "";
    if (d && d >= E.aujourdhui) t = ferme(d) ? "Ce jour est fermé sur votre site. Le lien marchera quand même." : (E.prises[d] || 0) >= places(d) ? "Ce jour est déjà complet (" + (E.prises[d] || 0) + " sur " + places(d) + "). Le lien ajoutera une commande de plus." : "";
    z.textContent = t; z.hidden = !t;
  }
  async function envoyerForm() {
    retenir(); var f = form, z = opt.el.querySelector("#cm-err-form"), prix = centimes(f.prix), liv = f.mode === "livraison" ? (String(f.livraison || "").trim() ? centimes(f.livraison) : 0) : 0; z.textContent = "";
    if (isNaN(prix)) { z.textContent = "Indiquez le prix, par exemple 180 ou 180,50."; return; }
    if (isNaN(liv)) { z.textContent = "Vérifiez les frais de livraison."; return; }
    var b = opt.el.querySelector("#cm-form button[type=submit]"); b.disabled = true; b.textContent = "Création…";
    var r = await agir("/gestion/lien", { nom: f.nom, email: f.email, tel: f.tel, quoi: f.quoi, date: f.date, prix: prix, livraison: liv, mode: f.mode || "retrait", commune: f.commune, adresse: f.adresse, allergies: f.allergies, jours: +(f.jours || 7), envoyer: f.envoyer !== false }, "#cm-err-form");
    if (r && r.cree) { cree = r.cree; cree.demande = f.envoyer !== false; form = null; vue = "liens"; dessiner(); haut(); } else { b.disabled = false; b.textContent = "Créer le lien"; }
  }
  function haut() { defiler(".cm-form"); }
  function defiler(quoi) { var f = opt.el.querySelector(quoi); if (f) { f.style.scrollMarginTop = "100px"; f.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); } }
  async function copier(btn, url) {
    try { await navigator.clipboard.writeText(url); var t = btn.textContent; btn.textContent = "Lien copié ✓"; setTimeout(function () { btn.textContent = t; }, 1800); }
    catch (e) { prompt("Copiez ce lien :", url); }
  }

  /* ---- Écran complet ---- */
  function dessiner() {
    if (!E) return;
    var a = E.aujourdhui, sem = E.commandes.filter(function (c) { return active(c) && c.date >= a && jours(a, c.date) < 7; }).length, r = E.commandes.reduce(function (s, c) { return s + reste(c); }, 0), li = E.commandes.filter(function (c) { return c.statut === "devis"; }).length;
    var on = function (v, t) { return '<button type="button" role="tab" class="cm-t" data-a="vue" data-v="' + v + '" aria-selected="' + (vue === v) + '">' + t + "</button>"; };
    opt.el.innerHTML = '<div class="cm"><div class="cm-top"><div><h2>Vos commandes</h2><p>Payées en ligne sur votre site ou avec un lien.</p></div><div class="cm-act"><button type="button" class="cm-b p" data-a="nouveau">Envoyer un lien de paiement</button><button type="button" class="cm-b" data-a="vers-cal">Bloquer un jour</button><button type="button" class="cm-b" data-a="actualiser">Actualiser</button></div></div>' +
      (E.test ? '<p class="cm-test">Mode test' + N + ": ces commandes sont fausses, aucun argent n'est encaissé.</p>" : "") + formulaire() +
      '<div class="cm-k"><div class="card"><b>' + sem + '</b><span>à préparer sous 7 jours</span></div><div class="card"><b>' + euros(r) + '</b><span>à encaisser à la remise</span></div><div class="card"><b>' + li + "</b><span>" + (li > 1 ? "liens en attente" : "lien en attente") + '</span></div></div>' +
      '<div class="cm-g"><div><div class="cm-tabs" role="tablist" aria-label="Commandes">' + on("avenir", "À venir") + on("liens", "Liens") + on("passees", "Passées") + "</div>" + liste() + "</div>" + calendrier() + "</div></div>";
    if (form) avis();
    accueil();
  }
  function accueil() {
    if (!opt.accueil) return;
    var l = E.commandes.filter(function (c) { return active(c) && c.date >= E.aujourdhui; }).slice(0, 3);
    opt.accueil.innerHTML = "<h3>Vos commandes</h3>" + (l.length ? l.map(function (c) { return '<div class="home-pub"><span style="flex:1;min-width:0"><b>' + ech(c.nom) + '</b><br><span style="color:var(--mut)">' + ech(c.d.lignes[0].lib) + '</span></span><span style="text-align:right;color:var(--mut)">' + dt(c.date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" }) + "</span></div>"; }).join("") : "<p>Aucune commande à préparer pour l'instant.</p>") + '<button type="button" class="btn-sec btn-sm" data-cm-voir>Voir les commandes</button>';
    opt.accueil.style.display = "";
    opt.accueil.querySelector("[data-cm-voir]").onclick = opt.ouvrir;
  }
  async function charger(silencieux) {
    if (occupe) return;
    try { var d = await appel("/gestion"); if (occupe) return; E = d; dernier = Date.now(); opt.nav.style.display = ""; retenir(); dessiner(); }
    catch (e) {
      if (e.statut === 403) { opt.nav.style.display = "none"; return; } // compte non autorisé : l'onglet n'existe pas pour lui
      opt.nav.style.display = "";
      if (!E || !silencieux) { if (E) alert(e.message); else opt.el.innerHTML = '<div class="cm"><div class="cm-vide"><p style="margin:0 0 14px">' + ech(e.message) + '</p><button type="button" class="cm-b" data-a="actualiser">Réessayer</button></div></div>'; }
    }
  }
  async function clic(e) {
    var b = e.target.closest("[data-a]"); if (!b || b.tagName === "SELECT") return;
    var a = b.dataset.a, id = b.dataset.id, c = id && E && trouver(id), z = id ? '[data-err="' + id + '"]' : "#cm-err-cal", r;
    if (a === "actualiser") return charger();
    if (a === "vers-cal") return defiler("#cm-cal");
    retenir();
    if (a === "ouvrir") { ouverts[id] = !ouverts[id]; annul = null; }
    else if (a === "vue") vue = b.dataset.v;
    else if (a === "mois") mois = new Date(mois.getFullYear(), mois.getMonth() + +b.dataset.n, 1);
    else if (a === "jour") jourSel = jourSel === b.dataset.j ? null : b.dataset.j;
    else if (a === "nouveau") { form = form || {}; cree = null; dessiner(); haut(); return; }
    else if (a === "fermer") { form = null; cree = null; }
    else if (a === "copier") return copier(b, c.lien);
    else if (a === "copier-cree") return copier(b, cree.lien);
    else if (a === "partager") { navigator.share({ title: "Cake Délice", text: "Votre gâteau Cake Délice, à confirmer ici :", url: cree.lien }).catch(function () {}); return; }
    else if (a === "refaire") { form = { nom: c.nom, email: c.email, tel: c.tel, quoi: c.d.lignes[0].lib, date: c.date >= E.aujourdhui ? c.date : "", prix: String(c.d.lignes[0].total / 100).replace(".", ","), mode: c.d.mode, commune: c.d.commune, adresse: c.d.adresse, livraison: c.d.livraison ? String(c.d.livraison / 100).replace(".", ",") : "", allergies: c.d.allergies }; cree = null; dessiner(); haut(); return; }
    else if (a === "annuler") annul = id;
    else if (a === "annuler-non") annul = null;
    else {
      if (a === "solde") r = await agir("/gestion/solde", { id: id, regle: !c.solde_le }, z);
      else if (a === "annuler-ok") { r = await agir("/gestion/annulation", { id: id, annulee: true }, z); if (r) { annul = null; vue = "passees"; } }
      else if (a === "retablir") { r = await agir("/gestion/annulation", { id: id, annulee: false }, z); if (r) vue = c.date >= E.aujourdhui ? "avenir" : "passees"; }
      else if (a === "lien-annuler") { if (!confirm("Annuler ce lien ? Le client ne pourra plus payer et la date sera libérée.")) return; r = await agir("/gestion/annuler", { id: id }, z); }
      else if (a === "bloquer") r = await agir("/gestion/jours", { du: jourSel, ferme: b.dataset.v === "1" }, z);
      else if (a === "periode") {
        var du = opt.el.querySelector("#cm-du").value, au = opt.el.querySelector("#cm-au").value;
        if (!du || !au) { opt.el.querySelector(z).textContent = "Choisissez les deux dates."; return; }
        r = await agir("/gestion/jours", { du: du, au: au, ferme: b.dataset.v === "1" }, z); if (r) { mois = new Date(dt(du).getFullYear(), dt(du).getMonth(), 1); jourSel = du; }
      }
      if (!r) return;
    }
    dessiner();
    // le clavier garde sa place après le nouvel affichage
    var s = '[data-a="' + a + '"]' + (id ? '[data-id="' + id + '"]' : "") + (b.dataset.j ? '[data-j="' + b.dataset.j + '"]' : "") + (b.dataset.v ? '[data-v="' + b.dataset.v + '"]' : "") + (b.dataset.n ? '[data-n="' + b.dataset.n + '"]' : ""), n = opt.el.querySelector(s); if (n) n.focus({ preventScroll: true });
  }
  async function change(e) {
    if (e.target.dataset.a === "places") { if (await agir("/gestion/jours", { du: jourSel, places: +e.target.value }, "#cm-err-cal")) dessiner(); return; }
    if (e.target.form && e.target.form.id === "cm-form") { retenir(); if (e.target.name === "mode") dessiner(); else if (e.target.name === "date") avis(); }
  }

  window.CommandesCake = {
    demarrer: function (o) {
      opt = o; var s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s);
      o.el.addEventListener("click", clic); o.el.addEventListener("change", change);
      o.el.addEventListener("submit", function (e) { e.preventDefault(); envoyerForm(); });
      o.el.innerHTML = '<div class="cm"><div class="cm-vide">Chargement de vos commandes…</div></div>';
      charger(true);
      // Mise à jour discrète : toutes les minutes si l'écran est ouvert, jamais pendant une saisie ou une annulation
      var saisie = function () { return form || cree || annul || (opt.el.contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)); };
      setInterval(function () { if (!document.hidden && !saisie()) charger(true); }, 60000);
      document.addEventListener("visibilitychange", function () { if (!document.hidden && !saisie() && Date.now() - dernier > 15000) charger(true); });
    },
    ouvert: function () { if (opt && !form && Date.now() - dernier > 15000) charger(true); }
  };
})();
