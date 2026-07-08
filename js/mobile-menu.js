/* ==========================================================================
   APEX LENDING — MENU MOBILE PLEIN ÉCRAN
   --------------------------------------------------------------------------
   Comportement demandé par le brief (section 2) :
   - Overlay 100% largeur ET hauteur, fond sombre imposant.
   - Ouverture : glissement doux de la DROITE vers la GAUCHE au clic sur le
     hamburger (géré en CSS par transform: translateX(), voir style.css).
   - Fermeture : clic sur la croix OU clic sur l'overlay lui-même,
     avec animation inverse (même transition, sens inverse).

   Ce script gère aussi :
   - le verrouillage du scroll de la page pendant que le menu est ouvert,
   - la fermeture au clavier (touche Échap),
   - un piège de focus simple (Tab reste dans le menu tant qu'il est ouvert),
     pour une navigation clavier propre (exigence d'accessibilité, section 12).
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const boutonOuvrir = document.querySelector(".bouton-hamburger");
  const menu = document.querySelector(".menu-mobile");
  if (!boutonOuvrir || !menu) return;

  const boutonFermer = menu.querySelector(".menu-mobile__fermer");
  const liensMenu = menu.querySelectorAll("a, button");

  function ouvrirMenu() {
    menu.classList.add("est-ouvert");
    document.body.style.overflow = "hidden"; // empêche le scroll en arrière-plan
    boutonOuvrir.setAttribute("aria-expanded", "true");
    // On place le focus sur le premier élément du menu pour les lecteurs d'écran
    if (liensMenu.length) liensMenu[0].focus();
  }

  function fermerMenu() {
    menu.classList.remove("est-ouvert");
    document.body.style.overflow = "";
    boutonOuvrir.setAttribute("aria-expanded", "false");
    boutonOuvrir.focus();
  }

  boutonOuvrir.addEventListener("click", ouvrirMenu);
  boutonFermer?.addEventListener("click", fermerMenu);

  // Fermeture au clic sur l'overlay lui-même (mais pas sur son contenu)
  menu.addEventListener("click", (evenement) => {
    if (evenement.target === menu) fermerMenu();
  });

  // Fermeture à la touche Échap + piège de focus basique (Tab/Shift+Tab)
  menu.addEventListener("keydown", (evenement) => {
    if (evenement.key === "Escape") {
      fermerMenu();
      return;
    }
    if (evenement.key === "Tab" && liensMenu.length) {
      const premier = liensMenu[0];
      const dernier = liensMenu[liensMenu.length - 1];
      if (evenement.shiftKey && document.activeElement === premier) {
        evenement.preventDefault();
        dernier.focus();
      } else if (!evenement.shiftKey && document.activeElement === dernier) {
        evenement.preventDefault();
        premier.focus();
      }
    }
  });

  // Un clic sur un lien de navigation ferme le menu avant de charger la page
  // suivante (comportement attendu : chaque lien charge une page distincte,
  // pas de navigation en SPA — voir section 1 du brief).
  menu.querySelectorAll(".menu-mobile__liste a").forEach((lien) => {
    lien.addEventListener("click", fermerMenu);
  });
});
