// =====================================================================
//  SAYDALITI PRO — Espace pharmacien
//  Inscription / connexion, stock (+ import CSV), réservations (+ scan QR)
//  Données : db.js · Outils : commun.js
// =====================================================================

const STOCK_LABELS = {
  dispo: { label: "Disponible", cls: "ok" },
  limite: { label: "Limité", cls: "warn" },
  rupture: { label: "Rupture", cls: "ko" },
};
const SEUIL_LIMITE = 5; // quantité ≤ 5 → « limité » (import CSV)
const WILAYAS = [
  "Adrar", "Chlef", "Laghouat", "Oum El Bouaghi", "Batna", "Béjaïa", "Biskra", "Béchar", "Blida", "Bouira",
  "Tamanrasset", "Tébessa", "Tlemcen", "Tiaret", "Tizi Ouzou", "Alger", "Djelfa", "Jijel", "Sétif", "Saïda",
  "Skikda", "Sidi Bel Abbès", "Annaba", "Guelma", "Constantine", "Médéa", "Mostaganem", "M'Sila", "Mascara", "Ouargla",
  "Oran", "El Bayadh", "Illizi", "Bordj Bou Arréridj", "Boumerdès", "El Tarf", "Tindouf", "Tissemsilt", "El Oued", "Khenchela",
  "Souk Ahras", "Tipaza", "Mila", "Aïn Defla", "Naâma", "Aïn Témouchent", "Ghardaïa", "Relizane", "Timimoun", "Bordj Badji Mokhtar",
  "Ouled Djellal", "Béni Abbès", "In Salah", "In Guezzam", "Touggourt", "Djanet", "El M'Ghair", "El Meniaa",
];

const state = {
  me: null, // pharmacie connectée
  monStock: {}, // { medId: { statut, quantite, maj } }
  resas: [],
  tab: "resa",
  resaFilter: "todo",
  resaQuery: "",
  stockFilter: "all",
  stockQuery: "",
  flash: null,
};

const medById = (id) => MEDICINES.find((m) => m.id === id);
const fmtTel = telLocal;

function ajouterChampWilaya() {
  const fieldCommune = $("#s-ville").closest(".field");
  fieldCommune.querySelector("label").textContent = "Commune *";
  $("#s-quartier").closest(".field").querySelector("label").textContent = "Quartier";
  const field = document.createElement("div");
  field.className = "field";
  field.dataset.f = "wilaya";
  const label = document.createElement("label");
  label.htmlFor = "s-wilaya";
  label.textContent = "Wilaya *";
  const select = document.createElement("select");
  select.id = "s-wilaya";
  select.innerHTML = '<option value="">Choisir une wilaya…</option>';
  WILAYAS.forEach((wilaya, index) => select.add(new Option(`${String(index + 1).padStart(2, "0")} · ${wilaya}`, String(index + 1).padStart(2, "0"))));
  const error = document.createElement("div");
  error.className = "err";
  error.textContent = "Choisissez une wilaya.";
  field.append(label, select, error);
  $("#s-adresse").closest(".field").before(field);
  select.addEventListener("change", () => field.classList.remove("invalid"));
  $("#demo-fill")?.closest("p").remove();
}
ajouterChampWilaya();

// =====================================================================
//  CONNEXION / INSCRIPTION
// =====================================================================
function montrerAuth() {
  $("#auth").classList.remove("hidden");
  $("#dash").classList.add("hidden");
  $("#logout").classList.add("hidden");
}

function setAuthTab(t) {
  document.querySelectorAll("[data-auth]").forEach((b) => b.classList.toggle("active", b.dataset.auth === t));
  $("#login-form").classList.toggle("hidden", t !== "login");
  $("#signup-form").classList.toggle("hidden", t !== "signup");
  if (t === "signup") initSignupMap();
}
document.querySelectorAll("[data-auth]").forEach((b) => b.addEventListener("click", () => setAuthTab(b.dataset.auth)));

document.querySelectorAll("#auth input").forEach((i) =>
  i.addEventListener("input", () => i.closest(".field, .check")?.classList.remove("invalid"))
);

$("#login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("#login-btn");
  btn.disabled = true;
  try {
    const p = await DB.connexion($("#l-email").value, $("#l-mdp").value);
    $("#l-mdp").value = "";
    await ouvrirTableauDeBord(p);
    toast(`Bienvenue, ${esc(p.name)} 👋`);
  } catch (err) {
    $("#login-err").textContent = err.message;
    $('#login-form [data-f="mdp"]').classList.add("invalid");
  } finally {
    btn.disabled = false;
  }
});

// ---- La carte et ses outils sont rendus par PharmacyLocationMap (React Leaflet)
let signupPos = null, signupLocationPending = false;
function initSignupMap() {
  window.dispatchEvent(new Event("saydaliti:map-visible"));
}
window.addEventListener("saydaliti:location-change", (event) => {
  const { lat, lng } = event.detail;
  signupPos = [lat, lng];
  $('[data-f="position"]').classList.remove("invalid");
});
window.addEventListener("saydaliti:location-pending", (event) => {
  signupLocationPending = event.detail;
});
window.addEventListener("saydaliti:location-reset", () => {
  signupPos = null;
  signupLocationPending = false;
});

