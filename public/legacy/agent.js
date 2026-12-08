// =====================================================================
//  SAYDALITI — Branchement de VOTRE agent IA (à compléter par l'équipe)
// =====================================================================
//
//  L'app appelle identifierMedicament(photo) quand l'utilisateur envoie
//  une photo de médicament (boîte, plaquette, flacon ou ordonnance).
//
//  ENTRÉE  photo = {
//            base64:    "...",           // image JPEG en base64 (sans le préfixe data:)
//            mediaType: "image/jpeg",
//            dataUrl:   "data:image/jpeg;base64,...",
//            file:      File             // le fichier d'origine
//          }
//
//  SORTIE  (au choix, l'app s'occupe du reste) :
//          { medicament_id: "augmentin-1g" }                 // un id de data.js
//      ou  { nom: "Augmentin 1g", confiance: "haute" }        // texte lu sur la boîte
//      ou  { nom: "...", molecule: "Amoxicilline", confiance: "moyenne" }
//
//  Ensuite l'app :
//    1. retrouve le médicament dans le catalogue (data.js)
//    2. cherche les pharmacies dans le rayon choisi (max 50 km)
//    3. propose la plus proche, ou un équivalent si rupture partout
//
//  Tant que la fonction n'est pas branchée, l'app demande à l'utilisateur
//  de taper le nom lu sur la boîte (la suite du parcours fonctionne pareil).
// =====================================================================

const AGENT_BRANCHE = false; // ← passez à true quand votre agent est prêt

async function identifierMedicament(photo) {
  // Exemple avec votre propre serveur :
  //
  // const res = await fetch("http://localhost:8000/identifier", {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify({ image: photo.base64, media_type: photo.mediaType }),
  // });
  // if (!res.ok) throw new Error("Erreur de l'agent : " + res.status);
  // return await res.json(); // { nom: "...", confiance: "..." }

  throw new Error("Agent IA non branché");
}
