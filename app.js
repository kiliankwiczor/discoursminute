/* Discours Minute — interface : questionnaire, génération, aperçu, paiement, kit complet. */
(function () {
  'use strict';
  const C = window.DM_CONFIG, E = window.DMEngine;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const KEY = 'dm_state_v1';
  const save = (st) => localStorage.setItem(KEY, JSON.stringify(st));
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };

  // ---------- Questions ----------
  const QUAL_OPTS = [
    ['loyal', 'Loyal·e'], ['drole', 'Drôle'], ['genereux', 'Généreux·se'], ['attentionne', 'Attentionné·e'], ['solaire', 'Solaire'],
    ['determine', 'Déterminé·e'], ['fiable', 'Fiable'], ['passionne', 'Passionné·e'], ['ecoute', 'À l’écoute'], ['courageux', 'Courageux·se'],
  ];
  const GENRE = (lh, lf) => [['h', lh], ['f', lf]];
  const TON_DUREE = {
    titre: 'Dernière étape : le ton et la durée',
    champs: [
      { id: 'ton', type: 'choice', label: 'Le ton', required: true, options: [['drole', '😂 Drôle'], ['equilibre', '😊 Drôle et émouvant'], ['emouvant', '🥹 Émouvant']] },
      { id: 'duree', type: 'choice', label: 'La durée', required: true, options: [['court', 'Court (1 à 2 min)'], ['moyen', 'Moyen (≈ 3 min)'], ['long', 'Long (4 à 5 min)']] },
    ],
  };
  const MOI = {
    titre: 'On commence par toi',
    champs: [
      { id: 'orateur', type: 'text', label: 'Ton prénom', placeholder: 'Ex. Julien', required: true },
      { id: 'orateurGenre', type: 'choice', label: 'Tu es', required: true, options: GENRE('Un homme', 'Une femme') },
    ],
  };
  const QUESTIONS = {
    mariage: [
      MOI,
      { titre: 'De qui es-tu le témoin ?', champs: [
        { id: 'ami', type: 'text', label: 'Son prénom', placeholder: 'Ex. Thomas', required: true },
        { id: 'amiGenre', type: 'choice', label: 'C’est', required: true, options: GENRE('Le marié', 'La mariée') } ] },
      { titre: 'Et la personne qu’il ou elle épouse ?', champs: [
        { id: 'partenaire', type: 'text', label: 'Son prénom', placeholder: 'Ex. Emma', required: true },
        { id: 'partenaireGenre', type: 'choice', label: 'C’est', required: true, options: GENRE('Un homme', 'Une femme') } ] },
      { titre: 'Votre lien', champs: [
        { id: 'lien', type: 'choice', label: 'Tu es son ou sa…', required: true, options: [['enfance', 'Ami·e d’enfance'], ['frere', 'Frère / sœur'], ['fac', 'Ami·e de fac'], ['travail', 'Collègue devenu·e ami·e'], ['cousin', 'Cousin·e'], ['autre', 'Ami·e']] },
        { id: 'annees', type: 'number', label: 'Vous vous connaissez depuis combien d’années ?', placeholder: 'Ex. 15' } ] },
      { titre: 'Comment vous êtes-vous rencontrés ?', aide: 'Une phrase suffit. Commence par « en », « à », « quand »…', champs: [
        { id: 'rencontreAmi', type: 'text', label: 'Votre rencontre (facultatif)', placeholder: 'Ex. en CE2, quand il m’a volé mon goûter' } ] },
      { titre: 'Ses plus grandes qualités', aide: 'Choisis jusqu’à 3 qualités. On les illustrera avec des exemples.', champs: [
        { id: 'qualites', type: 'multi', label: '', max: 3, required: true, options: QUAL_OPTS } ] },
      { titre: 'L’anecdote qui fera rire la salle', aide: 'C’est le cœur du discours. Raconte-la comme à un ami, on s’occupe du reste.', champs: [
        { id: 'anecdote', type: 'textarea', label: 'Ton anecdote (fortement conseillé)', placeholder: 'Ex. En 2015, on est partis en road trip en Espagne avec 50 euros chacun. On a fini par dormir sur une plage à Valence.' } ] },
      { titre: 'Un petit défaut attachant ?', aide: 'Une manie gentille, pas un vrai défaut. Ça rend le discours vivant.', champs: [
        { id: 'defaut', type: 'text', label: 'Son petit défaut (facultatif)', placeholder: 'Ex. il est toujours en retard, même à son propre anniversaire' } ] },
      { titre: 'Le couple', champs: [
        { id: 'rencontreCouple', type: 'text', label: 'Comment se sont-ils rencontrés ? (facultatif)', placeholder: 'Ex. Ils se sont rencontrés à un mariage, justement.' },
        { id: 'apports', type: 'multi', label: 'Qu’est-ce que son ou sa partenaire lui apporte ?', max: 3, options: [['calme', 'Du calme'], ['rires', 'Des rires'], ['equilibre', 'De l’équilibre'], ['confiance', 'De la confiance'], ['aventure', 'L’aventure'], ['douceur', 'De la douceur'], ['ambition', 'De l’ambition'], ['serenite', 'De la sérénité']] } ] },
      TON_DUREE,
    ],
    anniversaire: [
      MOI,
      { titre: 'Qui fête son anniversaire ?', champs: [
        { id: 'fete', type: 'text', label: 'Son prénom', placeholder: 'Ex. Martine', required: true },
        { id: 'feteGenre', type: 'choice', label: 'C’est', required: true, options: GENRE('Un homme', 'Une femme') },
        { id: 'age', type: 'number', label: 'Son âge (facultatif)', placeholder: 'Ex. 60' } ] },
      { titre: 'Ton lien avec cette personne', champs: [
        { id: 'lienFete', type: 'text', label: 'Tu es…', placeholder: 'Ex. sa fille, son meilleur ami, sa collègue' } ] },
      { titre: 'Ses plus grandes qualités', aide: 'Choisis jusqu’à 3 qualités.', champs: [
        { id: 'qualites', type: 'multi', label: '', max: 3, required: true, options: QUAL_OPTS } ] },
      { titre: 'Un souvenir à raconter', aide: 'Raconte-le simplement, on s’occupe du reste.', champs: [
        { id: 'anecdote', type: 'textarea', label: 'Ton souvenir (fortement conseillé)', placeholder: 'Ex. Le jour où elle a organisé un pique-nique surprise sous la pluie, et où tout le monde a fini trempé mais ravi.' } ] },
      { titre: 'Ton souhait pour la suite', champs: [
        { id: 'souhait', type: 'text', label: 'Je lui souhaite… (facultatif)', placeholder: 'Ex. de faire enfin ce voyage au Japon' } ] },
      TON_DUREE,
    ],
    retraite: [
      MOI,
      { titre: 'Qui part ?', champs: [
        { id: 'partant', type: 'text', label: 'Son prénom', placeholder: 'Ex. Gérard', required: true },
        { id: 'partantGenre', type: 'choice', label: 'C’est', required: true, options: GENRE('Un homme', 'Une femme') },
        { id: 'typeDepart', type: 'choice', label: 'Type de départ', required: true, options: [['retraite', 'Départ en retraite'], ['depart', 'Changement de poste / d’entreprise']] } ] },
      { titre: 'Son parcours', champs: [
        { id: 'anneesBoite', type: 'number', label: 'Années passées dans l’entreprise', placeholder: 'Ex. 32' },
        { id: 'poste', type: 'text', label: 'Son poste (facultatif)', placeholder: 'Ex. chef d’atelier' } ] },
      { titre: 'Ton lien avec cette personne', champs: [
        { id: 'lienPartant', type: 'text', label: 'Je suis… (facultatif)', placeholder: 'Ex. son responsable, sa collègue depuis 10 ans' } ] },
      { titre: 'Ses plus grandes qualités', aide: 'Choisis jusqu’à 3 qualités.', champs: [
        { id: 'qualites', type: 'multi', label: '', max: 3, required: true, options: QUAL_OPTS } ] },
      { titre: 'Une histoire de bureau', aide: 'Le souvenir que tout le monde connaît.', champs: [
        { id: 'anecdote', type: 'textarea', label: 'Ton anecdote (fortement conseillé)', placeholder: 'Ex. Le jour où il a réparé la photocopieuse avec un trombone, cinq minutes avant la réunion du directeur.' } ] },
      { titre: 'Et après ?', champs: [
        { id: 'projets', type: 'text', label: 'Ses projets (facultatif)', placeholder: 'Ex. le jardin, les petits-enfants et le camping-car' } ] },
      TON_DUREE,
    ],
  };

  // ---------- État ----------
  let st = { occasion: 'mariage', answers: {}, step: 0, seed: 1, ai: null, tier: null, extra: {} };

  function show(id) {
    ['landing', 'app'].forEach((x) => { $('#' + x).hidden = x !== id; });
    window.scrollTo(0, 0);
  }
  function panel(id) { ['quiz', 'loading', 'result'].forEach((x) => { $('#' + x).hidden = x !== id; }); window.scrollTo(0, 0); }

  function start(occ) {
    st = { occasion: occ, answers: { occasion: occ }, step: 0, seed: (Math.random() * 1e9) | 0, ai: null, tier: null, extra: {} };
    show('app'); renderStep();
  }

  // ---------- Questionnaire ----------
  function renderStep() {
    panel('quiz');
    const steps = QUESTIONS[st.occasion];
    const s = steps[st.step];
    $('#bar').style.width = ((st.step) / steps.length * 100) + '%';
    let h = `<p class="eyebrow">Question ${st.step + 1} sur ${steps.length}</p><h2>${esc(s.titre)}</h2>`;
    if (s.aide) h += `<p class="aide">${esc(s.aide)}</p>`;
    for (const f of s.champs) {
      const v = st.answers[f.id];
      h += `<div class="field" data-id="${f.id}">`;
      if (f.label) h += (f.type === 'choice' || f.type === 'multi') ? `<p class="label">${esc(f.label)}</p>` : `<label for="f-${f.id}">${esc(f.label)}</label>`;
      if (f.type === 'text' || f.type === 'number') {
        h += `<input id="f-${f.id}" type="${f.type === 'number' ? 'number' : 'text'}" ${f.type === 'number' ? 'min="0" max="120" inputmode="numeric"' : 'maxlength="160"'} placeholder="${esc(f.placeholder || '')}" value="${esc(v || '')}">`;
      } else if (f.type === 'textarea') {
        h += `<textarea id="f-${f.id}" rows="5" maxlength="700" placeholder="${esc(f.placeholder || '')}">${esc(v || '')}</textarea>`;
      } else {
        const sel = f.type === 'multi' ? (v || []) : [v];
        h += `<div class="chips ${f.type}" role="group" aria-label="${esc(f.label || s.titre)}">` + f.options.map(([k, l]) => `<button type="button" class="chip${sel.includes(k) ? ' on' : ''}" aria-pressed="${sel.includes(k)}" data-k="${k}">${esc(l)}</button>`).join('') + `</div>`;
      }
      h += `</div>`;
    }
    h += `<p class="err" id="err" role="alert" hidden></p><div class="nav">`;
    h += st.step > 0 ? `<button class="btn btn-ghost" id="prev">← Retour</button>` : `<button class="btn btn-ghost" id="home">← Accueil</button>`;
    h += `<button class="btn" id="next">${st.step === steps.length - 1 ? 'Écrire mon discours ✨' : 'Suivant →'}</button></div>`;
    $('#quiz').innerHTML = h;

    $('#quiz').querySelectorAll('.chips').forEach((box) => {
      const id = box.parentElement.dataset.id; const f = s.champs.find((x) => x.id === id);
      box.addEventListener('click', (ev) => {
        const b = ev.target.closest('.chip'); if (!b) return;
        if (f.type === 'choice') { box.querySelectorAll('.chip').forEach((x) => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); }); b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); }
        else {
          const on = box.querySelectorAll('.chip.on').length;
          if (!b.classList.contains('on') && on >= (f.max || 99)) { const e = $('#err'); e.textContent = `Maximum ${f.max} choix.`; e.hidden = false; return; }
          b.setAttribute('aria-pressed', String(b.classList.toggle('on')));
        }
      });
    });
    const first = $('#quiz input, #quiz textarea'); if (first) first.focus();
    $('#quiz').onkeydown = (ev) => { if (ev.key === 'Enter' && ev.target.tagName === 'INPUT') { ev.preventDefault(); next(); } };
    $('#next').onclick = next;
    if ($('#prev')) $('#prev').onclick = () => { collect(); st.step--; renderStep(); };
    if ($('#home')) $('#home').onclick = () => show('landing');
  }

  function collect() {
    const s = QUESTIONS[st.occasion][st.step];
    for (const f of s.champs) {
      const el = $(`.field[data-id="${f.id}"]`);
      if (f.type === 'text' || f.type === 'number' || f.type === 'textarea') st.answers[f.id] = el.querySelector('input,textarea').value.trim();
      else if (f.type === 'choice') { const on = el.querySelector('.chip.on'); st.answers[f.id] = on ? on.dataset.k : ''; }
      else st.answers[f.id] = [...el.querySelectorAll('.chip.on')].map((x) => x.dataset.k);
    }
  }
  function next() {
    collect();
    const s = QUESTIONS[st.occasion][st.step];
    const miss = s.champs.find((f) => f.required && (Array.isArray(st.answers[f.id]) ? !st.answers[f.id].length : !st.answers[f.id]));
    if (miss) { const e = $('#err'); e.textContent = 'Il manque une réponse : ' + (miss.label || 'choisis au moins une option') + '.'; e.hidden = false; return; }
    if (st.step < QUESTIONS[st.occasion].length - 1) { st.step++; renderStep(); } else generate();
  }

  // ---------- Génération ----------
  async function callAI() {
    if (!C.aiEndpoint || location.protocol === 'file:') return null;
    try {
      const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 45000);
      const r = await fetch(C.aiEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ answers: st.answers }), signal: ctrl.signal });
      clearTimeout(t);
      if (!r.ok) return null;
      const j = await r.json();
      return Array.isArray(j.sections) && j.sections.length >= 3 ? j.sections : null;
    } catch (e) { return null; }
  }

  function generate() {
    panel('loading'); $('#bar').style.width = '100%';
    const msgs = ['On écrit ton accroche…', 'On cherche les bons mots…', 'On place les pauses et les regards…', 'On prépare le toast…'];
    let i = 0; $('#load-msg').textContent = msgs[0];
    clearInterval(window.__dmTick); const tick = window.__dmTick = setInterval(() => { i = (i + 1) % msgs.length; $('#load-msg').textContent = msgs[i]; }, 1600);
    const qs = [
      { id: 'quand', label: 'Le grand jour, c’est quand ?', options: [['semaine', 'Dans moins d’une semaine'], ['mois', 'Dans le mois'], ['plus', 'Dans plus d’un mois']] },
      { id: 'stress', label: 'Ton stress à l’idée de parler en public ?', options: [['zen', '😎 Zen'], ['moyen', '😬 Un peu'], ['panique', '😱 Panique totale']] },
    ];
    $('#load-q').innerHTML = qs.map((q) => `<div class="field" data-id="${q.id}"><p class="label">${esc(q.label)}</p><div class="chips choice" role="group" aria-label="${esc(q.label)}">${q.options.map(([k, l]) => `<button type="button" class="chip" data-k="${k}">${esc(l)}</button>`).join('')}</div></div>`).join('');
    $('#load-q').onclick = (ev) => {
      const b = ev.target.closest('.chip'); if (!b) return;
      const box = b.parentElement; box.querySelectorAll('.chip').forEach((x) => x.classList.remove('on')); b.classList.add('on');
      st.extra[box.parentElement.dataset.id] = b.dataset.k;
    };
    const minWait = new Promise((r) => setTimeout(r, 6500));
    Promise.all([callAI(), minWait]).then(async ([ai]) => {
      clearInterval(tick); st.ai = ai;
      // Paiement fait dans un autre navigateur : le crédit débloque ce discours.
      try { const cr = localStorage.getItem('dm_credit'); if (cr && !st.tier) { const i = cr.indexOf(':'), t = cr.slice(0, i), k = cr.slice(i + 1); localStorage.removeItem('dm_credit'); if (await keyOk(t, k)) { st.tier = t; st.k = k; } } } catch (e) {}
      save(st); renderResult();
    });
  }

  function current() {
    const base = E.generate(st.answers, st.seed);
    if (st.ai) {
      const texte = st.ai.map((s) => s.texte).join('\n\n');
      const mots = E.wordCount(texte);
      return Object.assign({}, base, { sections: st.ai, texte, mots, duree: `environ ${Math.max(1, Math.round(mots / 140 * 2) / 2).toString().replace('.', ',')} min` });
    }
    return base;
  }

  // ---------- Rendu du discours ----------
  const fmt = (t) => esc(t).replace(/\[([^\]]+)\]/g, '<span class="stage">$1</span>');
  const scramble = (t) => t.replace(/\[[^\]]*\]/g, '').split(' ').sort(() => Math.random() - 0.5).map((w) => w.replace(/[A-Za-zÀ-ÿ]/g, 'x')).join(' ');
  function speechHTML(r, locked) {
    const visible = locked ? 2 : r.sections.length;
    let h = '';
    r.sections.forEach((s, i) => {
      if (i < visible) h += `<div class="sec"><p class="sec-t">${esc(s.titre)}</p><p>${fmt(s.texte)}</p></div>`;
      else h += `<div class="sec blur" aria-hidden="true"><p class="sec-t">${esc(s.titre)}</p><p>${esc(scramble(s.texte))}</p></div>`;
    });
    return h;
  }

  function priceCards(context) {
    const p = C.prix;
    const urgent = st.extra && (st.extra.stress === 'panique' || st.extra.quand === 'semaine');
    const cards = [
      { tier: 'essentiel', nom: 'Essentiel', prix: p.essentiel, items: ['Ton discours complet', 'Copier, télécharger, imprimer', 'Autres versions illimitées'] },
      { tier: 'complet', nom: 'Complet', prix: p.complet, badge: 'Le plus choisi', items: ['Tout l’Essentiel', 'Version express (1 à 2 min)', 'Fiche prompteur à imprimer', '7 conseils de scène'] },
      { tier: 'coaching', nom: 'Coaching', prix: p.coaching, badge: urgent ? 'Conseillé pour toi' : '', items: ['Tout le Complet', 'Relecture humaine de ton discours', '20 min de répétition en visio'] },
    ];
    return cards.map((c) => `<div class="price${c.tier === 'complet' ? ' featured' : ''}">${c.badge ? `<span class="badge">${esc(c.badge)}</span>` : ''}<h3>${c.nom}</h3><p class="amount">${c.prix}</p><ul>${c.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><button class="btn${c.tier === 'complet' ? '' : ' btn-ghost'}" data-${context === 'landing' ? 'start' : 'buy'}="${context === 'landing' ? 'mariage' : c.tier}">${context === 'landing' ? 'Commencer' : 'Débloquer'}</button></div>`).join('');
  }

  function renderResult() {
    panel('result');
    const r = current();
    const locked = !st.tier;
    let h = `<p class="eyebrow">${st.ai ? 'Écrit pour toi par notre IA' : 'Écrit pour toi'} · ${r.mots} mots · ${esc(r.duree)} à l’oral</p><h2>${esc(r.titre)}</h2>`;
    if (locked) {
      h += `<div class="speech">${speechHTML(r, true)}<div class="veil"><p><b>La suite de ton discours est prête.</b><br>Portrait, histoire, message et toast : débloque-la pour la lire en entier.</p></div></div>`;
      h += `<h2 class="center">Débloque ton discours</h2><div class="grid3 prices">${priceCards('result')}</div>`;
      h += `<label class="consent" id="consent-box"><input type="checkbox" id="cgv-ok"> <span>J’accepte les <a href="cgv.html" target="_blank" rel="noopener">CGV</a> et je demande l’accès immédiat à mon discours. Je reconnais perdre mon droit de rétractation pour ce contenu numérique (art. L221-28 du Code de la consommation ; la visio du Coaching reste remboursable avant d’avoir lieu).</span></label>`;
      h += `<p class="micro center">Paiement sécurisé par Stripe · Pas d’abonnement · Accès immédiat sur cet appareil</p>`;
      h += `<p class="center"><button class="link" id="regen">Je préfère une autre version de l’aperçu</button> · <button class="link" id="edit">Modifier mes réponses</button></p>`;
    } else {
      const full = st.tier === 'complet' || st.tier === 'coaching';
      h += `<div class="tabs"><button class="tab on" data-tab="discours">Discours</button><button class="tab" data-tab="court">Version express</button><button class="tab" data-tab="prompteur">Fiche prompteur</button><button class="tab" data-tab="conseils">Conseils de scène</button></div>`;
      h += `<div id="tab-body"></div>`;
      h += `<div class="actions"><button class="btn" id="copy">Copier</button><button class="btn btn-ghost" id="dl">Télécharger (.txt)</button><button class="btn btn-ghost" id="print">Imprimer / PDF</button><button class="btn btn-ghost" id="regen">Autre version</button><button class="btn btn-ghost" id="edit">Modifier mes réponses</button></div>`;
      if (st.tier === 'coaching') {
        const body = encodeURIComponent(`Bonjour,\n\nJ'ai pris la formule Coaching Discours Minute.\nDate de l'événement : \nMes disponibilités pour la visio : \n\nMon discours :\n\n${r.texte}`);
        h += `<div class="coach"><b>Ta formule Coaching</b><p>Envoie-nous ton discours et tes disponibilités : une personne habituée à parler en public le relit et te propose un créneau de 20 minutes en visio sous 48 h.</p><a class="btn" href="mailto:${esc(C.emailContact)}?subject=${encodeURIComponent('Coaching Discours Minute')}&body=${body}">Envoyer mon discours au coach</a></div>`;
      }
      h += `<div class="coach"><b>Un autre témoin, un proche ou un collègue doit aussi faire un discours ?</b><p>Envoie-lui le lien : il découvre son aperçu gratuitement.</p><button class="btn btn-ghost" id="share">Partager Discours Minute</button></div>`;
      $('#result').innerHTML = h;
      const body = $('#tab-body');
      const tabs = {
        discours: () => `<div class="speech">${speechHTML(r, false)}</div>`,
        court: () => full ? `<div class="speech">${speechHTML(E.versionCourte(st.answers, st.seed), false)}</div>` : upsell(),
        prompteur: () => full ? `<div class="prompteur">${E.fichePrompteur(r).map((x) => `<div><span>${esc(x.titre)}</span><b>${esc(x.cle)}</b></div>`).join('')}</div>` : upsell(),
        conseils: () => full ? `<ol class="conseils">${E.CONSEILS.map((c) => `<li>${esc(c)}</li>`).join('')}</ol>` : upsell(),
      };
      const showTab = (k) => { body.innerHTML = tabs[k](); $('#result').querySelectorAll('.tab').forEach((t) => t.classList.toggle('on', t.dataset.tab === k)); };
      $('#result').querySelector('.tabs').onclick = (ev) => { const t = ev.target.closest('.tab'); if (t) showTab(t.dataset.tab); };
      showTab('discours');
      const plain = `${r.titre}\n(${r.duree} à l’oral)\n\n` + r.sections.map((s) => s.texte).join('\n\n');
      $('#copy').onclick = () => navigator.clipboard.writeText(plain).then(() => { $('#copy').textContent = 'Copié ✓'; });
      $('#dl').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([plain], { type: 'text/plain;charset=utf-8' })); a.download = 'mon-discours.txt'; a.click(); };
      $('#print').onclick = () => window.print();
      $('#share').onclick = async () => { const url = location.origin + location.pathname + '?src=partage'; const txt = 'Tu dois faire un discours ? Réponds à quelques questions et tu as un aperçu gratuit en 3 minutes :'; try { if (navigator.share) { await navigator.share({ title: 'Discours Minute', text: txt, url }); return; } await navigator.clipboard.writeText(txt + ' ' + url); $('#share').textContent = 'Lien copié ✓'; } catch (e) {} };
      bindCommon();
      return;
    }
    $('#result').innerHTML = h;
    bindCommon();
  }
  function upsell() {
    return `<div class="coach"><b>Inclus dans la formule Complet</b><p>Version express, fiche prompteur et conseils de scène pour ne pas trembler.</p><label class="consent" id="consent-box"><input type="checkbox" id="cgv-ok"> <span>J’accepte les <a href="cgv.html" target="_blank" rel="noopener">CGV</a>, je demande l’accès immédiat et je reconnais perdre mon droit de rétractation pour ce contenu numérique.</span></label><button class="btn" data-buy="complet">Passer au Complet</button></div>`;
  }
  function bindCommon() {
    const regen = $('#regen'); if (regen) regen.onclick = () => { st.seed = (Math.random() * 1e9) | 0; st.ai = null; save(st); renderResult(); };
    const edit = $('#edit'); if (edit) edit.onclick = () => { st.step = 0; renderStep(); };
  }

  // ---------- Paiement ----------
  // Provenance du visiteur (?src=tiktok, ?utm_source=instagram…) : transmise à Stripe pour savoir quel réseau vend.
  const SRC_KEY = 'dm_src';
  (function () { try { const q = new URLSearchParams(location.search); const s = (q.get('src') || q.get('utm_source') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 30); if (s) localStorage.setItem(SRC_KEY, s); } catch (e) {} })();
  const source = () => { try { return localStorage.getItem(SRC_KEY) || 'direct'; } catch (e) { return 'direct'; } };
  // Le mode test (déblocage sans payer) ne marche qu’en local, jamais sur le vrai site.
  const testAllowed = () => { return location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ; };
  function buy(tier) {
    const ok = $('#cgv-ok');
    if (ok && !ok.checked) { const box = $('#consent-box'); box.classList.add('need'); box.scrollIntoView({ behavior: 'smooth', block: 'center' }); ok.focus(); return; }
    st.pending = tier; save(st);
    const link = C.liens[tier];
    if (link) { const ref = `${source()}_${st.answers && st.answers.occasion || 'x'}_${tier}`.slice(0, 190); location.href = link + (link.includes('?') ? '&' : '?') + 'client_reference_id=' + encodeURIComponent(ref); return; }
    if (!testAllowed()) { const n = document.createElement('p'); n.className = 'legal'; n.textContent = 'Le paiement n’est pas encore activé. Reviens très vite !'; const r = $('#app'); if (r) r.prepend(n); window.scrollTo(0, 0); return; }
    // Mode test (aucun lien Stripe dans config.js) : déblocage simulé, sans boîte de dialogue
    unlock(tier);
    const n = document.createElement('p'); n.className = 'legal';
    n.textContent = 'Mode test : paiement simulé (aucun lien de paiement configuré dans config.js).';
    const r = $('#app'); if (r) r.prepend(n);
  }
  function unlock(tier, k) {
    const rank = { essentiel: 1, complet: 2, coaching: 3 };
    if (!st.tier || rank[tier] > rank[st.tier]) { st.tier = tier; st.k = k || ''; }
    delete st.pending; save(st); show('app'); renderResult();
  }

  // ---------- Démarrage ----------
  document.addEventListener('click', (ev) => {
    const s = ev.target.closest('[data-start]'); if (s) { start(s.dataset.start); return; }
    const b = ev.target.closest('[data-buy]'); if (b) buy(b.dataset.buy);
  });
  $('#price-cards-landing').innerHTML = priceCards('landing');
  $('#mailto').href = 'mailto:' + C.emailContact;
  const ask = $('#occ-ask');
  if (ask) ask.href = 'mailto:' + C.emailContact + '?subject=' + encodeURIComponent('Une occasion à ajouter') + '&body=' + encodeURIComponent('Bonjour,\n\nJ’aurais besoin d’un discours pour : \nC’est pour quand (facultatif) : \n');

  // Retour de Stripe : ?paye=formule&k=clé. La clé n’est connue que de Stripe ; le code ne contient que son empreinte SHA-256.
  async function keyOk(tier, k) {
    const want = C.cles && C.cles[tier];
    if (!want || !k || !(window.crypto && crypto.subtle)) return false;
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(tier + ':' + k));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('') === want;
  }
  const params = new URLSearchParams(location.search);
  const paid = params.get('paye'), key = params.get('k') || '';
  const occ = params.get('occasion');
  // Un discours débloqué n'est rouvert que si sa clé de paiement est valide : modifier le stockage du navigateur ne suffit pas.
  async function proven(x) {
    if (!x || !x.tier || testAllowed()) return x;
    if (await keyOk(x.tier, x.k || '')) return x;
    x.tier = null; delete x.k; save(x); return x;
  }
  (async function boot() {
    const saved = await proven(load());
    if (paid || occ) history.replaceState(null, '', location.pathname);
    if (paid && saved && ['essentiel', 'complet', 'coaching'].includes(paid)) {
      keyOk(paid, key).then((ok) => {
        st = saved;
        if (ok) { unlock(paid, key); return; }
        show('app'); renderResult();
        const n = document.createElement('p'); n.className = 'legal';
        n.textContent = 'Nous n’avons pas pu confirmer ton paiement. Si tu as payé, écris-nous à ' + C.emailContact + ' avec ton reçu Stripe : on te débloque tout de suite.';
        $('#app').prepend(n);
      });
    } else if (paid && ['essentiel', 'complet', 'coaching'].includes(paid)) {
      // Payé, mais le discours a été écrit dans un autre navigateur (ex. appli Instagram) : on garde un crédit.
      keyOk(paid, key).then((ok) => {
        const bar = document.createElement('div'); bar.className = 'resume';
        if (ok) { try { localStorage.setItem('dm_credit', paid + ':' + key); } catch (e) {} bar.textContent = 'Paiement reçu, merci ! Ton discours a été écrit dans un autre navigateur. Refais le questionnaire ici : il sera débloqué automatiquement.'; }
        else bar.textContent = 'Nous n’avons pas pu confirmer ton paiement. Si tu as payé, écris-nous à ' + C.emailContact + ' avec ton reçu Stripe.';
        document.body.prepend(bar);
      });
    } else if (occ && QUESTIONS[occ]) {
      start(occ);
    } else if (saved && saved.tier) {
      // Retour d'un client qui a déjà payé : on lui propose de reprendre son discours.
      const bar = document.createElement('div'); bar.className = 'resume';
      bar.innerHTML = `Ton discours est sauvegardé sur cet appareil. <button class="link" id="resume">Le retrouver →</button>`;
      document.body.prepend(bar);
      $('#resume').onclick = () => { st = saved; bar.remove(); show('app'); renderResult(); };
    }
  })();
})();
