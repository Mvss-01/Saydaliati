// =====================================================================
//  SAYDALITI — Couche de données (À BRANCHER SUR SUPABASE)
// =====================================================================
//
//  Toute l'app (client + espace pharmacien) passe UNIQUEMENT par l'objet
//  DB ci-dessous. Aujourd'hui, chaque fonction est écrite en version
//  LOCALE (localStorage du navigateur) pour tester sans serveur.
//
//  👉 Pour Supabase : remplacez le corps de chaque fonction par l'appel
//     Supabase équivalent, en gardant le même nom, les mêmes paramètres
//     et le même format de retour. Rien d'autre à changer dans l'app.
//
//  Tables proposées (noms de colonnes libres, adaptez le mapping) :
//
//   medicaments  (id text PK, nom, molecule, forme, generique bool,
//                 classe text, conseil text, ordonnance bool)
//   pharmacies   (id uuid PK = auth.users.id, nom, ville, quartier, adresse,
//                 lat float, lng float, telephone, autorisation, garde bool,
//                 ouverture text 'HH:MM', fermeture text 'HH:MM',
//                 vendredi_ferme bool, services text[], whatsapp text,
//                 annonce jsonb { texte, date } null)
//   stocks       (pharmacie_id FK, medicament_id FK, statut text
//                 'dispo'|'limite'|'rupture', quantite int null, maj timestamptz,
//                 PK (pharmacie_id, medicament_id))
//   patients     (id uuid PK = auth.users.id, nom, tel, wilaya, date timestamptz)
//   reservations (id uuid PK, code text, pharmacie_id, medicament_id, patient_id FK, nom,
//                 tel, quantite int, passage text, ordonnance bool, note,
//                 statut 'attente'|'prete'|'retiree'|'annulee',
//                 date timestamptz, maj_statut timestamptz)
//   avis         (id uuid PK, pharmacie_id, reservation_id UNIQUE null,
//                 note int 1-5, commentaire text, auteur text, date timestamptz)
//   recherches   (id bigserial PK, medicament_id, lat float, lng float,
//                 date timestamptz)  -- anonyme, position arrondie (~1 km)
//
//  Règles d'accès à prévoir (RLS) :
//   - visiteur (non connecté) : ne voit que la landing page (aucune donnée).
//   - patient connecté (Supabase Auth, rôle 'patient') : lire medicaments /
//     pharmacies / stocks, créer une réservation avec patient_id = auth.uid(),
//     relire SES réservations (patient_id = auth.uid()), créer un avis pour
//     SA réservation retirée, enregistrer une recherche, modifier SON profil.
//   - lecture publique des avis ; recherches lisibles par les pharmaciens.
//   - pharmacien connecté : modifier SA pharmacie, SES stocks,
//     lire / modifier les réservations de SA pharmacie.
//
//  Format des objets côté app (ce que les fonctions doivent renvoyer) :
//   Medicament  { id, name, molecule, form, generique, classe, conseil, ordonnance }
//   Pharmacie   { id, name, ville, quartier, address, lat, lng, phone, garde, autorisation,
//                 ouverture, fermeture, vendrediFerme, services, whatsapp, annonce }
//   Avis        { id, pharmacieId, reservationId, note, commentaire, auteur, date }
//   Recherche   { medicamentId, lat, lng, date }
//   Stocks      { [pharmacieId]: { [medicamentId]: { statut, quantite, maj } } }
//   Patient     { id, nom, tel, wilaya, email }
//   Reservation { id, code, pharmacieId, medicamentId, patientId, nom, tel, quantite,
//                 passage, ordonnance, note, statut, date, majStatut }
// =====================================================================

import { SEED_MEDICAMENTS, SEED_PHARMACIES, SEED_MOT_DE_PASSE, genererStocksDeTest, genererAvisDeTest, genererRecherchesDeTest } from "./seed";
import { getSupabase } from "./supabase";

