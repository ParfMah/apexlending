/* ==========================================================================
   APEX LENDING — BANDEAU DE CONSENTEMENT COOKIES (RGPD / nLPD)
   --------------------------------------------------------------------------
   Base légale : ce bandeau couvre les cookies de mesure d'audience et de
   préférence (ex : mémorisation de la langue). Il ne couvre PAS le
   consentement à la géolocalisation du chat en direct, qui fait l'objet
   d'un bandeau contextuel séparé, affiché uniquement au moment où le
   visiteur ouvre le widget de chat (voir section 7 du brief — module à
   livrer avec le backend / chat en direct).

   Finalité de la collecte "cookies" : améliorer l'expérience du site et
   mesurer sa fréquentation de façon anonymisée.
   Durée de conservation du choix du visiteur : 6 mois (puis le bandeau
   réapparaît pour renouveler le consentement).
   Droit du visiteur : refuser sans que cela n'affecte l'accès au site
   (aucune fonctionnalité n'est bloquée par un refus).
   ========================================================================== */

const CLE_CONSENTEMENT_COOKIES = "apexlending_consentement_cookies";
const DUREE_VALIDITE_JOURS = 182; // ~6 mois

function lireConsentementStocke() {
  const brut = localStorage.getItem(CLE_CONSENTEMENT_COOKIES);
  if (!brut) return null;
  try {
    const donnees = JSON.parse(brut);
    const expire = Date.now() > donnees.horodatage + DUREE_VALIDITE_JOURS * 24 * 60 * 60 * 1000;
    return expire ? null : donnees.choix;
  } catch {
    return null;
  }
}

function enregistrerConsentement(choix) {
  localStorage.setItem(
    CLE_CONSENTEMENT_COOKIES,
    JSON.stringify({ choix, horodatage: Date.now() })
  );
}

document.addEventListener("DOMContentLoaded", () => {
  const bandeau = document.querySelector(".bandeau-cookies");
  if (!bandeau) return;

  const choixExistant = lireConsentementStocke();
  if (choixExistant === null) {
    // Petit délai pour ne pas gêner l'affichage initial de la page (LCP)
    setTimeout(() => bandeau.classList.add("est-visible"), 600);
  }

  bandeau.querySelector('[data-action="accepter"]')?.addEventListener("click", () => {
    enregistrerConsentement("accepte");
    bandeau.classList.remove("est-visible");
    document.dispatchEvent(new CustomEvent("apex:cookies-consentement", { detail: { choix: "accepte" } }));
  });

  bandeau.querySelector('[data-action="refuser"]')?.addEventListener("click", () => {
    enregistrerConsentement("refuse");
    bandeau.classList.remove("est-visible");
    document.dispatchEvent(new CustomEvent("apex:cookies-consentement", { detail: { choix: "refuse" } }));
  });
});
