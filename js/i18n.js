/* ==========================================================================
   APEX LENDING — MOTEUR DE TRADUCTION (i18n)
   --------------------------------------------------------------------------
   Rôle de ce fichier :
   - Charger le fichier JSON de traduction correspondant à la langue active
     (allemand par défaut, avec bascule EN / FR / IT).
   - Appliquer ces traductions à tous les éléments du DOM qui portent un
     attribut data-i18n="cle.imbriquee".
   - Mémoriser le choix du visiteur (localStorage) pour que la langue reste
     la même lors de sa prochaine visite / navigation entre pages.
   - Mettre à jour l'attribut lang="" du document (important pour
     l'accessibilité et le SEO multilingue).

   IMPORTANT : aucun texte visiteur ne doit être écrit "en dur" dans le HTML.
   Chaque zone de texte porte un attribut data-i18n, et le contenu réel vit
   dans /i18n/de.json, /i18n/en.json, /i18n/fr.json, /i18n/it.json.

   Attributs supportés sur les éléments HTML :
   - data-i18n="cle.imbriquee"            → remplace le texte (textContent)
   - data-i18n-html="cle.imbriquee"       → remplace le HTML interne
                                              (réservé aux textes validés
                                              côté CMS, ex: gras/liens)
   - data-i18n-attr="placeholder:cle.x"   → remplace un attribut précis
                                              (plusieurs paires séparées par ";")
   ========================================================================== */

const LANGUES_DISPONIBLES = ["de", "en", "fr", "it"];
const LANGUE_PAR_DEFAUT = "de";
const CLE_STOCKAGE_LANGUE = "apexlending_langue";

/**
 * Détermine la langue active :
 * 1. Langue déjà choisie par le visiteur (localStorage)
 * 2. Sinon, langue du navigateur si elle fait partie des langues supportées
 * 3. Sinon, allemand par défaut (langue par défaut du site, cf. brief)
 */
function determinerLangueActive() {
  const langueStockee = localStorage.getItem(CLE_STOCKAGE_LANGUE);
  if (langueStockee && LANGUES_DISPONIBLES.includes(langueStockee)) {
    return langueStockee;
  }
  const langueNavigateur = (navigator.language || "").slice(0, 2).toLowerCase();
  if (LANGUES_DISPONIBLES.includes(langueNavigateur)) {
    return langueNavigateur;
  }
  return LANGUE_PAR_DEFAUT;
}

/**
 * Va chercher une valeur imbriquée dans un objet à partir d'une chaîne
 * du type "footer.colonne1.titre".
 */
function obtenirValeurImbriquee(objet, chemin) {
  return chemin.split(".").reduce((acc, cle) => (acc && acc[cle] !== undefined ? acc[cle] : null), objet);
}

/**
 * Charge le fichier de traduction JSON correspondant à une langue donnée.
 * Le chemin est relatif à la racine du site (le dossier /i18n/ doit donc
 * être accessible depuis chaque page HTML, quel que soit son niveau).
 */
async function chargerTraductions(langue) {
  const reponse = await fetch(`/i18n/${langue}.json`, { cache: "no-store" });
  if (!reponse.ok) {
    throw new Error(`Impossible de charger le fichier de traduction : ${langue}.json`);
  }
  return reponse.json();
}

/**
 * Applique le dictionnaire de traductions à l'ensemble du DOM courant.
 */
function appliquerTraductions(dictionnaire) {
  // Texte simple
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const valeur = obtenirValeurImbriquee(dictionnaire, element.getAttribute("data-i18n"));
    if (valeur !== null) element.textContent = valeur;
  });

  // HTML interne (utilisé avec précaution, seulement pour du contenu CMS validé)
  document.querySelectorAll("[data-i18n-html]").forEach((element) => {
    const valeur = obtenirValeurImbriquee(dictionnaire, element.getAttribute("data-i18n-html"));
    if (valeur !== null) element.innerHTML = valeur;
  });

  // Attributs spécifiques (placeholder, alt, aria-label, title...)
  document.querySelectorAll("[data-i18n-attr]").forEach((element) => {
    const paires = element.getAttribute("data-i18n-attr").split(";").map((p) => p.trim()).filter(Boolean);
    paires.forEach((paire) => {
      const [nomAttribut, cle] = paire.split(":").map((s) => s.trim());
      const valeur = obtenirValeurImbriquee(dictionnaire, cle);
      if (nomAttribut && valeur !== null) element.setAttribute(nomAttribut, valeur);
    });
  });

  document.documentElement.setAttribute("lang", window.__APEX_LANGUE_ACTIVE__ || LANGUE_PAR_DEFAUT);
}

/**
 * Change la langue active : recharge le dictionnaire, ré-applique les
 * traductions, mémorise le choix, et synchronise tous les sélecteurs de
 * langue présents sur la page (desktop + menu mobile).
 */
async function definirLangue(langue) {
  if (!LANGUES_DISPONIBLES.includes(langue)) langue = LANGUE_PAR_DEFAUT;
  window.__APEX_LANGUE_ACTIVE__ = langue;
  localStorage.setItem(CLE_STOCKAGE_LANGUE, langue);

  const dictionnaire = await chargerTraductions(langue);
  appliquerTraductions(dictionnaire);

  document.querySelectorAll(".selecteur-langue").forEach((select) => {
    select.value = langue;
  });

  // Permet à d'autres scripts (ex: validation de formulaire) de réagir
  // à un changement de langue sans dépendance directe sur ce fichier.
  document.dispatchEvent(new CustomEvent("apex:langue-changee", { detail: { langue } }));
}

/**
 * Initialise le système i18n au chargement de chaque page :
 * - applique la langue active,
 * - branche les sélecteurs de langue (desktop + mobile) sur definirLangue().
 */
function initialiserI18n() {
  const langueActive = determinerLangueActive();
  definirLangue(langueActive);

  document.querySelectorAll(".selecteur-langue").forEach((select) => {
    select.addEventListener("change", (evenement) => {
      definirLangue(evenement.target.value);
    });
  });
}

document.addEventListener("DOMContentLoaded", initialiserI18n);