$("#signup-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const v = (id) => $(id).value.trim();
  const tel = telNettoye(v("#s-tel"));
  const email = v("#s-email").toLowerCase();
  const mdp = $("#s-mdp").value;
  const checks = {
    nom: v("#s-nom").length >= 3,
    autorisation: v("#s-auto").length >= 3,
    wilaya: !!v("#s-wilaya"),
    ville: v("#s-ville").length >= 2,
    adresse: v("#s-adresse").length >= 4,
    tel: TEL_DZ.test(tel),
    position: !!signupPos && !signupLocationPending,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email),
    mdp: mdp.length >= 8 && /\d/.test(mdp),
    mdp2: mdp === $("#s-mdp2").value && mdp.length > 0,
    cgu: $("#s-cgu").checked,
  };
  $("#s-email-err").textContent = "Entrez un e-mail valide.";
  for (const [k, ok] of Object.entries(checks)) document.querySelector(`#signup-form [data-f="${k}"]`)?.classList.toggle("invalid", !ok);
  const premier = Object.keys(checks).find((k) => !checks[k]);
  if (premier) {
    document.querySelector(`#signup-form [data-f="${premier}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  const btn = $("#signup-btn");
  btn.disabled = true;
  btn.textContent = "Création…";
  try {
    const resultat = await DB.inscription({
      email,
      motDePasse: mdp,
      pharmacie: {
        name: v("#s-nom"),
        autorisation: v("#s-auto"),
        wilaya_code: v("#s-wilaya"),
        ville: v("#s-ville"),
        quartier: v("#s-quartier"),
        address: v("#s-adresse"),
        phone: telInternational(tel),
        lat: signupPos[0],
        lng: signupPos[1],
        garde: $("#s-garde").checked,
      },
    });
    $("#signup-form").reset();
    window.dispatchEvent(new Event("saydaliti:location-reset"));
    if (resultat.confirmationRequired) {
      openModal(`
        <div class="modal-icon">✉️</div>
        <h2 class="modal-title">Confirmez votre adresse e-mail</h2>
        <p class="modal-sub">Votre inscription est enregistrée. Consultez votre boîte e-mail, cliquez sur le lien de confirmation, puis revenez vous connecter pour terminer l'inscription de votre pharmacie. Pensez à vérifier vos courriers indésirables.</p>
        <div class="modal-actions">
          <button class="btn" id="confirmation-login">J'ai compris, aller à la connexion</button>
        </div>`);
      $("#confirmation-login").onclick = () => {
        closeModal();
        setAuthTab("login");
      };
      return;
    }
    const p = resultat.pharmacy;
    await ouvrirTableauDeBord(p);
    setTab("stock");
    openModal(`
      <div class="modal-icon">🎉</div>
      <h2 class="modal-title">Bienvenue sur Saydaliti Pro</h2>
      <p class="modal-sub"><strong>${esc(p.name)}</strong> est inscrite. Dernière étape : indiquez votre stock pour que les patients vous trouvent.</p>
      <div class="modal-actions">
        <button class="btn" id="welcome-csv">⬆ Importer mon stock (fichier CSV)</button>
        <button class="btn ghost" id="welcome-later">Je le remplis à la main</button>
      </div>`);
    $("#welcome-csv").onclick = ouvrirImportCSV;
    $("#welcome-later").onclick = closeModal;
  } catch (err) {
    if (/e-mail/i.test(err.message)) {
      $("#s-email-err").textContent = err.message;
      $('#signup-form [data-f="email"]').classList.add("invalid");
    } else toast(esc(err.message), 5000);
  } finally {
    btn.disabled = false;
    btn.textContent = "Créer mon espace";
  }
});

$("#logout").addEventListener("click", async () => {
  await DB.deconnexion();
  state.me = null;
  montrerAuth();
  setAuthTab("login");
});

// =====================================================================
//  TABLEAU DE BORD
// =====================================================================
async function ouvrirTableauDeBord(p) {
  state.me = p;
  $("#auth").classList.add("hidden");
  $("#dash").classList.remove("hidden");
  $("#logout").classList.remove("hidden");
  await recharger();
}

async function recharger() {
  await chargerDonnees();
  state.me = PHARMACIES.find((p) => p.id === state.me.id) || state.me;
  state.monStock = (await DB.stocks())[state.me.id] || {};
  state.resas = (await DB.reservationsPharmacie(state.me.id))
    .map((r) => ({ ...r, statut: r.statut || "attente" }))
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  renderTout();
}

function renderTout() {
  renderHead();
  renderStats();
  renderReservations();
  renderStock();
  renderStatsTab();
}

function renderHead() {
  const p = state.me;
  $("#ph-name").textContent = p.name;
  $("#ph-info").textContent = `${p.address}, ${p.quartier}, ${p.ville} · ${fmtTel(p.phone)}`;
  const iso = STOCK_MAJ[p.id];
  $("#ph-maj").textContent = iso ? `✓ Stock mis à jour le ${new Date(iso).toLocaleDateString("fr-FR")} à ${heure(iso)}` : "⚠ Stock pas encore renseigné : les patients ne voient pas encore vos médicaments";
  $("#ph-maj").classList.toggle("warn-txt", !iso);
  $("#garde-toggle").checked = !!p.garde;
}

const statutDe = (medId) => state.monStock[medId]?.statut || null;

function renderStats() {
  const n = { dispo: 0, limite: 0, rupture: 0, none: 0 };
  MEDICINES.forEach((m) => n[statutDe(m.id) || "none"]++);
  const aTraiter = state.resas.filter((r) => r.statut === "attente").length;
  const pretes = state.resas.filter((r) => r.statut === "prete").length;
  $("#stats").innerHTML = `
    <div class="stat"><span class="stat-num">${aTraiter}</span><span class="stat-lbl">Réservations à préparer</span></div>
    <div class="stat"><span class="stat-num">${pretes}</span><span class="stat-lbl">Prêtes, en attente du client</span></div>
    <button class="stat stat-btn ko" data-go="rupture"><span class="stat-num">${n.rupture}</span><span class="stat-lbl">En rupture</span></button>
    <button class="stat stat-btn warn" data-go="${n.none ? "none" : "limite"}"><span class="stat-num">${n.none || n.limite}</span><span class="stat-lbl">${n.none ? "Non renseignés" : "En stock limité"}</span></button>`;
  document.querySelectorAll("[data-go]").forEach((b) =>
    b.addEventListener("click", () => {
      setTab("stock");
      setStockFilter(b.dataset.go);
    })
  );
  $("#resa-count").textContent = aTraiter + pretes || "";
}

$("#garde-toggle").addEventListener("change", async (e) => {
  await DB.majPharmacie(state.me.id, { garde: e.target.checked });
  state.me.garde = e.target.checked;
  toast(e.target.checked ? "🌙 Vous apparaissez comme <strong>pharmacie de garde</strong> dans l'app." : "Vous n'apparaissez plus comme pharmacie de garde.");
});

function setTab(t) {
  state.tab = t;
  document.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === t));
  for (const x of ["resa", "stock", "stats", "profil"]) $(`#tab-${x}`).classList.toggle("hidden", t !== x);
  if (t === "stats") renderStatsTab();
  if (t === "profil") renderProfil();
}
document.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => setTab(b.dataset.tab)));

