/* Radar tendances — rendu partagé (espace client + aperçu du dashboard).
   Un seul code d'affichage : ce que Darell prévisualise = ce que le client voit.
   Besoin des variables CSS du site (--disp, --acc, --gl, --ink, --mut, --border) et de la classe .card. */
(function () {
  var CSS = [
    '.rd-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:14px}',
    '.rd-head h3{font-family:var(--disp);font-weight:800;font-size:1.45rem;margin:0;line-height:1.2}',
    '.rd-sem{font-size:.78rem;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--acc)}',
    '.rd-hist{background:rgba(255,255,255,.04);border:1px solid var(--border);color:var(--ink);border-radius:999px;padding:8px 14px;font:inherit;font-size:.84rem}',
    '.card .rd-resume{font-size:1rem;line-height:1.55;color:var(--ink);margin:0}',
    '.rd-lbl{font-family:var(--disp);font-weight:700;font-size:1.05rem;margin:30px 0 12px;display:flex;align-items:center;gap:10px}',
    '.rd-lbl::after{content:"";flex:1;height:1px;background:var(--border)}',
    '.rd-th{position:relative;display:block;border-radius:14px;overflow:hidden;background:linear-gradient(160deg,#4F0F5C,#2D0636);aspect-ratio:9/16;flex:none;text-decoration:none;box-shadow:0 10px 30px rgba(0,0,0,.35)}',
    '.rd-th img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s cubic-bezier(.2,.7,.2,1)}',
    'a.rd-th:hover img{transform:scale(1.04)}',
    '.rd-th .emo{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:2.6rem}',
    '.rd-th .play{position:absolute;left:50%;top:50%;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;background:rgba(11,6,16,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;opacity:.9}',
    '.rd-th .play::after{content:"";border-left:12px solid #fff;border-top:7px solid transparent;border-bottom:7px solid transparent;margin-left:3px}',
    '.rd-badge{position:absolute;left:8px;right:8px;bottom:8px;padding:6px 9px;border-radius:10px;background:rgba(11,6,16,.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#fff;font-size:.72rem;line-height:1.25}',
    '.rd-badge b{display:block;font-family:var(--disp);font-weight:800;font-size:1.05rem;color:var(--gl)}',
    '.rd-ideas{display:grid;gap:16px}',
    '.card.rd-i{padding:0;overflow:hidden}',
    '.rd-i-top{padding:14px 20px;background:linear-gradient(120deg,rgba(123,31,162,.5),rgba(45,6,54,.15));border-bottom:1px solid var(--border);display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}',
    '.rd-i-top .k{font-size:.7rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--gl)}',
    '.rd-i-top h4{font-family:var(--disp);font-weight:800;font-size:1.08rem;margin:0}',
    '.rd-i-body{padding:18px 20px 20px;display:grid;grid-template-columns:150px 1fr;gap:22px;align-items:start}',
    '.rd-sm{font-size:.7rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--acc)}',
    '.rd-acc{font-family:var(--disp);font-weight:800;font-size:1.25rem;line-height:1.3;color:#fff;margin:4px 0 16px}',
    '.rd-plans{list-style:none;counter-reset:pl;margin:8px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px}',
    '.rd-plans li{counter-increment:pl;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.04);border:1px solid var(--border);font-size:.86rem;line-height:1.4;color:var(--ink)}',
    '.rd-plans li::before{content:counter(pl);display:flex;width:22px;height:22px;margin-bottom:6px;border-radius:50%;background:rgba(212,155,255,.18);color:var(--acc);font-size:.72rem;font-weight:700;align-items:center;justify-content:center}',
    '.rd-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}',
    '.rd-chip{font-size:.8rem;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.05);border:1px solid var(--border);color:var(--ink)}',
    '.rd-more{margin-top:12px;font-size:.84rem;color:var(--mut)}',
    '.rd-more summary{cursor:pointer;color:var(--acc);font-weight:600;list-style:none}',
    '.rd-more summary::-webkit-details-marker{display:none}',
    '.rd-more summary::before{content:"+ "}',
    '.rd-more[open] summary::before{content:"\\2013  "}',
    '.rd-more p{margin:8px 0 0;line-height:1.5}',
    '.rd-insp{display:block;margin-top:8px;font-size:.74rem;color:var(--mut);text-align:center;text-decoration:none}',
    /* « Ce qui marche » : les vues en très grand, c'est ce qui accroche */
    '.rd-tends{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}',
    '.card.rd-t{padding:16px;display:grid;grid-template-columns:84px 1fr;gap:12px 16px;align-items:center}',
    '.rd-t-txt{grid-column:1/-1}',
    '.rd-stat{font-family:var(--disp);font-weight:800;line-height:1;color:var(--gl);font-size:1.95rem;letter-spacing:-.02em;white-space:nowrap}',
    '.rd-stat span{display:block;margin-top:4px}',
    '.rd-stat span{font-family:var(--body);font-weight:600;font-size:.84rem;color:var(--ink);letter-spacing:0}',
    '.rd-x{display:inline-block;margin:8px 0 2px;padding:4px 10px;border-radius:999px;background:rgba(123,201,58,.14);border:1px solid rgba(123,201,58,.35);color:var(--gl);font-size:.76rem;font-weight:700}',
    '.rd-t h4{font-family:var(--disp);font-weight:700;font-size:1rem;margin:2px 0 6px;line-height:1.3}',
    '.rd-t-cal{font-family:var(--disp);font-weight:800;font-size:1rem;line-height:1.25;color:var(--ink)}',
    '.card.rd-t p{font-size:.86rem;line-height:1.45;margin:0}',
    '.card.rd-t .pr{margin-top:8px;color:var(--gl);font-weight:600;font-size:.84rem}',
    '.rd-t .rd-th .play,.rd-chez .rd-th .play{display:none}',
    '.card.rd-chez{display:grid;grid-template-columns:96px 1fr;gap:16px;align-items:center}',
    '.card.rd-chez p{margin:8px 0 0;font-size:.92rem;line-height:1.55;color:var(--ink)}',
    '.rd-moins{display:grid;gap:10px}.card.rd-m{display:grid;grid-template-columns:72px 1fr;gap:14px;align-items:center}.card.rd-m b{display:block;font-size:.92rem;line-height:1.45;color:var(--ink)}.card.rd-m small{display:block;margin-top:4px;font-size:.8rem;color:var(--mute,#9a93a5)}.rd-m .rd-th .play{display:none}',
    '.rd-prev{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}',
    '.card.rd-p{padding:14px 16px}',
    '.rd-p-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px}',
    '.rd-p-h b{font-family:var(--disp);font-weight:800;font-size:1rem;color:var(--ink)}',
    '.rd-p-h span{font-size:.78rem;font-weight:600;color:var(--gl)}',
    '.card.rd-p p{margin:6px 0 0;font-size:.88rem;line-height:1.5}',
    '.rd-ag{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:10px}',
    '.rd-ag a{font-size:.8rem;font-weight:700;color:var(--acc);text-decoration:none}',
    '.rd-src{margin-top:22px;font-size:.8rem;color:var(--mut);line-height:1.8}',
    '.rd-src a{color:var(--acc);text-decoration:none}',
    '@media(max-width:700px){.rd-i-body{grid-template-columns:110px 1fr;gap:14px;padding:14px}.rd-acc{font-size:1.08rem}.rd-plans{grid-template-columns:1fr}.rd-plans li{display:flex;gap:10px;align-items:flex-start;padding:8px 10px}.rd-plans li::before{margin:0;flex:none}.rd-stat{font-size:1.85rem}.card.rd-t,.card.rd-chez{grid-template-columns:84px 1fr;gap:12px 14px}}',
    '@media(max-width:420px){.rd-i-body{grid-template-columns:1fr}.rd-i-body .rd-th{max-width:150px}}'
  ].join('\n');

  function injecte() {
    if (document.getElementById('rd-css')) return;
    var s = document.createElement('style'); s.id = 'rd-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var URL_OK = /^https:\/\/[^\s"'<>]+$/;
  function url(u) { return (RadarView.urlOk || URL_OK).test(String(u || '')) ? String(u) : ''; }
  function semaine(iso) {
    try { var d = new Date(iso + 'T12:00:00Z'), f = new Date(d.getTime() + 6 * 864e5), o = { day: 'numeric', month: 'long' };
      return 'Semaine du ' + d.toLocaleDateString('fr-FR', o) + ' au ' + f.toLocaleDateString('fr-FR', o); } catch (e) { return ''; }
  }
  // badge posé par le Worker : « ×54,7 · 280 600 vues » ou « 10 300 vues »
  function chiffres(badge) {
    var p = String(badge || '').split(' · ');
    var vues = (p[p.length - 1] || '').replace(/\s*vues\s*$/, '');
    var x = p.length > 1 ? p[0].replace(/^×/, '') : '';
    return { vues: vues, x: x };
  }
  function stat(badge) {
    if (!badge) return '';
    var c = chiffres(badge);
    return '<div class="rd-stat">' + esc(c.vues) + '<span>vues</span></div>' + (c.x ? '<div class="rd-x">' + esc(c.x) + ' × plus que d’habitude</div>' : '');
  }
  function thumb(img, lien, badge, emo) {
    var b = '';
    if (badge) { var p = String(badge).split(' · '); b = '<div class="rd-badge">' + (p.length > 1 ? '<b>' + esc(p[0]) + '</b>' + esc(p[1]) : '<b>' + esc(p[0]) + '</b>') + '</div>'; }
    var inner = url(img) ? '<img src="' + esc(img) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' + (url(lien) ? '<span class="play"></span>' : '') : '<span class="emo">' + (emo || '✨') + '</span>';
    return url(lien) ? '<a class="rd-th" href="' + esc(lien) + '" target="_blank" rel="noopener" title="Voir la vidéo">' + inner + b + '</a>' : '<div class="rd-th">' + inner + b + '</div>';
  }

  // Liens « Ajouter à mon agenda » (fêtes à prévoir) : .ics servi par le Worker, ou Google Agenda
  function agenda(id, a) {
    if (!/^[0-9a-f-]{36}$/i.test(String(id || '')) || !/^\d{4}-\d{2}-\d{2}$/.test(String(a && a.date || ''))) return null;
    var d1 = a.date.replace(/-/g, ''), d2 = new Date(Date.parse(a.date + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10).replace(/-/g, '');
    return { ics: 'https://dwt-admin.darellwilliampro1.workers.dev/radar/agenda?r=' + id + '&d=' + a.date,
      google: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(a.evenement + ' — vidéo à préparer') + '&dates=' + d1 + '/' + d2 + '&details=' + encodeURIComponent(String(a.conseil || '') + '\n\nIdée du Radar tendances — DWT Digital') };
  }

  // list = [{semaine, contenu}], k = index affiché, onSelect = nom d'une fonction globale (historique), ou rien
  function render(el, list, k, onSelect) {
    injecte();
    var x = list[k], c = x && x.contenu; if (!el || !c) return;
    var hist = (onSelect && list.length > 1) ? '<select class="rd-hist" onchange="' + onSelect + '(+this.value)">' + list.map(function (r, i) { return '<option value="' + i + '"' + (i === k ? ' selected' : '') + '>' + esc(semaine(r.semaine)) + '</option>'; }).join('') + '</select>' : '';
    var h = '<div class="rd-head"><div><div class="rd-sem">' + esc(semaine(x.semaine)) + '</div><h3>Vos 3 vidéos à filmer cette semaine</h3></div>' + hist + '</div>' +
      (c.resume ? '<div class="card"><p class="rd-resume">' + esc(c.resume) + '</p></div>' : '') +
      '<div class="rd-lbl">🎥 Prêtes à filmer</div><div class="rd-ideas">' + (c.idees || []).map(function (d, i) {
        var chip = function (ic, v) { return v ? '<span class="rd-chip">' + ic + ' ' + esc(v) + '</span>' : ''; };
        var plus = [d.texte_ecran ? '<p><b>Texte à l’écran :</b> ' + esc(d.texte_ecran) + '</p>' : '', d.pourquoi ? '<p><b>Pourquoi ça peut marcher :</b> ' + esc(d.pourquoi) + '</p>' : ''].join('');
        return '<div class="card rd-i"><div class="rd-i-top"><span class="k">Idée ' + (i + 1) + '</span><h4>' + esc(d.titre) + '</h4></div><div class="rd-i-body">' +
          '<div>' + thumb(d.image, d.inspiration_url, d.badge, '🎬') + (d.compte && url(d.inspiration_url) ? '<a class="rd-insp" href="' + esc(d.inspiration_url) + '" target="_blank" rel="noopener">Inspiré de ' + esc(d.compte) + '</a>' : '') + '</div>' +
          '<div><div class="rd-sm">Votre phrase d’accroche</div><div class="rd-acc">« ' + esc(d.accroche) + ' »</div>' +
          '<div class="rd-sm">Ce qu’on filme</div><ol class="rd-plans">' + (d.plans || []).slice(0, 4).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol>' +
          '<div class="rd-chips">' + chip('⏱', d.duree) + chip('📅', d.quand) + chip('🎵', d.son) + '</div>' +
          (plus ? '<details class="rd-more"><summary>Plus de détails</summary>' + plus + '</details>' : '') + '</div></div></div>';
      }).join('') + '</div>' +
      ((c.a_prevoir || []).length ? '<div class="rd-lbl">📅 À prévoir</div><div class="rd-prev">' + c.a_prevoir.map(function (a) {
        var lk = agenda(x.id, a);
        return '<div class="card rd-p"><div class="rd-p-h"><b>' + esc(a.evenement) + '</b><span>' + esc(a.quand) + '</span></div><p>' + esc(a.conseil) + '</p>' +
          (lk ? '<div class="rd-ag"><a href="' + esc(lk.ics) + '">＋ Ajouter à mon agenda</a><a href="' + esc(lk.google) + '" target="_blank" rel="noopener">Google Agenda</a></div>' : '') + '</div>';
      }).join('') + '</div>' : '') +
      '<div class="rd-lbl">📈 Ce qui marche en ce moment</div><div class="rd-tends">' + (c.tendances || []).map(function (t) {
        var haut = t.badge ? '<div>' + stat(t.badge) + '</div>' : '<div class="rd-t-cal">' + esc(t.titre) + '</div>';
        return '<div class="card rd-t">' + thumb(t.image, t.video_url, '', url(t.video_url) ? '🎬' : '🗓️') + haut + '<div class="rd-t-txt">' + (t.badge ? '<h4>' + esc(t.titre) + '</h4>' : '') + '<p>' + esc(t.constat) + '</p>' + (t.pour_vous ? '<p class="pr">→ ' + esc(t.pour_vous) + '</p>' : '') +
          (t.preuve ? '<details class="rd-more"><summary>Les chiffres</summary><p>' + esc(t.preuve) + '</p></details>' : '') + '</div></div>';
      }).join('') + '</div>' +
      (c.chez_vous ? '<div class="rd-lbl">⭐ Chez vous</div><div class="card rd-chez">' + thumb(c.chez_vous_image, c.chez_vous_video_url, '', '⭐') + '<div>' + stat(c.chez_vous_badge) + '<p>' + esc(c.chez_vous) + '</p></div></div>' : '') +
      ((c.moins_pris || []).length ? '<div class="rd-lbl">📉 Ce qui a moins pris</div><div class="rd-moins">' + c.moins_pris.map(function (m) {
        return '<div class="card rd-m">' + thumb(m.image, m.video_url, '', '📉') + '<div><b>' + esc(m.texte) + '</b>' + (m.legende ? '<small>« ' + esc(m.legende) + ' »</small>' : '') + '</div></div>';
      }).join('') + '</div>' : '') +
      ((c.sources || []).length ? '<details class="rd-more rd-src"><summary>Sources</summary><p>' + (c.sources || []).filter(function (s) { return url(s.url); }).map(function (s) { return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.titre || s.url) + '</a>'; }).join(' · ') + '</p></details>' : '');
    el.innerHTML = h;
  }

  var RadarView = { render: render, semaine: semaine, urlOk: null };
  window.RadarView = RadarView;
})();
