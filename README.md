# Apex Lending — Frontend (complet)

Ce ZIP contient le **frontend complet** du site (HTML/CSS/JS vanilla) :
toutes les pages prévues par le cahier des charges, y compris le
simulateur et le formulaire de demande de prêt. Le backend Node.js et
l'application mobile font l'objet de ZIP séparés, livrés une fois chacun
entièrement terminé.

## Pages livrées (10)

- `index.html` — Accueil
- `services.html` — Types de prêts (4 offres + tableau comparatif)
- `a-propos.html` — Organisation, valeurs, présence CH/DE/IT, équipe
- `demande-de-pret.html` — **Simulateur interactif** (calcul de mensualité
  en temps réel) + **formulaire de demande** en 6 sections
- `contact.html` — Formulaire de contact (validation front) + coordonnées
- `faq.html` — FAQ par catégories (accordéon accessible)
- `mentions-legales.html`, `politique-confidentialite.html`, `cgu.html`,
  `cookies.html` — Pages légales

Un contrôle automatisé a validé, sur les 10 pages : structure HTML
(header/main/footer/un seul h1), absence de lien interne cassé, et
présence de toutes les clés i18n utilisées dans les 4 langues.

## ⚠️ Point d'attention important : langue des pages légales

Conformément au système i18n, la navigation, le pied de page et tous les
textes courants basculent en DE/EN/FR/IT. **Les 4 pages légales, elles,
sont rédigées uniquement en allemand**, directement dans le HTML (pas
via les fichiers `i18n/*.json`). C'est un choix délibéré : un texte
juridique (mentions légales, protection des données, CGU) doit être
traduit et validé par un juriste pour chaque marché, pas simplement
transposé par un système de traduction de clés. Avant mise en ligne,
faites établir et valider les versions EN/FR/IT de ces 4 pages par un
juriste, sur le même plan de sections que la version allemande.

Cherchez les encarts en doré (classe CSS `.placeholder-legal`) dans ces
4 pages : ce sont les informations réglementaires réelles que
l'entreprise doit fournir (numéro d'autorisation LCC, autorité de
surveillance, adresse, etc.).

## Simulateur de prêt (demande-de-pret.html)

Le calcul de mensualité utilise la formule standard d'amortissement à
taux fixe : `M = P × r × (1+r)^n / ((1+r)^n − 1)`. Il a été vérifié
manuellement (calcul mathématique reproduit et comparé aux valeurs
affichées). **Ce calcul est indicatif uniquement** — voir le
disclaimer affiché sous le simulateur et les CGU. Il devra être
reproduit à l'identique côté serveur lors de la phase backend, pour ne
jamais se fier uniquement à une valeur calculée côté client.

Le formulaire de demande (6 sections) pré-remplit automatiquement son
type de prêt/montant/durée depuis le simulateur. Les champs d'upload de
documents sont présents dans l'interface mais non fonctionnels tant que
le backend n'est pas branché (voir commentaires `NOTE PHASE BACKEND`
dans `js/demande-form.js` et dans le HTML).

## Système de design

- `css/variables.css` : couleurs (bleu marine + or, dérivés du logo),
  typographies (Fraunces / Inter / IBM Plex Mono), espacements, ombres.
- `css/style.css` : tous les composants (en-tête, menu mobile plein écran
  animé, boutons, diaporamas hero, cartes de taux, tableau comparatif,
  accordéon FAQ, formulaires, simulateur, footer 2 colonnes mobile, pages
  légales), organisé en 15 sections numérotées et commentées, responsive
  complet.

## Système i18n

- `js/i18n.js` + `i18n/de.json` (défaut), `en.json`, `fr.json`, `it.json`.
- Toutes les clés utilisées dans le HTML ont été vérifiées comme présentes
  dans les 4 fichiers de traduction (aucune clé orpheline) — voir le
  contrôle automatisé mentionné plus haut.
- Rien n'est codé en dur dans le HTML **sauf** le contenu des 4 pages
  légales (voir point d'attention ci-dessus).

## Scripts JS

- `js/i18n.js` — moteur de traduction.
- `js/slideshow.js` — diaporamas hero (autoplay, pause au survol, repères).
- `js/mobile-menu.js` — menu plein écran, piège de focus, fermeture Échap.
- `js/cookie-consent.js` — bandeau cookies RGPD/nLPD (mesure d'audience).
- `js/contact-form.js` — validation du formulaire de contact + consentement
  explicite de géolocalisation (case à cocher, jamais activée par défaut).
- `js/demande-form.js` — simulateur de prêt (calcul de mensualité) +
  validation du formulaire de demande en 6 sections.

## Comment prévisualiser

Ouvrir directement les fichiers `.html` fonctionne pour l'essentiel (mise
en page, simulateur, validation), mais le système i18n (qui charge les
fichiers JSON via `fetch`) a besoin d'un serveur local pour fonctionner :

```bash
npx serve .
# ou
python3 -m http.server 8080
```

## Prochaines phases (non incluses dans ce ZIP)

1. Backend Node.js/Express + MongoDB Atlas (API, CMS, authentification admin).
2. Emails automatiques (Nodemailer, templates HTML).
3. Chat en direct + géolocalisation contextuelle (widget fonctionnel).
4. Espace administrateur (`/admin`).
5. Application mobile (clone admin).

## À faire par vous avant mise en ligne

- Remplacer toutes les URLs `VOTRE_CLOUD_NAME` par votre identifiant
  Cloudinary réel, après avoir uploadé les médias listés dans les
  commentaires `MEDIA REQUIS` (recherchez ce terme dans les fichiers HTML).
- Faire traduire et valider par un juriste les versions EN/FR/IT des
  4 pages légales.
- Compléter les encarts dorés des pages légales avec les informations
  réglementaires réelles de l'entreprise (licence LCC, autorité de
  surveillance, adresse, etc.).
- Compléter les coordonnées réelles dans le footer (adresse, téléphone).