// =====================================================================
//  RÉSERVATIONS
// =====================================================================
function renderReservations() {
  const q = norm(state.resaQuery).replace(/\s/g, "");
  let list = state.resas;
  if (state.resaFilter === "todo") list = list.filter((r) => r.statut === "attente" || r.statut === "prete");
  if (q) list = list.filter((r) => norm(r.code + r.nom + r.tel).replace(/\s/g, "").includes(q));

  if (!list.length) {
    $("#resa-list").innerHTML = `<li class="empty">${
      q
        ? "Aucune réservation ne correspond."
        : state.resaFilter === "todo"
        ? "🎉 Aucune réservation à traiter pour le moment.<br><span class='small'>Les nouvelles réservations de l'app client apparaissent ici en direct.</span>"
        : "Aucune réservation pour le moment."
    }</li>`;
    return;
  }

  $("#resa-list").innerHTML = list
    .map((r) => {
      const med = medById(r.medicamentId);
      const st = RESA_STATUTS[r.statut];
      const stock = statutDe(r.medicamentId);
      const fini = r.statut === "retiree" || r.statut === "annulee";
      return `
      <li class="resa ${fini ? "done" : ""}" data-id="${esc(r.id)}">
        <div class="resa-top">
          <span class="resa-code">${esc(r.code)}</span>
          <span class="badge ${st.cls}">${st.label}</span>
        </div>
        <div class="resa-med"><strong>${r.quantite} × ${esc(med?.name || r.medicamentId)}</strong>
          ${!fini && stock && stock !== "dispo" ? `<span class="badge ${STOCK_LABELS[stock].cls}">Stock : ${STOCK_LABELS[stock].label}</span>` : ""}
        </div>
        <div class="resa-meta">
          <span>👤 ${esc(r.nom)}</span>
          <a href="tel:${esc(r.tel)}">📞 ${esc(r.tel)}</a>
          <span>🕒 Réservé à ${heure(r.date)} · passage dans ${esc(r.passage)}</span>
          ${r.ordonnance ? `<span class="badge night">Ordonnance</span>` : ""}
          ${r.statut === "retiree" && r.majStatut ? `<span>📦 Remis à ${heure(r.majStatut)}</span>` : ""}
        </div>
        ${r.note ? `<div class="resa-note">💬 ${esc(r.note)}</div>` : ""}
        ${
          fini
            ? ""
            : `<div class="resa-actions">
                ${r.statut === "attente" ? `<button class="btn" data-act="prete">✓ Marquer prête</button>` : `<button class="btn" data-act="scan">📷 Scanner le QR pour remettre</button>`}
                <button class="btn ghost" data-act="annulee">Annuler</button>
              </div>`
        }
      </li>`;
    })
    .join("");

  document.querySelectorAll(".resa [data-act]").forEach((b) =>
    b.addEventListener("click", () => {
      const id = b.closest(".resa").dataset.id;
      if (b.dataset.act === "scan") return ouvrirScanner();
      changerStatut(id, b.dataset.act);
    })
  );
}

async function changerStatut(id, statut) {
  const r = state.resas.find((x) => x.id === id);
  if (statut === "annulee" && !confirm(`Annuler la réservation ${r?.code} ? Le client sera prévenu.`)) return;
  await DB.majReservation(id, statut);
  await recharger();
  const msg = {
    prete: `✅ <strong>${esc(r.code)}</strong> est prête. Le client est prévenu dans l'app.`,
    retiree: `📦 <strong>${esc(r.code)}</strong> remise au client.`,
    annulee: `Réservation <strong>${esc(r.code)}</strong> annulée.`,
  };
  toast(msg[statut]);
}

$("#resa-search").addEventListener("input", (e) => {
  state.resaQuery = e.target.value;
  renderReservations();
});
document.querySelectorAll("#resa-filter .seg").forEach((b) =>
  b.addEventListener("click", () => {
    state.resaFilter = b.dataset.f;
    document.querySelectorAll("#resa-filter .seg").forEach((x) => x.classList.toggle("active", x === b));
    renderReservations();
  })
);

// =====================================================================
//  SCAN DU QR CODE DE RETRAIT
// =====================================================================
let scanStream = null, scanRaf = null;
function arreterCamera() {
  cancelAnimationFrame(scanRaf);
  scanStream?.getTracks().forEach((t) => t.stop());
  scanStream = null;
}

async function ouvrirScanner() {
  openModal(
    `
    <h2 class="modal-title">Scanner le QR de retrait</h2>
    <p class="modal-sub">Le client montre le QR code de sa réservation. Placez-le dans le cadre.</p>
    <div class="scan-box">
      <video id="scan-video" playsinline muted></video>
      <div class="scan-frame"></div>
      <div id="scan-msg" class="scan-msg">Ouverture de la caméra…</div>
    </div>
    <div class="scan-alt">
      <button class="btn ghost" id="scan-photo">🖼 Importer une photo du QR</button>
      <form id="scan-code-form" class="scan-code">
        <input id="scan-code" placeholder="ou tapez le code : SAY-XXXXXX" autocomplete="off" />
        <button class="btn" type="submit">Vérifier</button>
      </form>
    </div>`,
    { onClose: arreterCamera }
  );
  $("#scan-photo").onclick = () => $("#qr-photo-input").click();
  $("#scan-code-form").onsubmit = async (e) => {
    e.preventDefault();
    const code = $("#scan-code").value.trim();
    if (!code) return;
    const r = await DB.reservationParCode(state.me.id, code);
    if (!r) return toast(`Aucune réservation <strong>${esc(code.toUpperCase())}</strong> dans votre pharmacie.`, 5000);
    arreterCamera();
    verifierReservation(r);
  };

  const video = $("#scan-video");
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("no-camera");
    scanStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
    if ($("#modal").classList.contains("hidden")) return arreterCamera();
    video.srcObject = scanStream;
    await video.play();
    $("#scan-msg").textContent = "Recherche d'un QR code…";
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const boucle = () => {
      if (!scanStream) return;
      if (video.readyState >= 2 && video.videoWidth) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0);
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const res = typeof jsQR !== "undefined" && jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });
        if (res?.data) {
          arreterCamera();
          return traiterQR(res.data);
        }
      }
      scanRaf = requestAnimationFrame(boucle);
    };
    boucle();
  } catch {
    $("#scan-msg").innerHTML = "📷 Caméra indisponible ou refusée.<br>Importez une photo du QR ou tapez le code.";
    $(".scan-box").classList.add("off");
  }
}
$("#scan-btn").addEventListener("click", ouvrirScanner);

