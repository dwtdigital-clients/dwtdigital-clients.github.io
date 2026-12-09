/* Pièces jointes de la messagerie (captures d'écran) — partagé par espace.html et dashboard.html.
   - preparer(file)  : vérifie que c'est une image, compresse dans le navigateur si > 2 Mo (ou format non accepté)
   - composer(opts)  : sélection de 1 à 3 images + aperçu avant envoi (bouton, coller, glisser-déposer)
   - grille(id, n)   : vignettes cliquables dans une bulle ; remplir(fetcher) pose les URLs signées (bucket privé)
   - ouvrir(urls, i) : visionneuse plein écran
   Les fichiers vivent dans un bucket PRIVÉ : les URLs viennent du Worker (/msg-media), valables 1 h. */
(function(){
  "use strict";
  var OK = { 'image/png':1, 'image/jpeg':1, 'image/webp':1 };
  var MAX = 3, CIBLE = 2*1024*1024, PLAFOND = 10*1024*1024, BORD = 2400, VIE = 50*60*1000;

  var st = document.createElement('style');
  st.textContent =
    '.pj-prev{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}.pj-prev:empty{display:none}' +
    '.pj-it{position:relative;width:64px;height:64px;border-radius:11px;overflow:hidden;border:1px solid var(--border,rgba(255,255,255,.15));background:rgba(255,255,255,.05)}' +
    '.pj-it img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.pj-it button{position:absolute;top:3px;right:3px;width:22px;height:22px;border-radius:50%;border:0;background:rgba(10,0,20,.78);color:#fff;font-size:14px;line-height:22px;padding:0;cursor:pointer}' +
    '.pj-it.pj-wait::after{content:"";position:absolute;inset:0;background:rgba(10,0,20,.45)}' +
    '.pj-btn{flex-shrink:0;width:44px;height:44px;border-radius:12px;border:1px solid var(--border,rgba(255,255,255,.15));background:rgba(255,255,255,.05);color:var(--ink,#F6F1FA);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;transition:border-color .16s,background .16s}' +
    '.pj-btn:hover{border-color:var(--acc,#d49bff);background:rgba(255,255,255,.09)}.pj-btn:disabled{opacity:.45;cursor:not-allowed}' +
    '.pj-btn svg{width:20px;height:20px}' +
    '.pj-drop{outline:2px dashed var(--acc,#d49bff);outline-offset:4px;border-radius:14px}' +
    '.pj-grille{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 6px}' +
    '.pj-th{width:96px;height:96px;padding:0;border-radius:10px;overflow:hidden;border:1px solid var(--border,rgba(255,255,255,.15));background:rgba(255,255,255,.06);cursor:zoom-in;position:relative}' +
    '.pj-th img{width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity .2s}.pj-th img.on{opacity:1}' +
    '.pj-th:not(.ok)::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.08) 50%,transparent 70%);background-size:200% 100%;animation:pjShim 1.2s linear infinite}' +
    '.pj-th.ko{cursor:default}.pj-th.ko::after{animation:none;background:none}.pj-th.ko span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:.66rem;color:var(--mut,#aaa);text-align:center;padding:6px}' +
    '@keyframes pjShim{to{background-position:-200% 0}}' +
    '@media(prefers-reduced-motion:reduce){.pj-th:not(.ok)::after{animation:none}}' +
    '.pj-lb{position:fixed;inset:0;z-index:400;display:none;align-items:center;justify-content:center;background:rgba(6,3,12,.9);padding:20px}.pj-lb.on{display:flex}' +
    '.pj-lb img{max-width:100%;max-height:100%;border-radius:10px;box-shadow:0 30px 80px -20px rgba(0,0,0,.8);background:#fff}' +
    '.pj-lb .pj-x,.pj-lb .pj-nav{position:absolute;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(20,4,32,.8);color:#fff;font-size:1.4rem;line-height:1;cursor:pointer}' +
    '.pj-lb .pj-x{top:14px;right:14px}.pj-lb .pj-nav{top:50%;transform:translateY(-50%)}.pj-lb .pj-g{left:14px}.pj-lb .pj-d{right:14px}' +
    '.pj-lb a{position:absolute;bottom:16px;left:50%;transform:translateX(-50%);font-size:.8rem;color:#fff;background:rgba(20,4,32,.8);border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:7px 14px;text-decoration:none}';
  document.head.appendChild(st);

  function lire(file){
    return new Promise(function(res, rej){
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function(){ res(im); setTimeout(function(){ URL.revokeObjectURL(u); }, 0); };
      im.onerror = function(){ URL.revokeObjectURL(u); rej(new Error('illisible')); };
      im.src = u;
    });
  }
  function versBlob(c, q){ return new Promise(function(r){ c.toBlob(r, 'image/jpeg', q); }); }

  // Renvoie un Blob prêt à envoyer (png/jpg/webp, idéalement ≤ 2 Mo, jamais > 10 Mo)
  async function preparer(file){
    var nom = file && file.name ? file.name : 'Image';
    var estImage = /^image\//.test(file.type || '') || /\.(heic|heif|png|jpe?g|webp|gif|bmp)$/i.test(nom);
    if(!estImage) throw new Error(nom + ' : ce n’est pas une image.');
    if(OK[file.type] && file.size <= CIBLE) return file;
    var im;
    try{ im = await lire(file); }
    catch(e){ throw new Error(nom + ' : format non lu, envoyez une capture PNG ou JPG.'); }
    var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
    var s = Math.min(1, BORD/Math.max(w, h, 1)), q = .86, blob = null;
    for(var k=0; k<8; k++){
      var c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w*s)); c.height = Math.max(1, Math.round(h*s));
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      blob = await versBlob(c, q);
      if(blob && blob.size <= CIBLE) break;
      if(q > .62) q -= .12; else s *= .8;
    }
    if(!blob) throw new Error(nom + ' : compression impossible.');
    if(blob.size > PLAFOND) throw new Error(nom + ' : image trop lourde (max 10 Mo).');
    return blob;
  }

  // Zone de composition : opts = { bouton, input, apercu, zone, saisie, onErreur, onChange }
  function composer(o){
    var items = [], occupe = false;
    function rendre(){
      o.apercu.innerHTML = '';
      items.forEach(function(it, i){
        var d = document.createElement('div'); d.className = 'pj-it' + (it.blob ? '' : ' pj-wait');
        var im = document.createElement('img'); im.alt = 'Aperçu de la capture ' + (i+1); im.src = it.url; d.appendChild(im);
        var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Retirer cette image'); b.textContent = '×';
        b.onclick = function(){ URL.revokeObjectURL(it.url); items.splice(items.indexOf(it), 1); rendre(); };
        d.appendChild(b); o.apercu.appendChild(d);
      });
      if(o.bouton) o.bouton.disabled = occupe || items.length >= MAX;
      if(o.onChange) o.onChange(items.length);
    }
    async function ajouter(files){
      var arr = Array.prototype.slice.call(files || []);
      if(!arr.length) return;
      if(items.length + arr.length > MAX){ if(o.onErreur) o.onErreur('3 images maximum par message.'); arr = arr.slice(0, Math.max(0, MAX - items.length)); }
      for(var i=0; i<arr.length; i++){
        var f = arr[i], it = { url: URL.createObjectURL(f), blob: null };
        items.push(it); rendre();
        try{ it.blob = await preparer(f); URL.revokeObjectURL(it.url); it.url = URL.createObjectURL(it.blob); }
        catch(e){ URL.revokeObjectURL(it.url); items.splice(items.indexOf(it), 1); if(o.onErreur) o.onErreur(e.message); }
        rendre();
      }
    }
    if(o.bouton) o.bouton.addEventListener('click', function(){ o.input.click(); });
    o.input.addEventListener('change', function(){ ajouter(o.input.files); o.input.value = ''; });
    if(o.saisie) o.saisie.addEventListener('paste', function(e){
      var fs = e.clipboardData && e.clipboardData.files;
      if(fs && fs.length){ e.preventDefault(); ajouter(fs); }
    });
    if(o.zone){
      o.zone.addEventListener('dragover', function(e){ if(e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types||[], 'Files') >= 0){ e.preventDefault(); o.zone.classList.add('pj-drop'); } });
      o.zone.addEventListener('dragleave', function(){ o.zone.classList.remove('pj-drop'); });
      o.zone.addEventListener('drop', function(e){ if(e.dataTransfer && e.dataTransfer.files.length){ e.preventDefault(); o.zone.classList.remove('pj-drop'); ajouter(e.dataTransfer.files); } });
    }
    return {
      // blobs prêts (attend la fin des compressions en cours)
      pret: function(){ return items.every(function(it){ return !!it.blob; }); },
      blobs: function(){ return items.filter(function(it){ return it.blob; }).map(function(it){ return it.blob; }); },
      nombre: function(){ return items.length; },
      occupe: function(v){ occupe = !!v; rendre(); },
      vider: function(){ items.forEach(function(it){ URL.revokeObjectURL(it.url); }); items = []; rendre(); }
    };
  }

  // Vignettes dans une bulle de message (remplies ensuite par remplir())
  var CACHE = {};
  function grille(id, n){
    n = Math.min(MAX, n|0); if(!n) return '';
    var h = '<div class="pj-grille" data-pj="' + String(id).replace(/[^\w-]/g, '') + '">';
    for(var i=0; i<n; i++) h += '<button type="button" class="pj-th" data-i="' + i + '" aria-label="Agrandir la capture ' + (i+1) + '"><img alt=""></button>';
    return h + '</div>';
  }
  function poser(racine){
    Array.prototype.forEach.call((racine || document).querySelectorAll('.pj-grille[data-pj]'), function(gr){
      var c = CACHE[gr.getAttribute('data-pj')]; if(!c) return;
      Array.prototype.forEach.call(gr.querySelectorAll('.pj-th'), function(b){
        var u = c.urls[+b.getAttribute('data-i')], im = b.querySelector('img');
        if(!u){ b.classList.add('ko'); if(!b.querySelector('span')){ var s = document.createElement('span'); s.textContent = 'Image indisponible'; b.appendChild(s); } return; }
        if(im.getAttribute('src') !== u){ im.onload = function(){ im.classList.add('on'); b.classList.add('ok'); }; im.src = u; }
      });
    });
  }
  // fetcher(ids) -> Promise<{ id: [url|null, …] }>. Ne redemande que les ids absents ou dont l'URL expire bientôt.
  async function remplir(racine, fetcher){
    var ids = [];
    Array.prototype.forEach.call((racine || document).querySelectorAll('.pj-grille[data-pj]'), function(gr){
      var id = gr.getAttribute('data-pj'), c = CACHE[id];
      if((!c || Date.now() - c.t > VIE) && ids.indexOf(id) < 0) ids.push(id);
    });
    poser(racine);
    if(!ids.length) return;
    try{
      var m = await fetcher(ids) || {};
      ids.forEach(function(id){ CACHE[id] = { urls: m[id] || [], t: Date.now() }; });
    }catch(e){ ids.forEach(function(id){ if(!CACHE[id]) CACHE[id] = { urls: [], t: Date.now() - VIE + 30000 }; }); }
    poser(racine);
  }
  function memoriser(id, urls){ CACHE[String(id).replace(/[^\w-]/g, '')] = { urls: urls, t: Date.now() + 1e12 }; }

  // Visionneuse
  var LB = null, LISTE = [], POS = 0;
  function montrer(){ var im = LB.querySelector('img'), a = LB.querySelector('a'); im.src = LISTE[POS]; a.href = LISTE[POS];
    LB.querySelector('.pj-g').style.display = LB.querySelector('.pj-d').style.display = LISTE.length > 1 ? '' : 'none'; }
  function fermer(){ if(LB){ LB.classList.remove('on'); LB.querySelector('img').removeAttribute('src'); } }
  function ouvrir(urls, i){
    LISTE = (urls || []).filter(Boolean); if(!LISTE.length) return; POS = Math.max(0, Math.min(LISTE.length-1, i|0));
    if(!LB){
      LB = document.createElement('div'); LB.className = 'pj-lb'; LB.setAttribute('role', 'dialog'); LB.setAttribute('aria-modal', 'true'); LB.setAttribute('aria-label', 'Capture d’écran');
      LB.innerHTML = '<img alt="Capture d’écran"><button type="button" class="pj-x" aria-label="Fermer">×</button>' +
        '<button type="button" class="pj-nav pj-g" aria-label="Image précédente">‹</button><button type="button" class="pj-nav pj-d" aria-label="Image suivante">›</button>' +
        '<a target="_blank" rel="noopener">Ouvrir en grand ↗</a>';
      LB.addEventListener('click', function(e){ if(e.target === LB || e.target.classList.contains('pj-x')) fermer(); });
      LB.querySelector('.pj-g').onclick = function(){ POS = (POS - 1 + LISTE.length) % LISTE.length; montrer(); };
      LB.querySelector('.pj-d').onclick = function(){ POS = (POS + 1) % LISTE.length; montrer(); };
      document.addEventListener('keydown', function(e){
        if(!LB.classList.contains('on')) return;
        if(e.key === 'Escape') fermer();
        else if(e.key === 'ArrowLeft' && LISTE.length > 1) LB.querySelector('.pj-g').click();
        else if(e.key === 'ArrowRight' && LISTE.length > 1) LB.querySelector('.pj-d').click();
      });
      document.body.appendChild(LB);
    }
    montrer(); LB.classList.add('on'); LB.querySelector('.pj-x').focus();
  }
  document.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('.pj-th') : null; if(!b || b.classList.contains('ko')) return;
    var gr = b.closest('.pj-grille'), c = gr ? CACHE[gr.getAttribute('data-pj')] : null; if(!c) return;
    ouvrir(c.urls, +b.getAttribute('data-i'));
  });

  // Envoi d'un blob vers une URL signée Supabase (créée par le Worker)
  async function envoyer(uploadUrl, blob, anon){
    var ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
    var fd = new FormData(); fd.append('cacheControl', '3600'); fd.append('', blob, 'capture.' + ext);
    var r = await fetch(uploadUrl, { method: 'PUT', body: fd, headers: { apikey: anon, Authorization: 'Bearer ' + anon } });
    if(!r.ok){ var t = await r.text().catch(function(){ return ''; }); throw new Error('envoi de l’image (' + r.status + ') ' + t.slice(0, 120)); }
  }

  window.DWTPJ = { MAX: MAX, preparer: preparer, composer: composer, grille: grille, remplir: remplir, memoriser: memoriser, ouvrir: ouvrir, envoyer: envoyer };
})();