export const DB = (() => {
  // ------------------------------------------------------------------
  //  Version locale : stockage dans le navigateur
  // ------------------------------------------------------------------
  const K = {
    version: "douae_db_version",
    medicaments: "douae_medicaments",
    pharmacies: "douae_pharmacies",
    demoPharmacies: "douae_demo_pharmacies",
    pharmacyExtras: "douae_pharmacy_extras",
    localMedicaments: "douae_local_medicaments",
    stocks: "douae_stocks",
    reservations: "douae_reservations",
    comptes: "douae_comptes",
    avis: "douae_avis",
    recherches: "douae_recherches",
    session: "douae-pro-session",
    patients: "douae_patients",
    comptesPatients: "douae_comptes_patients",
    sessionPatient: "douae-patient-session",
  };
  const VERSION = "7"; // à augmenter quand seed.js change (recharge la base de test)
  const lire = (k, d) => {
    try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; }
  };
  const ecrire = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const maintenant = () => new Date().toISOString();
  const uuid = () =>
    crypto.randomUUID?.() ||
    "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      return (c === "x" ? r : (r & 3) | 8).toString(16);
    });
  async function hash(txt) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("douae|" + txt));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  // Remplit la base locale avec les données de test (seed.js) au 1er lancement
  async function initialiser() {
    if (localStorage.getItem(K.version) === VERSION) return;
    const t = maintenant();
    const stocks = {};
    for (const [ph, meds] of Object.entries(genererStocksDeTest())) {
      stocks[ph] = {};
      for (const [m, statut] of Object.entries(meds)) stocks[ph][m] = { statut, quantite: null, maj: t };
    }
    const h = await hash(SEED_MOT_DE_PASSE);
    const comptes = {};
    SEED_PHARMACIES.forEach((p) => (comptes[`${p.id}@saydaliti.test`] = { hash: h, pharmacieId: p.id }));
    ecrire(K.medicaments, SEED_MEDICAMENTS);
    ecrire(K.pharmacies, SEED_PHARMACIES);
    ecrire(K.stocks, stocks);
    ecrire(K.reservations, []);
    ecrire(K.comptes, comptes);
    const demo = { id: "patient-demo", nom: "Amine Patient", tel: "0550123456", wilaya: "Tizi Ouzou", email: "patient@saydaliti.test", date: t };
    ecrire(K.patients, [demo]);
    ecrire(K.comptesPatients, { [demo.email]: { hash: h, patientId: demo.id } });
    ecrire(K.avis, genererAvisDeTest());
    ecrire(K.recherches, genererRecherchesDeTest());
    localStorage.setItem(K.version, VERSION);
  }
  // Initialisation au premier appel (jamais côté serveur : localStorage n'existe que dans le navigateur)
  let _pret = null;
  const pret = () => (_pret ||= initialiser());

  const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sans 0/O ni 1/I
  const nouveauCode = () =>
    "SAY-" + Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");

  function verifierErreur(error) {
    if (error) throw new Error(error.message || "Erreur lors de l'accès à Supabase.");
  }

  function mapperMedicament(row) {
    return {
      id: row.id,
      name: row.name,
      molecule: row.dci || "",
      form: row.forme || "",
      generique: false,
      classe: "",
      conseil: "",
      ordonnance: row.requires_ordonnance ?? false,
    };
  }

  function extraireCoordonnees(localisation) {
    if (!localisation) return null;
    let point = localisation;
    if (typeof point === "string") {
      try {
        point = JSON.parse(point);
      } catch {
        const wkt = /^POINT\s*\(\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s*\)$/i.exec(point);
        if (!wkt) throw new Error("La colonne pharmacies.localisation doit être renvoyée en GeoJSON ou WKT POINT.");
        return [Number(wkt[1]), Number(wkt[2])];
      }
    }

    const coordinates = point?.type === "Point" ? point.coordinates : point?.coordinates;
    if (!Array.isArray(coordinates) || coordinates.length < 2) {
      throw new Error("Format inconnu dans pharmacies.localisation; utilisez un point GeoJSON.");
    }
    const [lng, lat] = coordinates.map(Number);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      throw new Error("Coordonnées invalides dans pharmacies.localisation.");
    }
    return [lng, lat];
  }

  function mapperPharmacie(row, extras = {}) {
    const coordinates = extraireCoordonnees(row.localisation);
    return {
      id: row.id,
      name: row.name,
      ville: row.commune,
      quartier: extras.quartier || "",
      address: row.address || "",
      lat: coordinates ? coordinates[1] : null,
      lng: coordinates ? coordinates[0] : null,
      phone: row.phone || "",
      garde: row.is_de_garde ?? false,
      autorisation: extras.autorisation || "",
      ouverture: (row.open_hours || "08:30").slice(0, 5),
      fermeture: (row.close_hours || "20:00").slice(0, 5),
      vendrediFerme: !(row.open_days || []).includes(5),
      services: extras.services || [],
      whatsapp: extras.whatsapp || "",
      annonce: extras.annonce || null,
    };
  }

  function extrasPharmacie(id) {
    return lire(K.pharmacyExtras, {})[id] || {};
  }

  function enregistrerExtrasPharmacie(id, modifs) {
    const extras = lire(K.pharmacyExtras, {});
    const champs = ["quartier", "autorisation", "services", "whatsapp", "annonce"];
    const locaux = Object.fromEntries(champs.filter((champ) => champ in modifs).map((champ) => [champ, modifs[champ]]));
    extras[id] = { ...extras[id], ...locaux };
    ecrire(K.pharmacyExtras, extras);
    return extras[id];
  }

  async function profilPharmacie(user) {
    const supabase = getSupabase();
    const { data, error } = await supabase.from("pharmacies").select("*").eq("owner_id", user.id).maybeSingle();
    verifierErreur(error);
    if (data) return mapperPharmacie(data, extrasPharmacie(data.id));

    const inscription = user.user_metadata?.pharmacy_registration;
    if (!inscription) return null;

    const { data: row, error: insertError } = await supabase
      .from("pharmacies")
      .insert({
        owner_id: user.id,
        name: inscription.name,
        wilaya_code: inscription.wilaya_code,
        commune: inscription.ville,
        address: inscription.address,
        localisation: { type: "Point", coordinates: [inscription.lng, inscription.lat] },
        open_hours: "08:30",
        close_hours: "20:00",
        open_days: [0, 1, 2, 3, 4, 6],
        is_de_garde: inscription.garde ?? false,
        phone: inscription.phone,
      })
      .select("*")
      .single();
    verifierErreur(insertError);
    const extras = { quartier: inscription.quartier, autorisation: inscription.autorisation };
    enregistrerExtrasPharmacie(row.id, extras);
    return mapperPharmacie(row, extras);
  }

  return {
    // ---------------- Catalogue, pharmacies, stocks (lecture publique)
    async medicaments() {
      const { data, error } = await getSupabase().from("products").select("*").order("name");
      verifierErreur(error);
      const locaux = lire(K.localMedicaments, []);
      const catalogue = (data || []).map(mapperMedicament);
      return [...catalogue, ...locaux.filter((local) => !catalogue.some((medicament) => medicament.id === local.id))];
    },
    async pharmacies() {
      const { data, error } = await getSupabase()
        .from("pharmacies")
        .select("*")
        .eq("etat", "active")
        .not("localisation", "is", null)
        .order("name");
      verifierErreur(error);
      const pharmacies = (data || []).map((row) => mapperPharmacie(row, extrasPharmacie(row.id)));
      return [...pharmacies, ...lire(K.demoPharmacies, [])];
    },
    async stocks() {
      await pret();
      return lire(K.stocks, {});
    },

    // Ajoute au catalogue des médicaments inconnus (ex. venant d'un CSV)
    async ajouterMedicaments(liste) {
      const tous = lire(K.localMedicaments, []);
      for (const m of liste) if (!tous.some((x) => x.id === m.id)) tous.push(m);
      ecrire(K.localMedicaments, tous);
    },

    // ---------------- Stock (pharmacien connecté)
    async majStock(pharmacieId, medicamentId, statut, quantite = null) {
      await pret();
      const s = lire(K.stocks, {});
      (s[pharmacieId] ||= {})[medicamentId] = { statut, quantite, maj: maintenant() };
      ecrire(K.stocks, s);
    },
    // lignes : [{ medicamentId, statut, quantite }]
    async importerStock(pharmacieId, lignes, { absentsEnRupture = false } = {}) {
      await pret();
      const s = lire(K.stocks, {});
      const t = maintenant();
      const st = (s[pharmacieId] ||= {});
      if (absentsEnRupture) for (const id of Object.keys(st)) st[id] = { statut: "rupture", quantite: 0, maj: t };
      for (const l of lignes) st[l.medicamentId] = { statut: l.statut, quantite: l.quantite ?? null, maj: t };
      ecrire(K.stocks, s);
      return lignes.length;
    },

    // ---------------- Pharmacie (pharmacien connecté)
    async majPharmacie(pharmacieId, modifs) {
      const supabase = getSupabase();
      const { data: current, error: readError } = await supabase.from("pharmacies").select("*").eq("id", pharmacieId).single();
      verifierErreur(readError);

      const update = {};
      if ("garde" in modifs) update.is_de_garde = modifs.garde;
      if ("ouverture" in modifs) update.open_hours = modifs.ouverture;
      if ("fermeture" in modifs) update.close_hours = modifs.fermeture;
      if ("vendrediFerme" in modifs) {
        const days = new Set(current.open_days || []);
        if (modifs.vendrediFerme) days.delete(5);
        else days.add(5);
        update.open_days = [...days].sort((a, b) => a - b);
      }

      let row = current;
      if (Object.keys(update).length) {
        const { data, error } = await supabase.from("pharmacies").update(update).eq("id", pharmacieId).select("*").single();
        verifierErreur(error);
        row = data;
      }
      const extras = enregistrerExtrasPharmacie(pharmacieId, modifs);
      return mapperPharmacie(row, extras);
    },

    // ---------------- Comptes pharmacien (Supabase Auth)
    async inscription({ email, motDePasse, pharmacie }) {
      const inscription = { ...pharmacie };
      const { data, error } = await getSupabase().auth.signUp({
        email: email.trim().toLowerCase(),
        password: motDePasse,
        options: { data: { role: "pharmacien", pharmacy_registration: inscription } },
      });
      verifierErreur(error);
      if (!data.user) throw new Error("Supabase n'a pas retourné le compte créé.");
      if (!data.session) {
        throw new Error("Compte créé. Confirmez votre e-mail, puis connectez-vous pour terminer l'inscription de la pharmacie.");
      }
      const p = await profilPharmacie(data.user);
      if (!p) throw new Error("Le profil de la pharmacie n'a pas pu être créé.");
      return p;
    },
    async connexion(email, motDePasse) {
      const { data, error } = await getSupabase().auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password: motDePasse,
      });
      verifierErreur(error);
      if (!data.user) throw new Error("E-mail ou mot de passe incorrect.");
      const p = await profilPharmacie(data.user);
      if (!p) {
        await getSupabase().auth.signOut();
        throw new Error("Aucune pharmacie n'est associée à ce compte.");
      }
      return p;
    },
    async deconnexion() {
      const { error } = await getSupabase().auth.signOut();
      verifierErreur(error);
    },
    async pharmacieConnectee() {
      const { data, error } = await getSupabase().auth.getSession();
      verifierErreur(error);
      return data.session ? profilPharmacie(data.session.user) : null;
    },

    // ---------------- Comptes patients (Supabase Auth, rôle 'patient')
    async inscriptionPatient({ email, motDePasse, nom, tel, wilaya }) {
      await pret();
      email = email.trim().toLowerCase();
      const comptes = lire(K.comptesPatients, {});
      if (comptes[email]) throw new Error("Un compte existe déjà avec cet e-mail.");
      const p = { id: uuid(), nom: nom.trim(), tel, wilaya: wilaya || "", email, date: maintenant() };
      const tous = lire(K.patients, []);
      tous.push(p);
      ecrire(K.patients, tous);
      comptes[email] = { hash: await hash(motDePasse), patientId: p.id };
      ecrire(K.comptesPatients, comptes);
      localStorage.setItem(K.sessionPatient, p.id);
      return p;
    },
    async connexionPatient(email, motDePasse) {
      await pret();
      const c = lire(K.comptesPatients, {})[email.trim().toLowerCase()];
      if (!c || c.hash !== (await hash(motDePasse))) throw new Error("E-mail ou mot de passe incorrect.");
      localStorage.setItem(K.sessionPatient, c.patientId);
      return lire(K.patients, []).find((p) => p.id === c.patientId);
    },
    async deconnexionPatient() {
      localStorage.removeItem(K.sessionPatient);
    },
    async patientConnecte() {
      await pret();
      const id = localStorage.getItem(K.sessionPatient);
      return id ? lire(K.patients, []).find((p) => p.id === id) || null : null;
    },
    async reservationsPatient(patientId) {
      await pret();
      return lire(K.reservations, []).filter((r) => r.patientId === patientId);
    },

    // ---------------- Réservations
    async creerReservation(r) {
      await pret();
      const toutes = lire(K.reservations, []);
      const resa = { ...r, id: uuid(), code: nouveauCode(), statut: "attente", date: maintenant(), majStatut: null };
      toutes.push(resa);
      ecrire(K.reservations, toutes);
      return resa;
    },
    async reservationsParIds(ids) {
      await pret();
      return lire(K.reservations, []).filter((r) => ids.includes(r.id));
    },
    async reservation(id) {
      await pret();
      return lire(K.reservations, []).find((r) => r.id === id) || null;
    },
    async reservationParCode(pharmacieId, code) {
      await pret();
      const c = code.trim().toUpperCase();
      return lire(K.reservations, []).find((r) => r.pharmacieId === pharmacieId && r.code === c) || null;
    },
    async reservationsPharmacie(pharmacieId) {
      await pret();
      return lire(K.reservations, []).filter((r) => r.pharmacieId === pharmacieId);
    },
    async majReservation(id, statut) {
      await pret();
      const toutes = lire(K.reservations, []);
      const r = toutes.find((x) => x.id === id);
      if (!r) throw new Error("Réservation introuvable");
      r.statut = statut;
      r.majStatut = maintenant();
      ecrire(K.reservations, toutes);
      return r;
    },

    // ---------------- Avis des patients
    async avis(pharmacieId = null) {
      await pret();
      const a = lire(K.avis, []);
      return pharmacieId ? a.filter((x) => x.pharmacieId === pharmacieId) : a;
    },
    async ajouterAvis({ pharmacieId, reservationId, note, commentaire, auteur }) {
      await pret();
      const a = lire(K.avis, []);
      if (reservationId && a.some((x) => x.reservationId === reservationId)) throw new Error("Vous avez déjà noté cette réservation.");
      const avis = { id: uuid(), pharmacieId, reservationId, note, commentaire, auteur, date: maintenant() };
      a.push(avis);
      ecrire(K.avis, a);
      return avis;
    },

    // ---------------- Recherches anonymes (pour les « demandes manquées »)
    async enregistrerRecherche({ medicamentId, lat = null, lng = null }) {
      await pret();
      const r = lire(K.recherches, []);
      r.push({ medicamentId, lat: lat == null ? null : +lat.toFixed(2), lng: lng == null ? null : +lng.toFixed(2), date: maintenant() });
      ecrire(K.recherches, r.slice(-5000));
    },
    // Recherches faites à moins de `km` du point, sur les `jours` derniers jours
    async recherchesAutour(lat, lng, km = 15, jours = 7) {
      await pret();
      const depuis = Date.now() - jours * 86400000;
      const d = (a, b) => {
        const R = 6371, t = Math.PI / 180;
        const x = Math.sin(((b[0] - a[0]) * t) / 2) ** 2 + Math.cos(a[0] * t) * Math.cos(b[0] * t) * Math.sin(((b[1] - a[1]) * t) / 2) ** 2;
        return 2 * R * Math.asin(Math.sqrt(x));
      };
      return lire(K.recherches, []).filter((r) => r.lat != null && new Date(r.date) >= depuis && d([lat, lng], [r.lat, r.lng]) <= km);
    },

    // ---------------- Temps réel (Supabase : channel().on('postgres_changes', …))
    // cb(type) avec type = "stocks" | "pharmacies" | "reservations" | "medicaments"
    ecouter(cb) {
      const types = { [K.stocks]: "stocks", [K.pharmacies]: "pharmacies", [K.reservations]: "reservations", [K.medicaments]: "medicaments", [K.avis]: "avis" };
      const h = (e) => types[e.key] && cb(types[e.key]);
      window.addEventListener("storage", h);
      const channel = getSupabase()
        .channel("saydaliti-database")
        .on("postgres_changes", { event: "*", schema: "public", table: "pharmacies" }, () => cb("pharmacies"))
        .on("postgres_changes", { event: "*", schema: "public", table: "products" }, () => cb("medicaments"))
        .subscribe((status) => {
          if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") console.error(`Supabase Realtime: ${status}`);
        });
      return () => {
        window.removeEventListener("storage", h);
        getSupabase().removeChannel(channel);
      };
    },

    // ---------------- Démo uniquement (à supprimer avec Supabase)
    async reinitialiserDemo() {
      Object.values(K).forEach((k) => localStorage.removeItem(k));
      _pret = initialiser();
      await _pret;
    },
    // Crée des pharmacies de test autour d'une position (pour tester hors des villes du seed)
    async ajouterPharmaciesDeTest(pharmacies, stocks) {
      await pret();
      const ph = lire(K.demoPharmacies, []);
      const s = lire(K.stocks, {});
      const t = maintenant();
      for (const p of pharmacies) {
        ph.push(p);
        s[p.id] = {};
        for (const [m, statut] of Object.entries(stocks[p.id] || {})) s[p.id][m] = { statut, quantite: null, maj: t };
      }
      ecrire(K.stocks, s);
      ecrire(K.demoPharmacies, [...ph, ...pharmacies]);
    },
  };
})();