$("#qr-photo-input").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => {
    const k = Math.min(1, 1600 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * k);
    c.height = Math.round(img.height * k);
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    const data = ctx.getImageData(0, 0, c.width, c.height);
    const res = typeof jsQR !== "undefined" && jsQR(data.data, data.width, data.height);
    if (!res?.data) return toast("Aucun QR code lisible sur cette photo. Essayez une photo plus nette.", 5000);
    arreterCamera();
    traiterQR(res.data);
  };
  img.onerror = () => toast("Image illisible.");
  img.src = url;
});

async function traiterQR(texte) {
  const info = lireContenuQR(texte);
  if (!info) {
    return openModal(`
      <div class="modal-icon ko-bg">✕</div>
      <h2 class="modal-title">QR code non reconnu</h2>
      <p class="modal-sub">Ce QR code ne vient pas de Saydaliti.</p>
      <div class="modal-actions"><button class="btn" id="rescan">Scanner un autre QR</button></div>`);
  }
  const r = await DB.reservation(info.id);
  if (!r || r.code !== info.code) {
    return openModal(`
      <div class="modal-icon ko-bg">✕</div>
      <h2 class="modal-title">Réservation introuvable</h2>
      <p class="modal-sub">Le code ${esc(info.code)} ne correspond à aucune réservation valide.</p>
      <div class="modal-actions"><button class="btn" id="rescan">Scanner un autre QR</button></div>`);
  }
  verifierReservation(r);
}
document.addEventListener("click", (e) => e.target.id === "rescan" && ouvrirScanner());

function verifierReservation(r) {
  const med = medById(r.medicamentId);
  if (r.pharmacieId !== state.me.id) {
    const autre = PHARMACIES.find((p) => p.id === r.pharmacieId);
    return openModal(`
      <div class="modal-icon ko-bg">⚠</div>
      <h2 class="modal-title">Autre pharmacie</h2>
      <p class="modal-sub">La réservation <strong>${esc(r.code)}</strong> a été faite chez <strong>${esc(autre?.name || "une autre pharmacie")}</strong>${autre ? ` (${esc(autre.ville)})` : ""}, pas chez vous.</p>
      <div class="modal-actions"><button class="btn" id="rescan">Scanner un autre QR</button><button class="btn ghost" id="v-close">Fermer</button></div>`);
  }
  const st = RESA_STATUTS[r.statut || "attente"];
  const ok = r.statut === "attente" || r.statut === "prete";
  openModal(`
    <div class="modal-icon ${ok ? "" : "ko-bg"}">${ok ? "✓" : "⚠"}</div>
    <h2 class="modal-title">${ok ? "Réservation valide" : r.statut === "retiree" ? "Déjà remise" : "Réservation annulée"}</h2>
    <p class="modal-sub">${
      ok ? "Vérifiez l'identité du client puis remettez le médicament." : r.statut === "retiree" ? `Ce médicament a déjà été remis${r.majStatut ? ` le ${new Date(r.majStatut).toLocaleDateString("fr-FR")} à ${heure(r.majStatut)}` : ""}. Ne le remettez pas une deuxième fois.` : "Cette réservation a été annulée."
    }</p>
    <div class="recap">
      <div class="resa-top"><span class="resa-code">${esc(r.code)}</span><span class="badge ${st.cls}">${st.label}</span></div>
      <strong>${r.quantite} × ${esc(med?.name || r.medicamentId)}</strong>
      <span>👤 ${esc(r.nom)} · 📞 ${esc(r.tel)}</span>
      ${r.ordonnance ? `<span class="badge night" style="align-self:flex-start">Ordonnance à vérifier</span>` : ""}
      ${r.note ? `<span>💬 ${esc(r.note)}</span>` : ""}
    </div>
    <div class="modal-actions">
      ${ok ? `<button class="btn big" id="v-remettre">📦 Confirmer la remise au client</button>` : ""}
      <button class="btn ghost" id="v-close">Fermer</button>
    </div>`);
  $("#v-remettre") && ($("#v-remettre").onclick = async () => {
    closeModal();
    await changerStatut(r.id, "retiree");
  });
}
document.addEventListener("click", (e) => e.target.id === "v-close" && closeModal());

// =====================================================================
//  STOCK
// =====================================================================
function renderStock() {
  const q = norm(state.stockQuery);
  const ordre = { none: 0, rupture: 1, limite: 2, dispo: 3 };
  let list = MEDICINES.filter((m) => state.stockFilter === "all" || (statutDe(m.id) || "none") === state.stockFilter);
  if (q) list = list.filter((m) => norm(m.name + " " + m.molecule).includes(q));
  list.sort((a, b) => ordre[statutDe(a.id) || "none"] - ordre[statutDe(b.id) || "none"] || a.name.localeCompare(b.name));

  if (!list.length) {
    $("#stock-list").innerHTML = `<li class="empty">Aucun médicament ne correspond.</li>`;
    return;
  }
  $("#stock-list").innerHTML = list
    .map((m) => {
      const s = statutDe(m.id);
      const qte = state.monStock[m.id]?.quantite;
      return `
      <li class="stock-row ${state.flash === m.id ? "flash" : ""} ${s ? "" : "unset"}" data-id="${esc(m.id)}">
        <div class="stock-info">
          <div class="stock-name"><button class="link-name" data-fiche="${esc(m.id)}" title="Fiche du médicament">${esc(m.name)}</button> ${m.generique ? `<span class="tag">Générique</span>` : ""} ${qte != null ? `<span class="qte">${qte} en stock</span>` : ""}</div>
          <div class="stock-mol">${esc(m.molecule)} · ${esc(m.form)}</div>
        </div>
        <div class="stock-seg" role="radiogroup" aria-label="Stock de ${esc(m.name)}">
          ${Object.entries(STOCK_LABELS)
            .map(([k, v]) => `<button class="${v.cls} ${s === k ? "on" : ""}" data-s="${k}" role="radio" aria-checked="${s === k}">${v.label}</button>`)
            .join("")}
        </div>
      </li>`;
    })
    .join("");
  state.flash = null;
  document.querySelectorAll("[data-fiche]").forEach((b) => b.addEventListener("click", () => ouvrirFiche(b.dataset.fiche)));

  document.querySelectorAll(".stock-seg button").forEach((b) =>
    b.addEventListener("click", async () => {
      const medId = b.closest(".stock-row").dataset.id;
      if (statutDe(medId) === b.dataset.s) return;
      await DB.majStock(state.me.id, medId, b.dataset.s);
      state.flash = medId;
      await recharger();
      toast(`<strong>${esc(medById(medId).name)}</strong> : ${STOCK_LABELS[b.dataset.s].label.toLowerCase()}. Visible tout de suite par les patients.`);
    })
  );
}

