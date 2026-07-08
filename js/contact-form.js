/* ==========================================================================
   APEX LENDING — FORMULAIRE DE CONTACT
   --------------------------------------------------------------------------
   Validation CÔTÉ CLIENT (JavaScript). Une validation CÔTÉ SERVEUR
   (Node.js/Express) devra impérativement dupliquer ces contrôles lors de
   la phase backend — la validation front ne suffit jamais seule, elle
   n'est là que pour le confort de saisie du visiteur.

   Consentement de géolocalisation (section 7 du brief) :
   - Base légale : consentement explicite de la personne concernée
     (art. 6 nLPD / art. 6.1.a RGPD).
   - Finalité : permettre au conseiller de mieux orienter sa réponse
     (ex. réglementation applicable selon le pays du visiteur).
   - Portée : uniquement la position approximative (ville/région), jamais
     une géolocalisation précise au mètre.
   - Durée de conservation : associée à la durée de conservation de la
     demande de contact elle-même (voir politique de confidentialité).
   - Le visiteur peut décocher la case à tout moment avant l'envoi ; le
     site continue de fonctionner normalement s'il refuse (aucun champ
     obligatoire n'est conditionné à cette autorisation).
   Ce script ne fait QUE préparer la donnée côté navigateur : l'envoi réel
   au backend (et donc la transmission au conseiller assigné) sera branché
   lors de la phase API.
   ========================================================================== */

function estEmailValide(valeur) {
  // Expression régulière volontairement simple : une validation exhaustive
  // des adresses e-mail se fait toujours aussi côté serveur.
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valeur.trim());
}

function afficherErreurChamp(champElement, afficher) {
  champElement.classList.toggle("est-invalide", afficher);
}

function initialiserFormulaireContact() {
  const formulaire = document.getElementById("formulaire-contact");
  if (!formulaire) return;

  const champNom = formulaire.querySelector("#contact-nom");
  const champEmail = formulaire.querySelector("#contact-email");
  const champSujet = formulaire.querySelector("#contact-sujet");
  const champMessage = formulaire.querySelector("#contact-message");
  const caseLocalisation = formulaire.querySelector("#contact-consentement-localisation");
  const champLatitude = formulaire.querySelector("#contact-latitude");
  const champLongitude = formulaire.querySelector("#contact-longitude");
  const messageStatut = document.getElementById("contact-statut");

  // Demande de géolocalisation UNIQUEMENT après cochage explicite de la case
  // (jamais de demande automatique au chargement de la page).
  caseLocalisation?.addEventListener("change", () => {
    if (!caseLocalisation.checked || !("geolocation" in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        champLatitude.value = position.coords.latitude.toFixed(3);
        champLongitude.value = position.coords.longitude.toFixed(3);
      },
      () => {
        // Le visiteur a refusé la permission du navigateur : on décoche la
        // case pour rester cohérent avec l'absence réelle de localisation.
        caseLocalisation.checked = false;
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  });

  formulaire.addEventListener("submit", (evenement) => {
    evenement.preventDefault();
    let formulaireValide = true;

    if (!champNom.value.trim()) {
      afficherErreurChamp(champNom.closest(".champ"), true);
      formulaireValide = false;
    } else {
      afficherErreurChamp(champNom.closest(".champ"), false);
    }

    if (!estEmailValide(champEmail.value)) {
      afficherErreurChamp(champEmail.closest(".champ"), true);
      formulaireValide = false;
    } else {
      afficherErreurChamp(champEmail.closest(".champ"), false);
    }

    if (!champSujet.value) {
      afficherErreurChamp(champSujet.closest(".champ"), true);
      formulaireValide = false;
    } else {
      afficherErreurChamp(champSujet.closest(".champ"), false);
    }

    if (champMessage.value.trim().length < 10) {
      afficherErreurChamp(champMessage.closest(".champ"), true);
      formulaireValide = false;
    } else {
      afficherErreurChamp(champMessage.closest(".champ"), false);
    }

    messageStatut.classList.remove("message-statut--succes", "message-statut--erreur");

    if (!formulaireValide) {
      messageStatut.textContent = messageStatut.getAttribute("data-texte-erreur");
      messageStatut.classList.add("est-visible", "message-statut--erreur");
      return;
    }

    // NOTE PHASE BACKEND : remplacer ce bloc par un véritable appel API,
    // ex. fetch('/api/contact', { method: 'POST', body: JSON.stringify({...}) })
    // qui déclenchera l'email de notification au conseiller assigné et à
    // l'espace administrateur (voir section 5 du brief).
    messageStatut.textContent = messageStatut.getAttribute("data-texte-succes");
    messageStatut.classList.add("est-visible", "message-statut--succes");
    formulaire.reset();
  });
}

document.addEventListener("DOMContentLoaded", initialiserFormulaireContact);
