// Supabase stores the shared products and pharmacies. Features without a
// corresponding supplied table intentionally continue using local demo data.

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

  function patientDepuisUtilisateur(user) {
    const inscription = user.user_metadata?.patient_registration;
    const email = user.email?.trim().toLowerCase();
    if (user.user_metadata?.role !== "patient" || !inscription || !email) return null;

    const patient = {
      id: user.id,
      nom: inscription.nom,
      tel: inscription.tel,
      wilaya: inscription.wilaya || "",
      email,
      date: inscription.date || maintenant(),
    };
    const patients = lire(K.patients, []);
    const index = patients.findIndex((p) => p.id === user.id);
    if (index === -1) patients.push(patient);
    else patients[index] = { ...patients[index], ...patient };
    ecrire(K.patients, patients);
    localStorage.setItem(K.sessionPatient, user.id);
    return patient;
  }

  const UUID_FORMAT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  function verifierIdsProduits(ids) {
    if (ids.some((id) => !UUID_FORMAT.test(String(id)))) {
      throw new Error("Le stock ne peut être enregistré que pour des produits UUID présents dans la table products.");
    }
  }

  function quantitePourStatut(statut, quantite) {
    if (!["dispo", "limite", "rupture"].includes(statut)) {
      throw new Error("Statut de stock invalide.");
    }
    if (quantite == null) return statut === "rupture" ? 0 : statut === "limite" ? 3 : 20;
    const stock = Number(quantite);
    if (!Number.isSafeInteger(stock) || stock < 0) throw new Error("La quantité en stock doit être un entier positif ou nul.");
    return stock;
  }

  async function prixDesProduits(supabase, ids) {
    if (!ids.length) return new Map();
    const { data, error } = await supabase.from("products").select("id, ppa").in("id", ids);
    verifierErreur(error);
    const prices = new Map();
    for (const product of data || []) {
      const price = Number(product.ppa);
      if (product.ppa != null && Number.isFinite(price)) prices.set(String(product.id), price);
    }
    const missing = ids.filter((id) => !prices.has(String(id)));
    if (missing.length) {
      throw new Error(`Impossible d'enregistrer le stock : PPA manquant pour le(s) produit(s) ${missing.join(", ")}.`);
    }
    return prices;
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
      prix: row.ppa ?? null,
      prix: row.ppa ?? null,
    };
  }

  function extraireCoordonnees(localisation) {
    if (!localisation) return null;
    let point = localisation;
    if (typeof point === "string") {
      try {
        point = JSON.parse(point);
      } catch { /* Parse WKT or EWKB below. */ }
    }

    if (typeof point === "string") {
      const number = "[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:[eE][+-]?\\d+)?";
      const wkt = new RegExp(`^(?:SRID=\\d+;)?POINT\\s*\\(\\s*(${number})\\s+(${number})\\s*\\)$`, "i").exec(point.trim());
      if (wkt) return verifierPoint([Number(wkt[1]), Number(wkt[2])]);

      const hex = point.replace(/^(?:\\x|0x)/i, "").replace(/\s/g, "");
      if (/^(?:[0-9a-f]{2})+$/i.test(hex) && hex.length >= 42) {
        const bytes = Uint8Array.from(hex.match(/.{2}/g), (byte) => parseInt(byte, 16));
        const view = new DataView(bytes.buffer);
        const littleEndian = bytes[0] === 1;
        if (littleEndian || bytes[0] === 0) {
          const type = view.getUint32(1, littleEndian);
          const hasSrid = (type & 0x20000000) !== 0;
          const hasEwkbFlags = (type & 0xe0000000) !== 0;
          const baseType = hasEwkbFlags ? type & 0xff : type >= 1000 ? type % 1000 : type;
          const offset = 5 + (hasSrid ? 4 : 0);
          if (baseType === 1 && bytes.length >= offset + 16) {
            return verifierPoint([view.getFloat64(offset, littleEndian), view.getFloat64(offset + 8, littleEndian)]);
          }
        }
      }
      throw new Error("La colonne pharmacies.localisation doit être renvoyée en GeoJSON, WKT POINT ou EWKB Point.");
    }

    const coordinates = point?.coordinates;
    if (!Array.isArray(coordinates) || coordinates.length < 2) {
      throw new Error("Format inconnu dans pharmacies.localisation; utilisez un point GeoJSON.");
    }
    return verifierPoint(coordinates.slice(0, 2).map(Number));
  }

  function verifierPoint([lng, lat]) {
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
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
    if (data) {
      const inscription = user.user_metadata?.pharmacy_registration || {};
      return mapperPharmacie(data, {
        quartier: inscription.quartier,
        autorisation: inscription.autorisation,
        ...extrasPharmacie(data.id),
      });
    }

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
        localisation: `SRID=4326;POINT(${inscription.lng} ${inscription.lat})`,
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
      const { data, error } = await getSupabase()
        .from("pharmacy_stock")
        .select("pharmacy_id, product_id, stock, prix, date_peremption, updated_at");
      verifierErreur(error);
      const stocks = {};
      const today = new Date().toISOString().slice(0, 10);
      for (const row of data || []) {
        const quantity = Number(row.stock);
        const expired = row.date_peremption && row.date_peremption < today;
        (stocks[row.pharmacy_id] ||= {})[row.product_id] = {
          statut: expired || quantity <= 0 ? "rupture" : quantity <= 5 ? "limite" : "dispo",
          quantite: quantity,
          prix: row.prix,
          datePeremption: row.date_peremption,
          maj: row.updated_at,
        };
      }
      return stocks;
    },
    async rechercherDisponibiliteMedicaments(productIds) {
      const ids = [...new Set(productIds.map(String).filter(Boolean))];
      if (!ids.length) return [];
      const { data, error } = await getSupabase().rpc("search_medicament_availability", {
        p_product_ids: ids,
      });
      verifierErreur(error);
      return (data || []).map((row) => ({
        pharmacieId: row.pharmacy_id,
        medicamentId: row.product_id,
        statut: row.status,
        quantite: row.stock,
      }));
    },

    // Ajoute au catalogue des médicaments inconnus (ex. venant d'un CSV)
    async ajouterMedicaments(liste) {
      const tous = lire(K.localMedicaments, []);
      for (const m of liste) if (!tous.some((x) => x.id === m.id)) tous.push(m);
      ecrire(K.localMedicaments, tous);
    },

    // ---------------- Stock (pharmacien connecté)
    async majStock(pharmacieId, medicamentId, statut, quantite = null) {
      const supabase = getSupabase();
      const productId = String(medicamentId);
      verifierIdsProduits([productId]);
      const { data: current, error: readError } = await supabase
        .from("pharmacy_stock")
        .select("prix, date_peremption")
        .eq("pharmacy_id", String(pharmacieId))
        .eq("product_id", productId)
        .maybeSingle();
      verifierErreur(readError);
      const prices = current ? null : await prixDesProduits(supabase, [productId]);
      const { error } = await supabase.from("pharmacy_stock").upsert(
        {
          pharmacy_id: String(pharmacieId),
          product_id: productId,
          stock: quantitePourStatut(statut, quantite),
          prix: current?.prix ?? prices.get(productId),
          date_peremption: current?.date_peremption ?? null,
          updated_at: maintenant(),
        },
        { onConflict: "pharmacy_id,product_id" },
      );
      verifierErreur(error);
    },
    // lignes : [{ medicamentId, statut, quantite }]
    async importerStock(pharmacieId, lignes, { absentsEnRupture = false } = {}) {
      const supabase = getSupabase();
      const t = maintenant();
      const stock = new Map();
      const productIds = [...new Set(lignes.map((line) => String(line.medicamentId)))];
      verifierIdsProduits(productIds);
      if (!absentsEnRupture && !productIds.length) return 0;
      let existingQuery = supabase
        .from("pharmacy_stock")
        .select("product_id, stock, prix, date_peremption")
        .eq("pharmacy_id", String(pharmacieId));
      if (!absentsEnRupture) existingQuery = existingQuery.in("product_id", productIds);
      const { data: existingRows, error: existingError } = await existingQuery;
      verifierErreur(existingError);
      const existing = new Map((existingRows || []).map((row) => [String(row.product_id), row]));

      if (absentsEnRupture) {
        for (const row of existing.values()) {
          stock.set(String(row.product_id), {
            pharmacy_id: String(pharmacieId),
            product_id: row.product_id,
            stock: 0,
            prix: row.prix,
            date_peremption: row.date_peremption,
            updated_at: t,
          });
        }
      }

      const newProductIds = productIds.filter((id) => !existing.has(id));
      const prices = await prixDesProduits(supabase, newProductIds);
      for (const line of lignes) {
        const productId = String(line.medicamentId);
        const current = existing.get(productId);
        stock.set(String(line.medicamentId), {
          pharmacy_id: String(pharmacieId),
          product_id: productId,
          stock: quantitePourStatut(line.statut, line.quantite),
          prix: current?.prix ?? prices.get(productId),
          date_peremption: current?.date_peremption ?? null,
          updated_at: t,
        });
      }
      if (stock.size) {
        const { error } = await supabase
          .from("pharmacy_stock")
          .upsert([...stock.values()], { onConflict: "pharmacy_id,product_id" });
        verifierErreur(error);
      }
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
        options: {
          data: { role: "pharmacien", pharmacy_registration: inscription },
          emailRedirectTo: `${window.location.origin}/pharmacien`,
        },
      });
      verifierErreur(error);
      if (!data.user) throw new Error("Supabase n'a pas retourné le compte créé.");
      if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        throw new Error("Un compte existe déjà avec cet e-mail.");
      }
      if (!data.session) return { confirmationRequired: true };
      const p = await profilPharmacie(data.user);
      if (!p) throw new Error("Le profil de la pharmacie n'a pas pu être créé.");
      return { confirmationRequired: false, pharmacy: p };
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
      const { data, error } = await getSupabase().auth.signUp({
        email,
        password: motDePasse,
        options: {
          data: {
            role: "patient",
            patient_registration: { nom: nom.trim(), tel, wilaya: wilaya || "", date: maintenant() },
          },
          emailRedirectTo: `${window.location.origin}/compte`,
        },
      });
      verifierErreur(error);
      if (!data.user) throw new Error("Supabase n'a pas retourné le compte créé.");
      if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        throw new Error("Un compte existe déjà avec cet e-mail.");
      }
      if (!data.session) return { confirmationRequired: true };
      const patient = patientDepuisUtilisateur(data.user);
      if (!patient) throw new Error("Le profil du patient n'a pas pu être créé.");
      return { confirmationRequired: false, patient };
    },
    async connexionPatient(email, motDePasse) {
      await pret();
      const normalizedEmail = email.trim().toLowerCase();
      if (normalizedEmail === "patient@saydaliti.test") {
        const demo = lire(K.comptesPatients, {})[normalizedEmail];
        if (demo && demo.hash === (await hash(motDePasse))) {
          localStorage.setItem(K.sessionPatient, demo.patientId);
          return lire(K.patients, []).find((p) => p.id === demo.patientId);
        }
      }

      const { data, error } = await getSupabase().auth.signInWithPassword({
        email: normalizedEmail,
        password: motDePasse,
      });
      verifierErreur(error);
      if (!data.user) throw new Error("E-mail ou mot de passe incorrect.");
      const patient = patientDepuisUtilisateur(data.user);
      if (!patient) {
        await getSupabase().auth.signOut();
        throw new Error("Aucun compte patient n'est associé à cet e-mail.");
      }
      return patient;
    },
    async deconnexionPatient() {
      localStorage.removeItem(K.sessionPatient);
      const { data, error } = await getSupabase().auth.getSession();
      verifierErreur(error);
      if (data.session?.user.user_metadata?.role === "patient") {
        const { error: signOutError } = await getSupabase().auth.signOut();
        verifierErreur(signOutError);
      }
    },
    async patientConnecte() {
      await pret();
      const { data, error } = await getSupabase().auth.getSession();
      verifierErreur(error);
      if (data.session) return patientDepuisUtilisateur(data.session.user);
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
        .on("postgres_changes", { event: "*", schema: "public", table: "pharmacy_stock" }, () => cb("stocks"))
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
      ecrire(K.demoPharmacies, ph);
    },
  };
})();