function setStockFilter(f) {
  state.stockFilter = f;
  document.querySelectorAll("#stock-filter .seg").forEach((x) => x.classList.toggle("active", x.dataset.f === f));
  renderStock();
}
document.querySelectorAll("#stock-filter .seg").forEach((b) => b.addEventListener("click", () => setStockFilter(b.dataset.f)));
$("#stock-search").addEventListener("input", (e) => {
  state.stockQuery = e.target.value;
  renderStock();
});

// =====================================================================
//  IMPORT CSV DU STOCK
// =====================================================================
function parseCSV(texte) {
  texte = texte.replace(/^﻿/, "");
  const premiere = texte.split(/\r?\n/)[0] || "";
  const compte = (c) => premiere.split(c).length - 1;
  const sep = [";", ",", "\t"].sort((a, b) => compte(b) - compte(a))[0];
  const lignes = [];
  let ligne = [], champ = "", guillemets = false;
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i];
    if (guillemets) {
      if (c === '"' && texte[i + 1] === '"') (champ += '"'), i++;
      else if (c === '"') guillemets = false;
      else champ += c;
    } else if (c === '"') guillemets = true;
    else if (c === sep) ligne.push(champ), (champ = "");
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && texte[i + 1] === "\n") i++;
      ligne.push(champ), lignes.push(ligne), (ligne = []), (champ = "");
    } else champ += c;
  }
  if (champ || ligne.length) ligne.push(champ), lignes.push(ligne);
  return lignes.map((l) => l.map((x) => x.trim())).filter((l) => l.some((x) => x));
}

const COLONNES = {
  id: ["id", "code", "medicament_id", "code_medicament", "cip"],
  nom: ["medicament", "nom", "name", "produit", "designation", "libelle", "article", "medicaments"],
  molecule: ["molecule", "dci", "principe actif", "principe_actif"],
  forme: ["forme", "form", "presentation"],
  quantite: ["quantite", "qte", "qty", "stock", "quantity"],
  statut: ["statut", "status", "etat", "disponibilite", "dispo"],
};

function statutDepuis(valeurStatut, valeurQte) {
  const q = valeurQte != null && valeurQte !== "" ? Number(String(valeurQte).replace(",", ".")) : NaN;
  if (!isNaN(q)) return { statut: q <= 0 ? "rupture" : q <= SEUIL_LIMITE ? "limite" : "dispo", quantite: Math.round(q) };
  const s = norm(valeurStatut).trim();
  if (!s) return null;
  if (/^(dispo|disponible|oui|yes|en stock|ok|1|vrai|true)/.test(s)) return { statut: "dispo", quantite: null };
  if (/^(limite|faible|bas|low|peu)/.test(s)) return { statut: "limite", quantite: null };
  if (/^(rupture|non|no|0|epuise|indisponible|out|faux|false)/.test(s)) return { statut: "rupture", quantite: null };
  return null;
}

const slug = (t) => norm(t).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

// Analyse le fichier : chaque ligne → médicament reconnu / nouveau / ignoré
function analyserCSV(texte) {
  const rows = parseCSV(texte);
  if (!rows.length) return { erreur: "Le fichier est vide." };
  const entete = rows[0].map((h) => norm(h).replace(/[^a-z_ ]/g, "").trim());
  const idx = {};
  for (const [cle, noms] of Object.entries(COLONNES)) idx[cle] = entete.findIndex((h) => noms.includes(h));
  const aEntete = idx.nom >= 0 || idx.id >= 0;
  if (!aEntete) Object.assign(idx, { nom: 0, quantite: 1, statut: 1, id: -1, molecule: -1, forme: -1 }); // sans en-tête : nom ; quantité/statut
  if (idx.quantite < 0 && idx.statut < 0) return { erreur: "Colonne « quantite » ou « statut » introuvable. Téléchargez le modèle pour voir le format." };

  const catalogue = [...MEDICINES];
  const lignes = [];
  for (const r of rows.slice(aEntete ? 1 : 0)) {
    const nom = idx.nom >= 0 ? r[idx.nom] || "" : "";
    const id = idx.id >= 0 ? r[idx.id] || "" : "";
    const molecule = idx.molecule >= 0 ? r[idx.molecule] || "" : "";
    const st = statutDepuis(idx.statut >= 0 ? r[idx.statut] : "", idx.quantite >= 0 ? r[idx.quantite] : null);
    if (!nom && !id) continue;
    if (!st) {
      lignes.push({ source: nom || id, etat: "ignore", raison: "quantité ou statut manquant" });
      continue;
    }
    let med = (id && catalogue.find((m) => m.id === id)) || trouverDansCatalogue(nom || id, molecule, catalogue);
    let nouveau = false;
    if (!med) {
      if (!nom) {
        lignes.push({ source: id, etat: "ignore", raison: "code inconnu et pas de nom" });
        continue;
      }
      med = { id: slug(nom), name: nom, molecule: molecule || "—", form: (idx.forme >= 0 && r[idx.forme]) || "—", generique: false };
      if (!catalogue.some((m) => m.id === med.id)) catalogue.push(med);
      nouveau = true;
    }
    lignes.push({ source: nom || id, med, nouveau, etat: nouveau ? "nouveau" : "ok", ...st });
  }
  // une seule ligne par médicament (la dernière gagne)
  const parMed = new Map();
  for (const l of lignes) if (l.med) parMed.set(l.med.id, l);
  return { lignes, aImporter: [...parMed.values()] };
}

