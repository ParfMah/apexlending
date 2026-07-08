/* ==========================================================================
   APEX LENDING — DIAPORAMA HERO
   --------------------------------------------------------------------------
   Chaque page possède une section .hero contenant 3 à 4 images
   (.hero__diapo) qui défilent automatiquement en fondu (transition gérée
   en CSS via la classe .est-active — voir css/style.css section 7).

   Ce script :
   - fait défiler automatiquement les diapositives (intervalle configurable
     via l'attribut data-intervalle sur .hero__diaporama, en millisecondes),
   - met en pause le défilement quand l'onglet n'est pas visible (économie
     de ressources) ou quand le visiteur survole le hero (contrôle utilisateur),
   - génère les petits repères cliquables (.hero__repere) et les synchronise,
   - respecte prefers-reduced-motion : si activé, on affiche uniquement la
     première image, sans transition automatique.

   Plusieurs diaporamas peuvent coexister sur une même page (rare, mais le
   script est écrit pour être générique et réutilisable partout).
   ========================================================================== */

function initialiserDiaporama(conteneur) {
  const diapositives = Array.from(conteneur.querySelectorAll(".hero__diapo"));
  if (diapositives.length === 0) return;

  const zoneReperes = conteneur.closest(".hero")?.querySelector(".hero__reperes");
  const intervalleMs = parseInt(conteneur.getAttribute("data-intervalle"), 10) || 6000;
  const reduireAnimations = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let indexActif = 0;
  let minuteur = null;
  let repereBoutons = [];

  function afficherDiapositive(nouvelIndex) {
    diapositives[indexActif].classList.remove("est-active");
    if (repereBoutons[indexActif]) repereBoutons[indexActif].classList.remove("est-actif");

    indexActif = nouvelIndex;

    diapositives[indexActif].classList.add("est-active");
    if (repereBoutons[indexActif]) repereBoutons[indexActif].classList.add("est-actif");
  }

  function passerASuivante() {
    const prochainIndex = (indexActif + 1) % diapositives.length;
    afficherDiapositive(prochainIndex);
  }

  function demarrerAutoplay() {
    arreterAutoplay();
    if (reduireAnimations || diapositives.length <= 1) return;
    minuteur = setInterval(passerASuivante, intervalleMs);
  }

  function arreterAutoplay() {
    if (minuteur) clearInterval(minuteur);
    minuteur = null;
  }

  // Génération des repères cliquables (petits traits sous le hero)
  if (zoneReperes && diapositives.length > 1) {
    zoneReperes.innerHTML = "";
    diapositives.forEach((_, index) => {
      const bouton = document.createElement("button");
      bouton.type = "button";
      bouton.className = "hero__repere";
      bouton.setAttribute("aria-label", `Aller à l'image ${index + 1} sur ${diapositives.length}`);
      bouton.addEventListener("click", () => {
        afficherDiapositive(index);
        demarrerAutoplay(); // on relance un cycle complet après un choix manuel
      });
      zoneReperes.appendChild(bouton);
      repereBoutons.push(bouton);
    });
  }

  // Affichage initial : la première image est toujours visible par défaut
  // (voir la classe .est-active déjà posée en HTML sur la première .hero__diapo,
  // ce script se contente de la confirmer / la synchroniser avec les repères).
  afficherDiapositive(0);
  demarrerAutoplay();

  // Pause au survol (le visiteur garde le contrôle) et à la perte de focus onglet
  const heroParent = conteneur.closest(".hero");
  if (heroParent) {
    heroParent.addEventListener("mouseenter", arreterAutoplay);
    heroParent.addEventListener("mouseleave", demarrerAutoplay);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) arreterAutoplay();
    else demarrerAutoplay();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".hero__diaporama").forEach(initialiserDiaporama);
});
