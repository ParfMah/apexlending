/* ==========================================================================
   APEX LENDING — SIMULATEUR DE PRÊT
   --------------------------------------------------------------------------
   Calcule une mensualité INDICATIVE à partir du type de prêt, du montant et
   de la durée choisis, selon la formule standard d'amortissement d'un
   crédit à taux fixe et mensualités constantes :

       M = P × r × (1 + r)^n / ((1 + r)^n − 1)

   où P = capital emprunté, r = taux d'intérêt mensuel (taux annuel / 12),
   n = nombre de mensualités.

   IMPORTANT : ce calcul est fourni à titre purement indicatif pour le
   visiteur (aucune valeur contractuelle, voir CGU). Lors de la phase
   backend, le même calcul devra être dupliqué côté serveur pour ne jamais
   se fier uniquement à une valeur calculée côté client.
   ========================================================================== */

const TYPES_DE_PRET = {
  personnel: { label: "Privatkredit", taux: 3.9, montantMin: 3000, montantMax: 80000, dureeMin: 12, dureeMax: 84 },
  renovation: { label: "Renovationskredit", taux: 4.2, montantMin: 5000, montantMax: 120000, dureeMin: 12, dureeMax: 120 },
  auto: { label: "Fahrzeugkredit", taux: 3.5, montantMin: 3000, montantMax: 100000, dureeMin: 12, dureeMax: 96 },
  consolidation: { label: "Konsolidierungskredit", taux: 4.5, montantMin: 5000, montantMax: 150000, dureeMin: 12, dureeMax: 120 },
};

function calculerMensualite(montant, tauxAnnuelPourcent, dureeMois) {
  const tauxMensuel = tauxAnnuelPourcent / 100 / 12;
  if (tauxMensuel === 0) return montant / dureeMois;
  const facteur = Math.pow(1 + tauxMensuel, dureeMois);
  return (montant * tauxMensuel * facteur) / (facteur - 1);
}

function formaterMontant(valeur) {
  return new Intl.NumberFormat("de-CH", { maximumFractionDigits: 0 }).format(Math.round(valeur));
}

function initialiserSimulateur() {
  const selectType = document.getElementById("simulateur-type");
  const sliderMontant = document.getElementById("simulateur-montant");
  const sliderDuree = document.getElementById("simulateur-duree");
  if (!selectType || !sliderMontant || !sliderDuree) return;

  const afficheMontant = document.getElementById("simulateur-montant-valeur");
  const afficheDuree = document.getElementById("simulateur-duree-valeur");
  const afficheMensualite = document.getElementById("simulateur-mensualite");
  const afficheTaux = document.getElementById("simulateur-taux-affiche");
  const afficheCoutTotal = document.getElementById("simulateur-cout-total");
  const afficheMontantTotal = document.getElementById("simulateur-montant-total");

  // Champs cachés du formulaire de demande, pré-remplis depuis le simulateur
  const champFormType = document.getElementById("demande-type-pret");
  const champFormMontant = document.getElementById("demande-montant");
  const champFormDuree = document.getElementById("demande-duree");

  function ajusterBornesSliders(typeCle) {
    const type = TYPES_DE_PRET[typeCle];
    sliderMontant.min = type.montantMin;
    sliderMontant.max = type.montantMax;
    if (sliderMontant.value < type.montantMin) sliderMontant.value = type.montantMin;
    if (sliderMontant.value > type.montantMax) sliderMontant.value = type.montantMax;

    sliderDuree.min = type.dureeMin;
    sliderDuree.max = type.dureeMax;
    if (sliderDuree.value < type.dureeMin) sliderDuree.value = type.dureeMin;
    if (sliderDuree.value > type.dureeMax) sliderDuree.value = type.dureeMax;
  }

  function recalculer() {
    const typeCle = selectType.value;
    const type = TYPES_DE_PRET[typeCle];
    const montant = Number(sliderMontant.value);
    const duree = Number(sliderDuree.value);

    const mensualite = calculerMensualite(montant, type.taux, duree);
    const montantTotal = mensualite * duree;
    const coutTotal = montantTotal - montant;

    afficheMontant.textContent = `CHF ${formaterMontant(montant)}`;
    afficheDuree.textContent = `${duree} Monate`;
    afficheMensualite.textContent = formaterMontant(mensualite);
    afficheTaux.textContent = `${type.taux}%`;
    afficheCoutTotal.textContent = `CHF ${formaterMontant(coutTotal)}`;
    afficheMontantTotal.textContent = `CHF ${formaterMontant(montantTotal)}`;

    // Pré-remplissage silencieux des champs correspondants du formulaire
    if (champFormType) champFormType.value = type.label;
    if (champFormMontant) champFormMontant.value = Math.round(montant);
    if (champFormDuree) champFormDuree.value = duree;
  }

  selectType.addEventListener("change", () => {
    ajusterBornesSliders(selectType.value);
    recalculer();
  });
  sliderMontant.addEventListener("input", recalculer);
  sliderDuree.addEventListener("input", recalculer);

  ajusterBornesSliders(selectType.value);
  recalculer();
}

/* ==========================================================================
   VALIDATION DU FORMULAIRE DE DEMANDE DE PRÊT (front-end)
   --------------------------------------------------------------------------
   Comme pour le formulaire de contact, cette validation est un confort de
   saisie : la validation faisant foi reste celle du backend Node.js, à
   implémenter lors de la phase API (voir section 5 du brief : validation
   front ET back obligatoires).
   ========================================================================== */
function initialiserFormulaireDemande() {
  const formulaire = document.getElementById("formulaire-demande");
  if (!formulaire) return;

  const champsObligatoires = formulaire.querySelectorAll("[required]");
  const messageStatut = document.getElementById("demande-statut");

  formulaire.addEventListener("submit", (evenement) => {
    evenement.preventDefault();
    let valide = true;

    champsObligatoires.forEach((champ) => {
      const conteneurChamp = champ.closest(".champ") || champ.closest(".champ-case");
      const estRempli = champ.type === "checkbox" ? champ.checked : champ.value.trim() !== "";
      if (!estRempli) {
        valide = false;
        conteneurChamp?.classList.add("est-invalide");
      } else {
        conteneurChamp?.classList.remove("est-invalide");
      }
    });

    messageStatut.classList.remove("message-statut--succes", "message-statut--erreur");

    if (!valide) {
      messageStatut.textContent = messageStatut.getAttribute("data-texte-erreur");
      messageStatut.classList.add("est-visible", "message-statut--erreur");
      messageStatut.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    // NOTE PHASE BACKEND : remplacer par un véritable envoi vers
    // POST /api/loan-requests, qui déclenchera les 3 emails automatiques
    // décrits en section 5 du brief (client, conseiller assigné, admin).
    messageStatut.textContent = messageStatut.getAttribute("data-texte-succes");
    messageStatut.classList.add("est-visible", "message-statut--succes");
    messageStatut.scrollIntoView({ behavior: "smooth", block: "center" });
    formulaire.reset();
    initialiserSimulateur(); // ré-applique les valeurs par défaut du simulateur
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initialiserSimulateur();
  initialiserFormulaireDemande();
});