function telechargerModele() {
  const lignes = ["medicament;molecule;quantite"];
  for (const m of [...MEDICINES].sort((a, b) => a.name.localeCompare(b.name))) {
    const q = state.monStock[m.id]?.quantite ?? (statutDe(m.id) === "rupture" ? 0 : statutDe(m.id) === "limite" ? 3 : statutDe(m.id) === "dispo" ? 20 : "");
    lignes.push([m.name, m.molecule, q].map((x) => (/[;"\n]/.test(String(x)) ? `"${String(x).replace(/"/g, '""')}"` : x)).join(";"));
  }
  const blob = new Blob(["﻿" + lignes.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "saydaliti-stock-modele.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function ouvrirImportCSV() {
  openModal(
    `
    <h2 class="modal-title">Importer mon stock</h2>
    <p class="modal-sub">Exportez le stock depuis votre logiciel de pharmacie (ou Excel) en CSV, puis déposez le fichier ici. Pas besoin de tout ressaisir.</p>
    <label class="drop" id="drop">
      <span class="drop-ico">⬆</span>
      <strong>Déposez votre fichier CSV ici</strong>
      <span class="small muted">ou cliquez pour le choisir</span>
    </label>
    <div class="csv-help">
      <strong>Format accepté</strong> (séparateur <code>;</code> ou <code>,</code>) :
      <pre>medicament;quantite
Doliprane 1000 mg;24
Augmentin 1 g;0
Ventoline 100 µg;3</pre>
      <span class="small muted">Une colonne <code>statut</code> (dispo / limité / rupture) marche aussi. Quantité 0 = rupture, 1 à ${SEUIL_LIMITE} = limité, plus = disponible. Les médicaments inconnus sont ajoutés au catalogue.</span>
    </div>
    <div class="modal-actions">
      <button class="btn ghost" id="csv-modele">⬇ Télécharger le modèle (avec tout le catalogue)</button>
    </div>`,
    { large: true }
  );
  const drop = $("#drop");
  drop.onclick = (e) => {
    e.preventDefault();
    $("#csv-input").click();
  };
  drop.ondragover = (e) => {
    e.preventDefault();
    drop.classList.add("over");
  };
  drop.ondragleave = () => drop.classList.remove("over");
  drop.ondrop = (e) => {
    e.preventDefault();
    drop.classList.remove("over");
    const f = e.dataTransfer.files[0];
    if (f) lireFichierCSV(f);
  };
  $("#csv-modele").onclick = telechargerModele;
}
$("#csv-btn").addEventListener("click", ouvrirImportCSV);
$("#csv-input").addEventListener("change", (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (f) lireFichierCSV(f);
});

async function lireFichierCSV(file) {
  if (file.size > 5 * 1024 * 1024) return toast("Fichier trop gros (5 Mo maximum).");
  let texte = await file.text();
  if (texte.includes("�")) {
    // fichier Excel enregistré en Windows-1252 (accents illisibles en UTF-8)
    texte = new TextDecoder("windows-1252").decode(await file.arrayBuffer());
  }
  const res = analyserCSV(texte);
  if (res.erreur) return toast(esc(res.erreur), 6000);
  apercuCSV(file.name, res);
}

function apercuCSV(nomFichier, { lignes, aImporter }) {
  const nb = (e) => lignes.filter((l) => l.etat === e).length;
  const badge = (l) =>
    l.etat === "ignore"
      ? `<span class="badge muted">Ignorée</span>`
      : `<span class="badge ${STOCK_LABELS[l.statut].cls}">${STOCK_LABELS[l.statut].label}${l.quantite != null ? ` · ${l.quantite}` : ""}</span>`;
  openModal(
    `
    <h2 class="modal-title">Vérifier l'import</h2>
    <p class="modal-sub">📄 ${esc(nomFichier)} · ${lignes.length} ligne${lignes.length > 1 ? "s" : ""}</p>
    <div class="csv-sum">
      <span class="badge ok">${nb("ok")} reconnus</span>
      <span class="badge night">${nb("nouveau")} nouveaux</span>
      ${nb("ignore") ? `<span class="badge muted">${nb("ignore")} ignorées</span>` : ""}
    </div>
    <div class="csv-table-wrap">
      <table class="csv-table">
        <thead><tr><th>Dans le fichier</th><th>Médicament Saydaliti</th><th>Stock</th></tr></thead>
        <tbody>${lignes
          .map(
            (l) => `<tr class="${l.etat}">
              <td>${esc(l.source)}</td>
              <td>${l.med ? `${esc(l.med.name)}${l.nouveau ? ` <span class="tag">Nouveau</span>` : ""}` : `<span class="muted small">${esc(l.raison)}</span>`}</td>
              <td>${badge(l)}</td></tr>`
          )
          .join("")}</tbody>
      </table>
    </div>
    <label class="check" style="margin-top:12px"><input type="checkbox" id="csv-absents" /> <span>Les médicaments <strong>absents du fichier</strong> passent en rupture</span></label>
    <div class="modal-actions">
      <button class="btn big" id="csv-go" ${aImporter.length ? "" : "disabled"}>Importer ${aImporter.length} médicament${aImporter.length > 1 ? "s" : ""}</button>
      <button class="btn ghost" id="csv-back">Choisir un autre fichier</button>
    </div>`,
    { large: true }
  );
  $("#csv-back").onclick = ouvrirImportCSV;
  $("#csv-go").onclick = async () => {
    $("#csv-go").disabled = true;
    $("#csv-go").textContent = "Import…";
    const nouveaux = aImporter.filter((l) => l.nouveau).map((l) => l.med);
    if (nouveaux.length) await DB.ajouterMedicaments(nouveaux);
    const n = await DB.importerStock(
      state.me.id,
      aImporter.map((l) => ({ medicamentId: l.med.id, statut: l.statut, quantite: l.quantite })),
      { absentsEnRupture: $("#csv-absents").checked }
    );
    closeModal();
    await recharger();
    setTab("stock");
    setStockFilter("all");
    toast(`✅ Stock importé : <strong>${n}</strong> médicament${n > 1 ? "s" : ""} mis à jour${nouveaux.length ? `, ${nouveaux.length} ajouté${nouveaux.length > 1 ? "s" : ""} au catalogue` : ""}.`, 5000);
  };
}

// =====================================================================
//  FICHE MÉDICAMENT (+ équivalents + confrères qui l'ont, pour réorienter)
// =====================================================================
function distKm(a, b) {
  const R = 6371, t = Math.PI / 180;
  const x = Math.sin(((b[0] - a[0]) * t) / 2) ** 2 + Math.cos(a[0] * t) * Math.cos(b[0] * t) * Math.sin(((b[1] - a[1]) * t) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
const fmtDist = (d) => (d < 1 ? `${Math.round(d * 1000)} m` : `${d.toFixed(1).replace(".", ",")} km`);

function ouvrirFiche(medId) {
  const m = medById(medId);
  if (!m) return;
  const s = statutDe(m.id);
  const equivalents = MEDICINES.filter((x) => x.molecule === m.molecule && x.id !== m.id);
  const confreres = PHARMACIES.filter((p) => p.id !== state.me.id && ["dispo", "limite"].includes(STOCK[p.id]?.[m.id]))
    .map((p) => ({ ...p, d: distKm([state.me.lat, state.me.lng], [p.lat, p.lng]) }))
    .filter((p) => p.d <= 30)
    .sort((a, b) => a.d - b.d)
    .slice(0, 5);
  openModal(
    `
    <h2 class="modal-title">${esc(m.name)}</h2>
    <p class="modal-sub">${esc(m.molecule)} · ${esc(m.form)}${m.generique ? " · générique" : ""}</p>
    <div class="fiche-badges">
      ${m.classe ? `<span class="badge night">${esc(m.classe)}</span>` : ""}
      ${m.ordonnance ? `<span class="badge warn">Ordonnance obligatoire</span>` : m.classe ? `<span class="badge ok">Sans ordonnance</span>` : ""}
      <span class="badge ${s ? STOCK_LABELS[s].cls : "muted"}">Chez vous : ${s ? STOCK_LABELS[s].label : "non renseigné"}</span>
    </div>
    ${m.conseil ? `<div class="fiche-conseil">💡 <strong>Conseil à donner au patient :</strong> ${esc(m.conseil)}</div>` : ""}
    <h3 class="fiche-h">Équivalents (même molécule)</h3>
    ${
      equivalents.length
        ? `<ul class="fiche-list">${equivalents
            .map((e) => {
              const se = statutDe(e.id);
              return `<li><button class="link-name" data-fiche="${esc(e.id)}">${esc(e.name)}</button> ${e.generique ? '<span class="tag">Générique</span>' : ""}
                <span class="badge ${se ? STOCK_LABELS[se].cls : "muted"}">${se ? STOCK_LABELS[se].label : "non renseigné"}</span></li>`;
            })
            .join("")}</ul>`
        : `<p class="muted small">Aucun équivalent dans le catalogue.</p>`
    }
    <h3 class="fiche-h">Confrères qui l'ont (≤ 30 km)</h3>
    <p class="muted small" style="margin:-4px 0 8px">Pour réorienter un patient quand vous êtes en rupture.</p>
    ${
      confreres.length
        ? `<ul class="fiche-list">${confreres
            .map((p) => `<li><span><strong>${esc(p.name)}</strong> · ${esc(p.quartier)}, ${esc(p.ville)} · ${fmtDist(p.d)}</span>
              <a class="btn ghost small-btn" href="tel:${esc(p.phone)}">📞 ${esc(telLocal(p.phone))}</a></li>`)
            .join("")}</ul>`
        : `<p class="muted small">Aucun confrère à moins de 30 km ne l'a déclaré en stock.</p>`
    }
    <p class="note">Informations indicatives, sans posologie : la notice et le prescripteur font foi.</p>
    <div class="modal-actions"><button class="btn ghost" id="fiche-close">Fermer</button></div>`,
    { large: true }
  );
  $("#fiche-close").onclick = closeModal;
  document.querySelectorAll("#modal-card [data-fiche]").forEach((b) => b.addEventListener("click", () => ouvrirFiche(b.dataset.fiche)));
}

// =====================================================================
//  STATISTIQUES : demandes manquées, réservations, top, avis
// =====================================================================
async function renderStatsTab() {
  if (!state.me) return;
  const me = state.me;

  // 1) Demandes manquées : cherché près de moi, mais pas en stock chez moi
  const recherches = await DB.recherchesAutour(me.lat, me.lng, 15, 7);
  const parMed = {};
  for (const r of recherches) parMed[r.medicamentId] = (parMed[r.medicamentId] || 0) + 1;
  const manques = Object.entries(parMed)
    .filter(([id]) => !["dispo", "limite"].includes(statutDe(id)) && medById(id))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  $("#manque-count").textContent = manques.length || "";
  const max = Math.max(1, ...manques.map((x) => x[1]));
  $("#manques").innerHTML = manques.length
    ? manques
        .map(([id, n]) => {
          const s = statutDe(id);
          return `<li>
            <div class="hbar-top"><button class="link-name" data-fiche="${esc(id)}">${esc(medById(id).name)}</button>
              <span class="hbar-val">${n} recherche${n > 1 ? "s" : ""}</span></div>
            <div class="hbar"><span style="width:${(n / max) * 100}%"></span></div>
            <div class="hbar-foot"><span class="badge ${s ? STOCK_LABELS[s].cls : "muted"}">Chez vous : ${s ? STOCK_LABELS[s].label : "non renseigné"}</span>
              <button class="link-btn" data-dispo="${esc(id)}">Je l'ai en stock →</button></div>
          </li>`;
        })
        .join("")
    : `<li class="empty">🎉 Aucune demande manquée : vous avez tout ce que les patients cherchent autour de vous.</li>`;
  document.querySelectorAll("#manques [data-fiche]").forEach((b) => b.addEventListener("click", () => ouvrirFiche(b.dataset.fiche)));
  document.querySelectorAll("#manques [data-dispo]").forEach((b) =>
    b.addEventListener("click", async () => {
      await DB.majStock(me.id, b.dataset.dispo, "dispo");
      await recharger();
      toast(`<strong>${esc(medById(b.dataset.dispo).name)}</strong> est maintenant visible comme disponible.`);
    })
  );

  // 2) Réservations par jour (7 derniers jours)
  const jours = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (6 - i));
    return d;
  });
  const parJour = jours.map((d) => {
    const fin = new Date(d.getTime() + 86400000);
    return state.resas.filter((r) => new Date(r.date) >= d && new Date(r.date) < fin).length;
  });
  const total = parJour.reduce((a, b) => a + b, 0);
  const retirees = state.resas.filter((r) => r.statut === "retiree").length;
  $("#resa-total").textContent = `${total} réservation${total > 1 ? "s" : ""} cette semaine · ${retirees} remise${retirees > 1 ? "s" : ""} au total`;
  const maxJ = Math.max(1, ...parJour);
  const lbl = (d) => d.toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", "");
  $("#chart-resa").setAttribute("aria-label", `Réservations par jour : ${jours.map((d, i) => `${lbl(d)} ${parJour[i]}`).join(", ")}`);
  $("#chart-resa").innerHTML = `
    <div class="vchart-bars">${jours
      .map((d, i) => `<div class="vcol" tabindex="0">
          <span class="vtip">${d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "short" })} : <strong>${parJour[i]}</strong></span>
          <span class="vbar ${parJour[i] ? "" : "zero"}" style="height:${(parJour[i] / maxJ) * 100}%"></span>
        </div>`)
      .join("")}</div>
    <div class="vchart-axis">${jours.map((d) => `<span>${lbl(d)}</span>`).join("")}</div>`;
  $("#chart-resa-table").innerHTML = `<tr><th>Jour</th><th>Réservations</th></tr>${jours
    .map((d, i) => `<tr><td>${d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "short" })}</td><td>${parJour[i]}</td></tr>`)
    .join("")}`;

  // 3) Les plus réservés
  const top = {};
  for (const r of state.resas) top[r.medicamentId] = (top[r.medicamentId] || 0) + r.quantite;
  const topL = Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxT = Math.max(1, ...topL.map((x) => x[1]));
  $("#top-resa").innerHTML = topL.length
    ? topL
        .map(([id, n]) => `<li><div class="hbar-top"><span>${esc(medById(id)?.name || id)}</span><span class="hbar-val">${n} boîte${n > 1 ? "s" : ""}</span></div>
          <div class="hbar"><span style="width:${(n / maxT) * 100}%"></span></div></li>`)
        .join("")
    : `<li class="empty">Pas encore de réservation.</li>`;

  // 4) Avis
  const avis = (await DB.avis(me.id)).sort((a, b) => new Date(b.date) - new Date(a.date));
  const r = resumeAvis(avis);
  $("#avis-resume").innerHTML = r.nombre
    ? `<span class="stars">${etoiles(r.moyenne)}</span> <strong>${fmtNote(r.moyenne)}</strong> / 5 · ${r.nombre} avis`
    : "Pas encore d'avis. Les patients peuvent noter votre pharmacie après un retrait.";
  $("#avis-list").innerHTML = avis
    .slice(0, 12)
    .map((a) => `<li><div class="avis-top"><span class="stars">${etoiles(a.note)}</span><span class="muted small">${esc(a.auteur || "Patient")} · ${new Date(a.date).toLocaleDateString("fr-FR")}</span></div>
      ${a.commentaire ? `<p>${esc(a.commentaire)}</p>` : ""}</li>`)
    .join("");
}

// =====================================================================
//  MA PHARMACIE : profil public (horaires, services, WhatsApp, annonce)
// =====================================================================
function renderProfil() {
  const p = state.me;
  $("#p-ouv").value = p.ouverture || "08:30";
  $("#p-ferm").value = p.fermeture || "20:00";
  $("#p-vendredi").checked = !!p.vendrediFerme;
  $("#p-wa").value = p.whatsapp ? telLocal(p.whatsapp) : "";
  $("#p-annonce").value = p.annonce?.texte || "";
  $("#p-annonce-n").textContent = `${$("#p-annonce").value.length} / 160`;
  $("#p-services").innerHTML = Object.entries(SERVICES)
    .map(([k, v]) => `<label class="service-check"><input type="checkbox" value="${k}" ${(p.services || []).includes(k) ? "checked" : ""}/> <span>${v.ico} ${v.label}</span></label>`)
    .join("");
}
$("#p-annonce").addEventListener("input", (e) => ($("#p-annonce-n").textContent = `${e.target.value.length} / 160`));
$("#p-wa").addEventListener("input", () => $('[data-f="wa"]').classList.remove("invalid"));
$("#profil-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const wa = telNettoye($("#p-wa").value);
  const okWa = !wa || /^(?:\+213|00213|0)[567]\d{8}$/.test(wa);
  $('[data-f="wa"]').classList.toggle("invalid", !okWa);
  if (!okWa) return;
  if ($("#p-ouv").value >= $("#p-ferm").value) return toast("L'heure de fermeture doit être après l'heure d'ouverture.");
  const texte = $("#p-annonce").value.trim();
  await DB.majPharmacie(state.me.id, {
    ouverture: $("#p-ouv").value,
    fermeture: $("#p-ferm").value,
    vendrediFerme: $("#p-vendredi").checked,
    whatsapp: wa ? telInternational(wa) : "",
    services: [...document.querySelectorAll("#p-services input:checked")].map((i) => i.value),
    annonce: texte ? { texte, date: state.me.annonce?.texte === texte ? state.me.annonce.date : new Date().toISOString() } : null,
  });
  await recharger();
  renderProfil();
  toast("✅ Profil enregistré. Les patients voient vos horaires, services et annonce.");
});

// =====================================================================
//  Temps réel, réinitialisation, démarrage
// =====================================================================
DB.ecouter(async (type) => {
  if (!state.me) return;
  const avant = new Set(state.resas.map((r) => r.id));
  await recharger();
  if (type === "avis") toast("⭐ Un patient vient de laisser un avis sur votre pharmacie.");
  if (type === "reservations") {
    const neuve = state.resas.find((r) => !avant.has(r.id));
    if (neuve) toast(`🔔 Nouvelle réservation <strong>${esc(neuve.code)}</strong> : ${neuve.quantite} × ${esc(medById(neuve.medicamentId)?.name)}`, 6000);
  }
});

$("#reset").addEventListener("click", async () => {
  if (!confirm("Remettre toutes les données de test à zéro (stocks, réservations, pharmacies inscrites) ?")) return;
  await DB.reinitialiserDemo();
  state.me = null;
  montrerAuth();
  setAuthTab("login");
  toast("Données de test réinitialisées.");
});

const modeInitial = new URLSearchParams(location.search).get("mode");
montrerAuth();
setAuthTab(modeInitial === "inscription" ? "signup" : "login");

(async () => {
  try {
    const me = await DB.pharmacieConnectee();
    if (me) {
      await ouvrirTableauDeBord(me);
      return;
    }
  } catch (error) {
    console.error("Impossible de charger le compte pharmacien :", error);
    toast(esc(error.message || "Impossible de charger le compte pharmacien."), 5000);
    return;
  }

  try {
    const villes = [...new Set((await DB.pharmacies()).map((p) => p.ville))].sort();
    $("#villes").innerHTML = villes.map((ville) => `<option value="${esc(ville)}">`).join("");
  } catch (error) {
    console.error("Impossible de charger les pharmacies :", error);
    toast(esc(error.message || "Impossible de charger les pharmacies."), 5000);
  }
})();
