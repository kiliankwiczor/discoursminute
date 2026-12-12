/* Discours Minute — réglages à modifier sans toucher au code.
 * 1. Crée 3 « liens de paiement » Stripe (ou Lemon Squeezy) et colle-les ci-dessous.
 * 2. Dans Stripe, règle l'URL de redirection après paiement sur :
 *      https://TON-DOMAINE/?paye=essentiel   (lien Essentiel)
 *      https://TON-DOMAINE/?paye=complet     (lien Complet)
 *      https://TON-DOMAINE/?paye=coaching    (lien Coaching)
 *    et ajoute à la fin la clé secrète : &k=CLÉ (voir SECRETS-STRIPE.txt, jamais mis en ligne).
 * Tant qu'un lien est vide, le bouton débloque en « mode test », uniquement sur ton ordinateur.
 */
window.DM_CONFIG = {
  marque: 'Discours Minute',
  prix: { essentiel: '9,90 €', complet: '14,90 €', coaching: '49 €' },
  liens: {
    essentiel: 'https://buy.stripe.com/00weVe4h82e61WIcMu77O01',
    complet: 'https://buy.stripe.com/cNi9AU14Wg4W7h2cMu77O02',
    coaching: 'https://buy.stripe.com/8x200k7tkdWO6cY13M77O00',
  },
  // Empreintes SHA-256 des clés de retour Stripe (la clé elle-même n'est pas dans le code).
  cles: {
    essentiel: 'ffb39eaf4d0c7634f9686fedd99c90077e71ed294c0b20c1877b9be7dc684231',
    complet: 'bfb6562525011edb19596ac9fbf00df4d132b6b0cebf750b51444eadd555c5b7',
    coaching: '8cef11bb563e73baff920c0e181ef67951b3948b5d2f941b03bb83b4af3fb1c9',
  },
  // Génération IA (facultative). Laisse vide pour n'utiliser que le moteur intégré, gratuit.
  // Sur GitHub Pages, laisse vide (pas de serveur). Mets '/api/generate' seulement si tu passes sur Vercel avec une clé IA.
  aiEndpoint: '',
  // Adresse neutre à créer avec le nom de domaine (ne pas mettre d'adresse perso : le site est anonyme).
  emailContact: 'kilianlamare@gmail.com',
};
