/* Discours Minute — moteur de rédaction (sans IA, 100 % navigateur).
 * Structure : accroche > qui je suis > portrait > histoire > bascule > message > toast.
 * Utilisable dans le navigateur (window.DMEngine) et dans Node (module.exports).
 */
(function (root) {
  'use strict';

  // ---------- Outils ----------
  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const g = (genre, m, f) => (genre === 'f' ? f : m);
  const clean = (s) => String(s == null ? '' : s).replace(/'/g, '’').replace(/\s+/g, ' ').trim();
  const cap = (s) => { s = clean(s); return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; };
  const low1 = (s) => { s = clean(s); return s ? s.charAt(0).toLowerCase() + s.slice(1) : s; };
  const sentence = (s) => { s = cap(s); if (!s) return s; return /[.!?…]$/.test(s) ? s : s + '.'; };
  const stripEnd = (s) => clean(s).replace(/[.!?…]+$/, '');
  // élision : "de Anna" -> "d’Anna", "que Emma" -> "qu’Emma"
  const voy = (w) => /^[aeiouyhàâäéèêëîïôöùûüœ]/i.test(clean(w));
  const de = (w) => (voy(w) ? 'd’' : 'de ') + w;
  const que = (w) => (voy(w) ? 'qu’' : 'que ') + w;
  // Textes libres : on adapte la phrase à la façon dont la personne a écrit.
  const PREP = /^(en|au|aux|à|a|quand|lors|il y a|dans|pendant|sur|chez|depuis|grâce|avec|par|pour|le jour|un jour|ce jour|l[’']été|cet été|un soir|un matin|une soirée|à l[’'])(?=[\s’']|$)/i;
  const SUJET = /^(on|nous|il|elle|ils|elles|je|j[’']|c[’']|ça|tout)(?=[\s’']|$)/i;
  const debutLibre = (x, cadre, secours) => {
    const s = stripEnd(x); if (!s) return '';
    if (PREP.test(s)) return sentence(`${cadre} ${low1(s)}`);
    if (SUJET.test(s)) return sentence(s);
    return secours ? sentence(`${secours} ${low1(s)}`) : sentence(s);
  };
  const souhaitLibre = (x) => {
    const s = low1(stripEnd(x)); if (!s) return '';
    if (/^(de |d[’']|que |qu[’']|un |une |des |la |le |les |l[’']|plein|beaucoup|tout|toute|bonne|bon |du |encore|enfin|mille|autant)/i.test(s)) return s;
    if (/^\S+(er|ir|re|oir)(?=\s|$)/i.test(s)) return (voy(s) ? 'd’' : 'de ') + s;
    return s;
  };
  const defautLibre = (x, p) => {
    const s = low1(stripEnd(x)); if (!s) return '';
    if (SUJET.test(s)) return s;
    if (/^(ne |n’)/i.test(s)) return `${p.il} ${s}`;
    if (/^(toujours|jamais|très|trop|un peu|super|hyper|incapable|accro|fan|nul|nulle|légèrement|souvent|parfois|tellement|beaucoup trop)(?=[\s’]|$)/i.test(s)) return `${p.il} est ${s}`;
    return s;
  };
  // « ses petits-enfants » devient « tes petits-enfants » quand on parle directement à la personne.
  const aToi = (x) => { const m = { ses: 'tes', son: 'ton', sa: 'ta', Ses: 'Tes', Son: 'Ton', Sa: 'Ta' }; return String(x).replace(/(^|[\s(’'])(ses|son|sa|Ses|Son|Sa)(?=\s)/g, (all, pre, w) => pre + m[w]); };
  const listFr = (arr) => arr.length <= 1 ? (arr[0] || '') : arr.slice(0, -1).join(', ') + ' et ' + arr[arr.length - 1];
  const P = (genre) => ({
    il: g(genre, 'il', 'elle'), Il: g(genre, 'Il', 'Elle'), le: g(genre, 'le', 'la'),
    e: g(genre, '', 'e'), un: g(genre, 'un', 'une'), ce: g(genre, 'celui', 'celle'),
    mec: g(genre, 'un mec', 'une fille'), lui: g(genre, 'lui', 'elle'), homme: g(genre, 'homme', 'femme'),
    ami: g(genre, 'ami', 'amie'), mari: g(genre, 'mari', 'femme'), eux: 'eux',
  });

  // ---------- Banques communes ----------
  const QUALITES = {
    genereux:   { m: 'généreux', f: 'généreuse', preuve: (p, n) => `${n} est ${p.ce} qui donne sans compter, et surtout sans jamais le rappeler. Si vous avez un jour eu besoin d’aide, vous savez de quoi je parle.` },
    drole:      { m: 'drôle', f: 'drôle', preuve: (p, n) => `Avec ${n}, même un lundi matin sous la pluie devient un bon souvenir. ${p.Il} a ce talent rare de faire rire tout le monde, y compris ceux qui avaient décidé de faire la tête.` },
    loyal:      { m: 'loyal', f: 'loyale', preuve: (p, n) => `${n}, c’est ${p.ce} qu’on appelle à trois heures du matin. ${p.Il} ne pose pas de questions : ${p.il} prend ses clés et ${p.il} arrive.` },
    courageux:  { m: 'courageux', f: 'courageuse', preuve: (p, n) => `J’ai vu ${n} traverser des moments difficiles. Jamais ${p.il} n’a baissé les bras, et jamais ${p.il} n’a cessé de s’occuper des autres pendant ce temps-là.` },
    attentionne:{ m: 'attentionné', f: 'attentionnée', preuve: (p, n) => `${n} se souvient de tout : de votre anniversaire, de votre plat préféré, du nom de votre chat. ${p.Il} fait attention aux petits détails, et ce sont eux qui font les grandes amitiés.` },
    determine:  { m: 'déterminé', f: 'déterminée', preuve: (p, n) => `Quand ${n} a une idée en tête, il est inutile de discuter. ${p.Il} y va, ${p.il} s’accroche, et ${p.il} finit toujours par y arriver.` },
    solaire:    { m: 'solaire', f: 'solaire', preuve: (p, n) => `Quand ${n} entre dans une pièce, l’ambiance change. ${p.Il} a cette lumière qui rend les gens autour ${p.lui === 'elle' ? 'd’elle' : 'de lui'} un peu plus heureux.` },
    fiable:     { m: 'fiable', f: 'fiable', preuve: (p, n) => `Avec ${n}, une promesse est une promesse. Ce qu’${p.il} dit, ${p.il} le fait. Et dans la vie, ça n’a pas de prix.` },
    passionne:  { m: 'passionné', f: 'passionnée', preuve: (p, n) => `${n} ne fait rien à moitié. Quand ${p.il} aime quelque chose, ${p.il} l’aime à fond, et ${p.il} a le don de vous embarquer avec ${p.lui}.` },
    ecoute:     { m: 'à l’écoute', f: 'à l’écoute', preuve: (p, n) => `${n} sait écouter, vraiment écouter. On repart toujours d’une discussion avec ${p.lui} plus léger qu’en arrivant.` },
  };
  const APPORTS = {
    calme: 'du calme', rires: 'encore plus de rires', equilibre: 'de l’équilibre', confiance: 'de la confiance en soi',
    aventure: 'le goût de l’aventure', douceur: 'de la douceur', ambition: 'de nouvelles ambitions', serenite: 'de la sérénité',
  };
  const qualAdj = (keys, genre) => keys.filter((k) => QUALITES[k]).map((k) => (genre === 'f' ? QUALITES[k].f : QUALITES[k].m));

  // ---------- Mariage (témoin) ----------
  function lienLabel(lien, sg) {
    return ({
      enfance: g(sg, 'son meilleur ami d’enfance', 'sa meilleure amie d’enfance'),
      frere:   g(sg, 'son frère', 'sa sœur'),
      fac:     g(sg, 'son ami de fac', 'son amie de fac'),
      travail: g(sg, 'son collègue devenu ami', 'sa collègue devenue amie'),
      cousin:  g(sg, 'son cousin', 'sa cousine'),
      autre:   g(sg, 'son ami', 'son amie'),
    })[lien] || g(sg, 'son ami', 'son amie');
  }
  function depuis(lien, annees) {
    if (lien === 'frere') return 'depuis toujours';
    const n = parseInt(annees, 10);
    if (!n || n < 1) return 'depuis longtemps';
    if (n === 1) return 'depuis un an';
    return `depuis ${n} ans`;
  }

  function mariage(a, rng) {
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];
    const S = cap(a.orateur), sg = a.orateurGenre;
    const A = cap(a.ami), ag = a.amiGenre, pa = P(ag);
    const B = cap(a.partenaire), bg = a.partenaireGenre, pb = P(bg);
    const ton = a.ton || 'equilibre';
    const duree = a.duree || 'moyen';
    const quals = (a.qualites && a.qualites.length ? a.qualites : ['loyal', 'drole', 'genereux']).slice(0, 3);
    const nbQual = duree === 'court' ? 1 : duree === 'moyen' ? 2 : 3;
    const lien = lienLabel(a.lien, sg);
    const since = depuis(a.lien, a.annees);
    const ravi = g(sg, 'ravi', 'ravie');
    const fier = g(sg, 'fier', 'fière');
    const out = [];

    // 1. Accroche
    const hooks = {
      drole: [
        `Bonsoir à tous ! Avant de commencer, je tiens à rassurer ${A} : j’ai fait relire ce discours par un avocat. [sourire] Il m’a conseillé d’en supprimer les trois quarts. Ce que vous allez entendre, c’est donc la version autorisée.`,
        `Bonsoir tout le monde ! ${A} m’a demandé de faire un discours « court, sobre, sans dossier ». [pause] On va dire que je vais faire de mon mieux sur au moins un des trois.`,
        `Bonsoir à tous ! On m’a donné une seule consigne pour ce discours : « ne fais pas pleurer les mariés avant le dessert ». Alors on va tout de suite commencer par l’humour, et on gardera l’émotion pour la fin.`,
      ],
      equilibre: [
        `Bonsoir à tous ! [pause] Il y a des jours qu’on attend toute une vie. Et il y a des jours qu’on attend toute une vie pour quelqu’un d’autre. Aujourd’hui, pour moi, c’est les deux.`,
        `Bonsoir à toutes et à tous ! Quand ${A} m’a demandé d’être ${g(sg, 'son témoin', 'son témoin')}, j’ai dit oui en une seconde. Et puis j’ai réalisé qu’il allait falloir écrire un discours. [sourire] Alors me voilà, un peu ému${g(sg, '', 'e')}, mais très ${fier}.`,
        `Bonsoir à tous ! Je vais commencer par une confidence : j’ai écrit ce discours une dizaine de fois. Parce qu’il est difficile de résumer ${A} en quelques minutes. Mais je vais essayer.`,
      ],
      emouvant: [
        `Bonsoir à tous. [pause] Je regarde ${A} ce soir, et je revois ${pa.un} enfant, ${pa.un} ado, ${pa.un} jeune adulte qui cherchait sa place. Et aujourd’hui, je vois ${pa.un} ${pa.homme} heureu${g(ag, 'x', 'se')}. Cette image-là, je ne suis pas près de l’oublier.`,
        `Bonsoir à tous. [pause] Il y a des personnes qui traversent notre vie, et d’autres qui la changent. ${A} fait partie de la deuxième catégorie. Et ce soir, j’ai l’honneur de vous dire pourquoi.`,
      ],
    };
    out.push({ titre: 'Accroche', texte: pick(hooks[ton] || hooks.equilibre) });

    // 2. Qui je suis
    const intros = [
      `Pour ceux qui ne me connaissent pas, je m’appelle ${S}. Je suis ${lien}, et je connais ${A} ${since}. ${a.rencontreAmi ? debutLibre(a.rencontreAmi, `On s’est ${sg === 'f' && ag === 'f' ? 'rencontrées' : 'rencontrés'}`, 'Notre histoire a commencé comme ça :') + ' ' : ''}Autant vous dire que j’ai vu passer beaucoup de choses.`,
      `Je m’appelle ${S}, je suis ${lien}, et je fais partie de la vie ${de(A)} ${since}. ${a.rencontreAmi ? debutLibre(a.rencontreAmi, 'Tout a commencé', 'Notre histoire a commencé comme ça :') + ' ' : ''}Je suis donc ${g(sg, 'très bien placé', 'très bien placée')} pour vous parler ${de(A)}.`,
    ];
    out.push({ titre: 'Qui je suis', texte: pick(intros) });

    // 3. Portrait
    const qk = quals.slice(0, nbQual);
    const adjs = qualAdj(qk, ag);
    let portrait = `Si je devais décrire ${A} en quelques mots, je dirais ${listFr(adjs)}. ` +
      qk.map((k) => QUALITES[k].preuve(pa, A)).join(' ');
    if (a.defaut && duree !== 'court') {
      portrait += ` Bien sûr, ${A} a aussi ses petits défauts. Un en particulier : ${defautLibre(a.defaut, pa)}. [pause] ${B}, tu étais prévenu${g(bg, '', 'e')}. Mais on l’aime aussi pour ça.`;
    }
    out.push({ titre: g(ag, 'Portrait du marié', 'Portrait de la mariée'), texte: portrait });

    // 4. L’histoire
    if (a.anecdote && duree !== 'court') {
      const intrAnec = {
        drole: [`Je vais vous raconter une seule histoire. Une seule, promis : pour les autres, ${A} m’a fait signer un accord de confidentialité. [pause]`,
                `Il y a une histoire que je ne peux pas ne pas raconter ce soir. ${A}, détends-toi, ça va bien se passer. [sourire]`],
        equilibre: [`Il y a un souvenir qui résume bien ${A}.`, `Laissez-moi vous raconter une histoire qui dit tout ${de(A)}.`],
        emouvant: [`Il y a un souvenir que je garde précieusement.`, `Je voudrais partager avec vous un moment qui m’a marqué${g(sg, '', 'e')}.`],
      };
      const chute = {
        drole: `[pause] Voilà. Je pense que ça en dit long. Et je vous laisse imaginer celles que je n’ai pas le droit de raconter.`,
        equilibre: `[pause] Cette histoire, c’est ${A} ${g(ag, 'tout entier', 'tout entière')} : on en rit encore aujourd’hui, et je la raconterai encore dans trente ans.`,
        emouvant: `[pause] Ce jour-là, j’ai compris quel genre de personne était ${A}. Et je ne me suis jamais trompé${g(sg, '', 'e')}.`,
      };
      out.push({ titre: 'L’histoire', texte: `${pick(intrAnec[ton] || intrAnec.equilibre)} ${sentence(a.anecdote)} ${chute[ton] || chute.equilibre}` });
    }

    // 5. La bascule vers le couple
    const rencontre = a.rencontreCouple ? ` ${debutLibre(a.rencontreCouple, `Vous vous êtes ${ag === 'f' && bg === 'f' ? 'rencontrées' : 'rencontrés'}`)}` : '';
    const apports = (a.apports || []).filter((k) => APPORTS[k]).map((k) => APPORTS[k]);
    const apportTxt = apports.length ? ` Depuis que tu es là, ${B}, j’ai vu ${A} changer. Tu ${g(ag, 'lui', 'lui')} as apporté ${listFr(apports.slice(0, 3))}.` : '';
    const bascules = [
      `Et puis un jour, il y a eu ${B}.${rencontre} [regarder ${B}]${apportTxt} Je me souviens de la première fois où ${A} m’a parlé de toi. ${pa.Il} avait ce sourire un peu idiot, celui qu’on a quand on sait que c’est la bonne personne. Ce sourire, ${pa.il} ne l’a plus jamais perdu.`,
      `Et puis ${B} est arrivé${g(bg, '', 'e')} dans sa vie.${rencontre} [regarder ${B}]${apportTxt} Quand je vous vois tous les deux, je vois une équipe. Vous vous complétez, vous vous faites rire, et surtout, vous vous faites grandir.`,
    ];
    out.push({ titre: 'Le couple', texte: pick(bascules) });

    // 6. Hommage au/à la partenaire + message
    if (duree !== 'court') {
      const hommage = [
        `${B}, je voulais te dire une chose devant tout le monde : merci. Merci de rendre ${A} aussi heureu${g(ag, 'x', 'se')}. Et bienvenue officiellement dans la famille… et dans la bande. Tu verras, on est bruyants, mais on est fidèles.`,
        `${B}, ce soir je ne perds pas ${pa.un} ${pa.ami}, je gagne ${pb.un} ${pb.ami}. Je sais que tu prendras soin ${de(A)}. Et si jamais tu as besoin de conseils ou d’un mode d’emploi, mon numéro n’a pas changé.`,
      ];
      out.push({ titre: g(bg, 'Pour le marié', 'Pour la mariée'), texte: pick(hommage) });
    }
    if (duree === 'long') {
      const conseils = {
        drole: [`J’ai aussi un conseil pour vous deux, tiré de ma grande expérience. [pause] Ne vous couchez jamais fâchés. Restez debout, discutez, et si vraiment ça ne passe pas… commandez une pizza. Ça marche à tous les coups.`,
                `On m’a demandé de vous donner un conseil pour réussir votre mariage. Le voici : ${A}, dis « oui, tu as raison ». ${B}, fais semblant d’y croire. [sourire] Et tout ira bien.`],
        equilibre: [`Si je peux me permettre un conseil : continuez à vous surprendre. Les petites attentions, les mots doux, les fous rires du dimanche. C’est ça qui fait tenir un couple, bien plus que les grandes déclarations.`],
        emouvant: [`Si je peux me permettre un conseil : prenez le temps. Le temps de vous écouter, de vous regarder, de vous dire « je t’aime » même quand tout va bien. Surtout quand tout va bien.`],
      };
      out.push({ titre: 'Le conseil', texte: pick(conseils[ton] || conseils.equilibre) });
      out.push({ titre: 'Les familles', texte: `Je voudrais aussi avoir un mot pour les familles ${de(A)} et ${de(B)}. Merci pour cette journée magnifique, merci de nous accueillir aussi bien, et merci d’avoir fait de ces deux-là les personnes formidables qu’on fête ce soir.` });
      const voeux = [
        `Je vous souhaite tout ce que la vie a de plus beau : des rires, des voyages, des dimanches qui n’en finissent pas, et la patience de vous pardonner les petites choses. Ne perdez jamais l’habitude de vous dire merci, ni celle de vous faire rire.`,
        `Je vous souhaite de rester exactement comme vous êtes ce soir : complices, un peu fous, et terriblement amoureux. Et quand la vie sera plus compliquée, souvenez-vous de cette soirée et de tous ces gens qui sont venus pour vous.`,
      ];
      out.push({ titre: 'Le vœu', texte: pick(voeux) });
    }

    // 7. Toast
    const toasts = [
      `Alors je vous demande de vous lever et de lever vos verres. [lever son verre] À l’amour, à l’amitié, et à ${A} et ${B} !`,
      `Mesdames et messieurs, levez vos verres avec moi. [lever son verre] À ${A} et ${B}, à leur bonheur, et à toutes les belles années qui les attendent !`,
      `Je vais m’arrêter là, sinon je vais finir par pleurer avant les mariés. [sourire] Levez vos verres : à ${A} et ${B} !`,
    ];
    out.push({ titre: 'Le toast', texte: pick(toasts) });
    return { titre: `Discours de témoin pour ${A} & ${B}`, sections: out, ravi };
  }

  // ---------- Anniversaire ----------
  function anniversaire(a, rng) {
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];
    const S = cap(a.orateur), sg = a.orateurGenre;
    const N = cap(a.fete), ng = a.feteGenre, p = P(ng);
    const age = parseInt(a.age, 10);
    const ageTxt = age ? `${age} ans` : 'cet anniversaire';
    const ton = a.ton || 'equilibre', duree = a.duree || 'moyen';
    const quals = (a.qualites && a.qualites.length ? a.qualites : ['solaire', 'genereux', 'drole']);
    const nbQual = duree === 'court' ? 1 : duree === 'moyen' ? 2 : 3;
    const out = [];
    const hooks = {
      drole: [
        `Bonsoir à tous ! ${age ? `${age} ans.` : 'Encore une année.'} [pause] ${N}, rassure-toi : on m’a dit que l’âge, c’est dans la tête. Malheureusement, il paraît que c’est aussi dans les genoux. [sourire]`,
        age ? `Bonsoir tout le monde ! ${N} m’a demandé de ne pas dire son âge ce soir. [pause] Donc je ne dirai pas ${ageTxt}. Personne n’a entendu.` : `Bonsoir tout le monde ! ${N} m’a demandé de ne pas dire son âge ce soir. [pause] Ça tombe bien : à ce niveau-là, on ne compte plus.`,
      ],
      equilibre: [`Bonsoir à tous ! Merci d’être là ce soir pour fêter ${ageTxt} ${de(N)}. Et je crois que ça veut tout dire : quand on voit autant de monde réuni pour une seule personne, c’est que cette personne compte énormément.`],
      emouvant: [age ? `Bonsoir à tous. [pause] ${age} ans. Autant d’années de souvenirs, de rires et d’amour. Et ce soir, j’ai envie de dire à ${N} tout ce qu’on ne prend jamais le temps de dire.` : `Bonsoir à tous. [pause] Ce soir, on fête ${N}. Et j’ai envie de ${p.lui === 'elle' ? 'lui' : 'lui'} dire tout ce qu’on ne prend jamais le temps de dire.`],
    };
    out.push({ titre: 'Accroche', texte: pick(hooks[ton] || hooks.equilibre) });
    const lf = stripEnd(a.lienFete || '').replace(/^je suis\s+/i, '');
    const lienTxt = !lf ? `Je suis ${g(sg, 'un proche', 'une proche')} ${de(N)}` : /^(sa|son|ses|leur|leurs)\s/i.test(lf) ? `Je suis ${low1(lf)}` : /^(le|la|les|l’|un|une)\s?/i.test(lf) ? `Je suis ${low1(lf)} ${de(N)}` : `Je suis ${voy(lf) ? 'l’' : g(sg, 'le ', 'la ')}${low1(lf)} ${de(N)}`;
    out.push({ titre: 'Qui je suis', texte: `Pour ceux qui ne me connaissent pas, je m’appelle ${S}. ${lienTxt}, et c’est un honneur de prendre la parole ce soir.` });
    const qk = quals.slice(0, nbQual);
    out.push({ titre: 'Portrait', texte: `${N}, c’est ${p.un} ${p.homme} ${listFr(qualAdj(qk, ng))}. ` + qk.map((k) => QUALITES[k].preuve(p, N)).join(' ') });
    if (a.anecdote && duree !== 'court') {
      out.push({ titre: 'Le souvenir', texte: `${pick([`Il y a un souvenir que je ne peux pas m’empêcher de raconter.`, `Laissez-moi vous raconter une histoire qui résume bien ${N}.`])} ${sentence(a.anecdote)} [pause] ${pick([`Voilà qui est ${N}. Et c’est pour ça qu’on l’aime.`, `Rien que d’y repenser, j’en souris encore.`])}` });
    }
    if (duree !== 'court') {
      out.push({ titre: 'Le message', texte: `${N}, merci. Merci pour ta présence, pour ton énergie et pour tous ces moments partagés. ${a.souhait ? sentence(`Pour cette nouvelle année, je te souhaite ${souhaitLibre(a.souhait)}`) : 'Pour cette nouvelle année, je te souhaite la santé, des projets plein la tête et beaucoup de moments comme celui-ci.'}` });
    }
    if (duree === 'long') {
      out.push({ titre: 'Le clin d’œil', texte: `Et je voudrais aussi remercier toutes les personnes présentes ce soir. Regardez autour de vous : tous ces visages, ce sont des années de vie ${de(N)}. ${p.Il} a su créer tout ça, et ce n’est pas donné à tout le monde.` });
    }
    out.push({ titre: 'Le toast', texte: pick([`Alors levez vos verres avec moi. [lever son verre] Joyeux anniversaire, ${N} !`, `Je vous demande de lever vos verres : à ${N}, à ${ageTxt}, et à toutes les années à venir !`]) });
    return { titre: `Discours d’anniversaire pour ${N}`, sections: out };
  }

  // ---------- Départ en retraite / pot de départ ----------
  function retraite(a, rng) {
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];
    const S = cap(a.orateur), sg = a.orateurGenre;
    const N = cap(a.partant), ng = a.partantGenre, p = P(ng);
    const ans = parseInt(a.anneesBoite, 10);
    const ton = a.ton || 'equilibre', duree = a.duree || 'moyen';
    const quals = (a.qualites && a.qualites.length ? a.qualites : ['fiable', 'ecoute', 'drole']);
    const nbQual = duree === 'court' ? 1 : duree === 'moyen' ? 2 : 3;
    const type = a.typeDepart === 'depart' ? 'depart' : 'retraite';
    const out = [];
    const hooks = {
      drole: type === 'retraite'
        ? [`Bonjour à tous ! ${N} part à la retraite. [pause] Et je crois que je n’ai jamais vu quelqu’un d’aussi ${g(ng, 'pressé', 'pressé')} de quitter une réunion. [sourire]`,
           `Bonjour à tous ! On m’a demandé de faire un discours pour le départ ${de(N)}. Une première pour moi : d’habitude, c’est ${N} qui parle et nous qui écoutons.`]
        : [`Bonjour à tous ! ${N} nous quitte. [pause] Officiellement pour « une nouvelle aventure ». Officieusement, on sait tous que c’est à cause de la machine à café.`],
      equilibre: [`Bonjour à tous, et merci d’être là. On est réunis aujourd’hui pour une occasion à la fois joyeuse et un peu triste : le ${type === 'retraite' ? 'départ en retraite' : 'départ'} ${de(N)}.`],
      emouvant: [`Bonjour à tous. [pause] Il y a des collègues qu’on croise, et d’autres qui marquent une équipe pour toujours. ${N} fait partie de ceux-là.`],
    };
    out.push({ titre: 'Accroche', texte: pick(hooks[ton] || hooks.equilibre) });
    out.push({ titre: 'Le parcours', texte: `Je m’appelle ${S}${a.lienPartant ? `, et je suis ${low1(stripEnd(a.lienPartant).replace(/^je suis\s+/i, ''))}` : ''}. ${ans ? `${N} a passé ${ans} ans parmi nous` : `${N} a passé de longues années parmi nous`}${a.poste ? `, comme ${low1(stripEnd(a.poste))}` : ''}. ${ans >= 10 ? `${ans} ans, c’est des centaines de réunions, des milliers de cafés, et à peu près autant de fous rires.` : 'Et pendant tout ce temps, ' + p.il + ' a marqué chacun d’entre nous.'}` });
    const qk = quals.slice(0, nbQual);
    out.push({ titre: 'Portrait', texte: `Travailler avec ${N}, c’est travailler avec ${p.un} ${g(ng, 'collègue', 'collègue')} ${listFr(qualAdj(qk, ng))}. ` + qk.map((k) => QUALITES[k].preuve(p, N)).join(' ') });
    if (a.anecdote && duree !== 'court') {
      out.push({ titre: 'Le souvenir', texte: `${pick([`Tout le monde ici a sa petite histoire avec ${N}. Moi, c’est celle-ci.`, `Il y a une histoire qu’on se raconte encore dans les couloirs.`])} ${sentence(a.anecdote)} [pause] ${pick([`Je crois que ça résume tout.`, `Celle-là, elle restera dans la légende de la boîte.`])}` });
    }
    if (duree !== 'court') {
      out.push({ titre: 'La suite', texte: `${N}, tu vas nous manquer. ${a.projets ? sentence(`On sait déjà ce qui t’attend : ${aToi(low1(stripEnd(a.projets)))}`) + ' ' : ''}On te souhaite d’en profiter à fond. Et surtout, n’oublie pas de passer nous voir… mais pas trop souvent quand même, sinon on va croire que tu t’ennuies.` });
    }
    out.push({ titre: 'Le toast', texte: pick([`Alors levons nos verres. [lever son verre] À ${N}, et à ${type === 'retraite' ? 'une retraite bien méritée' : 'sa nouvelle aventure'} !`, `Je vous demande de lever vos verres : merci pour tout, ${N}, et bonne route !`]) });
    return { titre: `Discours de ${type === 'retraite' ? 'départ en retraite' : 'départ'} pour ${N}`, sections: out };
  }

  // ---------- API publique ----------
  const BUILDERS = { mariage, anniversaire, retraite };
  const WPM = 140; // mots par minute à l’oral, rythme posé

  function wordCount(text) { return clean(text.replace(/\[[^\]]*\]/g, '')).split(' ').filter(Boolean).length; }

  function generate(answers, seed) {
    const rng = mulberry32((seed >>> 0) || 1);
    const build = BUILDERS[answers.occasion] || mariage;
    const res = build(answers, rng);
    const texte = res.sections.map((s) => s.texte).join('\n\n');
    const mots = wordCount(texte);
    const minutes = mots / WPM;
    return {
      titre: res.titre,
      sections: res.sections,
      texte,
      mots,
      duree: minutes < 1 ? 'moins d’une minute' : `environ ${Math.max(1, Math.round(minutes * 2) / 2).toString().replace('.', ',')} min`,
    };
  }

  // Version courte (1 min) = mêmes réponses, durée « court », sans histoire.
  function versionCourte(answers, seed) { return generate(Object.assign({}, answers, { duree: 'court' }), seed); }

  // Fiche prompteur : une ligne-clé par section, en gros.
  function fichePrompteur(result) {
    return result.sections.map((s) => {
      const phrases = clean(s.texte.replace(/\[[^\]]*\]/g, '')).split(/(?<=[.!?…])\s/);
      let cle = phrases[0] || '';
      if (cle.length < 40 && phrases[1]) cle += ' ' + phrases[1];
      return { titre: s.titre, cle: clean(cle) };
    });
  }

  const CONSEILS = [
    'Apprends par cœur ta première et ta dernière phrase. Le milieu, tu peux le lire : personne ne t’en voudra.',
    'Respire avant de parler. Attends que la salle se taise, compte jusqu’à trois, puis commence.',
    'Les indications entre crochets ([pause], [sourire]) ne se lisent pas : ce sont tes indications de scène.',
    'Après une blague, tais-toi. Laisse le rire monter, ne parle pas dessus.',
    'Regarde le couple (ou la personne fêtée) au moment le plus émouvant, et le public pendant les passages drôles.',
    'Tiens ton micro à un poing de ta bouche, et ne le baisse pas quand tu regardes tes notes.',
    'Entraîne-toi trois fois à voix haute, debout, en te chronométrant. La troisième fois, tu seras prêt.',
  ];

  const api = { generate, versionCourte, fichePrompteur, wordCount, CONSEILS, QUALITES, APPORTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DMEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
