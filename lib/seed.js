// =====================================================================
//  SAYDALITI — Données de TEST (fictives)
//  Utilisées uniquement par la version locale de db.js pour remplir la
//  base au premier lancement. Avec Supabase, importez-les une fois dans
//  les tables (voir db.js), puis ce fichier ne sert plus.
// =====================================================================

const SEED_MEDICAMENTS = [
  // id, nom, molécule, forme, générique
  ["doliprane-1000", "Doliprane 1000 mg", "Paracétamol", "Comprimés", false],
  ["doliprane-500", "Doliprane 500 mg", "Paracétamol", "Comprimés", false],
  ["efferalgan-1g", "Efferalgan 1 g", "Paracétamol", "Comprimés effervescents", false],
  ["dafalgan-1g", "Dafalgan 1 g", "Paracétamol", "Comprimés", false],
  ["paracetamol-1g", "Paracétamol 1 g", "Paracétamol", "Comprimés", true],
  ["doliprane-sirop", "Doliprane sirop enfant 2,4 %", "Paracétamol", "Suspension buvable", false],
  ["augmentin-1g", "Augmentin 1 g", "Amoxicilline + Acide clavulanique", "Sachets", false],
  ["amox-clav-1g", "Amoxicilline / Ac. clavulanique 1 g", "Amoxicilline + Acide clavulanique", "Sachets", true],
  ["clamoxyl-1g", "Clamoxyl 1 g", "Amoxicilline", "Comprimés", false],
  ["amoxicilline-1g", "Amoxicilline 1 g", "Amoxicilline", "Comprimés", true],
  ["zithromax-250", "Zithromax 250 mg", "Azithromycine", "Comprimés", false],
  ["azithromycine-250", "Azithromycine 250 mg", "Azithromycine", "Comprimés", true],
  ["ciflox-500", "Ciflox 500 mg", "Ciprofloxacine", "Comprimés", false],
  ["ciprofloxacine-500", "Ciprofloxacine 500 mg", "Ciprofloxacine", "Comprimés", true],
  ["flagyl-500", "Flagyl 500 mg", "Métronidazole", "Comprimés", false],
  ["metronidazole-500", "Métronidazole 500 mg", "Métronidazole", "Comprimés", true],
  ["bactrim-forte", "Bactrim Forte", "Sulfaméthoxazole + Triméthoprime", "Comprimés", false],
  ["ventoline", "Ventoline 100 µg", "Salbutamol", "Inhalateur", false],
  ["salbutamol", "Salbutamol 100 µg", "Salbutamol", "Inhalateur", true],
  ["seretide-250", "Seretide 25/250 µg", "Salmétérol + Fluticasone", "Inhalateur", false],
  ["singulair-10", "Singulair 10 mg", "Montélukast", "Comprimés", false],
  ["montelukast-10", "Montélukast 10 mg", "Montélukast", "Comprimés", true],
  ["lantus", "Lantus (insuline)", "Insuline glargine", "Stylo injectable", false],
  ["novorapid", "NovoRapid FlexPen", "Insuline asparte", "Stylo injectable", false],
  ["glucophage-850", "Glucophage 850 mg", "Metformine", "Comprimés", false],
  ["metformine-850", "Metformine 850 mg", "Metformine", "Comprimés", true],
  ["diamicron-60", "Diamicron 60 mg", "Gliclazide", "Comprimés", false],
  ["gliclazide-60", "Gliclazide 60 mg", "Gliclazide", "Comprimés", true],
  ["amlor-5", "Amlor 5 mg", "Amlodipine", "Gélules", false],
  ["amlodipine-5", "Amlodipine 5 mg", "Amlodipine", "Gélules", true],
  ["coversyl-5", "Coversyl 5 mg", "Périndopril", "Comprimés", false],
  ["perindopril-5", "Périndopril 5 mg", "Périndopril", "Comprimés", true],
  ["lasilix-40", "Lasilix 40 mg", "Furosémide", "Comprimés", false],
  ["tahor-20", "Tahor 20 mg", "Atorvastatine", "Comprimés", false],
  ["atorvastatine-20", "Atorvastatine 20 mg", "Atorvastatine", "Comprimés", true],
  ["crestor-10", "Crestor 10 mg", "Rosuvastatine", "Comprimés", false],
  ["kardegic-75", "Kardégic 75 mg", "Acide acétylsalicylique", "Sachets", false],
  ["plavix-75", "Plavix 75 mg", "Clopidogrel", "Comprimés", false],
  ["clopidogrel-75", "Clopidogrel 75 mg", "Clopidogrel", "Comprimés", true],
  ["levothyrox-100", "Levothyrox 100 µg", "Lévothyroxine", "Comprimés", false],
  ["spasfon", "Spasfon", "Phloroglucinol", "Comprimés", false],
  ["smecta", "Smecta", "Diosmectite", "Sachets", false],
  ["imodium", "Imodium 2 mg", "Lopéramide", "Gélules", false],
  ["motilium", "Motilium 10 mg", "Dompéridone", "Comprimés", false],
  ["primperan", "Primperan 10 mg", "Métoclopramide", "Comprimés", false],
  ["gaviscon", "Gaviscon", "Alginate de sodium", "Suspension buvable", false],
  ["mopral-20", "Mopral 20 mg", "Oméprazole", "Gélules", false],
  ["omeprazole-20", "Oméprazole 20 mg", "Oméprazole", "Gélules", true],
  ["inexium-40", "Inexium 40 mg", "Ésoméprazole", "Comprimés", false],
  ["duphalac", "Duphalac", "Lactulose", "Sachets", false],
  ["voltarene-50", "Voltarène 50 mg", "Diclofénac", "Comprimés", false],
  ["diclofenac-50", "Diclofénac 50 mg", "Diclofénac", "Comprimés", true],
  ["advil-400", "Advil 400 mg", "Ibuprofène", "Comprimés", false],
  ["nurofen-400", "Nurofen 400 mg", "Ibuprofène", "Comprimés", false],
  ["ibuprofene-400", "Ibuprofène 400 mg", "Ibuprofène", "Comprimés", true],
  ["profenid-100", "Profénid 100 mg", "Kétoprofène", "Comprimés", false],
  ["aspegic-1000", "Aspégic 1000 mg", "Acide acétylsalicylique", "Sachets", false],
  ["solupred-20", "Solupred 20 mg", "Prednisolone", "Comprimés orodispersibles", false],
  ["celestene", "Célestène 0,05 %", "Bétaméthasone", "Solution buvable", false],
  ["aerius", "Aerius 5 mg", "Desloratadine", "Comprimés", false],
  ["desloratadine", "Desloratadine 5 mg", "Desloratadine", "Comprimés", true],
  ["zyrtec", "Zyrtec 10 mg", "Cétirizine", "Comprimés", false],
  ["clarityne", "Clarityne 10 mg", "Loratadine", "Comprimés", false],
  ["toplexil", "Toplexil sirop", "Oxomémazine", "Sirop", false],
  ["fervex", "Fervex adulte", "Paracétamol + Phéniramine + Vit. C", "Sachets", false],
  ["maxilase", "Maxilase sirop", "Alpha-amylase", "Sirop", false],
  ["strepsils", "Strepsils miel citron", "Amylmétacrésol + Alcool dichlorobenzylique", "Pastilles", false],
  ["hextril", "Hextril", "Hexétidine", "Bain de bouche", false],
  ["otipax", "Otipax", "Phénazone + Lidocaïne", "Gouttes auriculaires", false],
  ["daflon-500", "Daflon 500 mg", "Diosmine + Hespéridine", "Comprimés", false],
  ["tardyferon", "Tardyferon 80 mg", "Fer", "Comprimés", false],
  ["speciafoldine", "Speciafoldine 5 mg", "Acide folique", "Comprimés", false],
  ["sterogyl", "Stérogyl 15 H", "Vitamine D2", "Solution buvable", false],
  ["zyloric-300", "Zyloric 300 mg", "Allopurinol", "Comprimés", false],
  ["fucidine", "Fucidine 2 % crème", "Acide fusidique", "Crème", false],
  ["biafine", "Biafine", "Trolamine", "Émulsion", false],
  ["betadine", "Bétadine dermique 10 %", "Povidone iodée", "Solution", false],

  // --- Douleur, fièvre, inflammation
  ["panadol-500", "Panadol 500 mg", "Paracétamol", "Comprimés", false],
  ["doliprane-supp-150", "Doliprane 150 mg suppositoires", "Paracétamol", "Suppositoires", false],
  ["advil-enfant", "Advil enfants sirop 20 mg/ml", "Ibuprofène", "Suspension buvable", false],
  ["ketoprofene-100", "Kétoprofène 100 mg", "Kétoprofène", "Comprimés", true],
  ["tramadol-50", "Tramadol 50 mg", "Tramadol", "Gélules", true],
  ["ixprim", "Ixprim 37,5 mg / 325 mg", "Tramadol + Paracétamol", "Comprimés", false],
  ["naproxene-500", "Naproxène 500 mg", "Naproxène", "Comprimés", true],
  ["voltarene-gel", "Voltarène Emulgel 1 %", "Diclofénac", "Gel", false],
  ["colchicine", "Colchicine 1 mg", "Colchicine", "Comprimés", true],
  // --- Antibiotiques, antifongiques, antiviraux
  ["orelox-100", "Orelox 100 mg", "Cefpodoxime", "Comprimés", false],
  ["cefixime-200", "Céfixime 200 mg", "Céfixime", "Gélules", true],
  ["oflocet-200", "Oflocet 200 mg", "Ofloxacine", "Comprimés", false],
  ["clarithromycine-500", "Clarithromycine 500 mg", "Clarithromycine", "Comprimés", true],
  ["doxycycline-100", "Doxycycline 100 mg", "Doxycycline", "Comprimés", true],
  ["amoxicilline-sirop", "Amoxicilline 250 mg/5 ml sirop", "Amoxicilline", "Poudre pour suspension", true],
  ["fluconazole-150", "Fluconazole 150 mg", "Fluconazole", "Gélules", true],
  ["daktarin-gel", "Daktarin gel buccal 2 %", "Miconazole", "Gel buccal", false],
  ["zovirax-creme", "Zovirax crème 5 %", "Aciclovir", "Crème", false],
  ["aciclovir-200", "Aciclovir 200 mg", "Aciclovir", "Comprimés", true],
  ["albendazole-400", "Albendazole 400 mg", "Albendazole", "Comprimés", true],
  // --- Cœur, tension, sang
  ["bisoprolol-5", "Bisoprolol 5 mg", "Bisoprolol", "Comprimés", true],
  ["concor-5", "Concor 5 mg", "Bisoprolol", "Comprimés", false],
  ["losartan-50", "Losartan 50 mg", "Losartan", "Comprimés", true],
  ["cozaar-50", "Cozaar 50 mg", "Losartan", "Comprimés", false],
  ["valsartan-80", "Valsartan 80 mg", "Valsartan", "Comprimés", true],
  ["ramipril-5", "Ramipril 5 mg", "Ramipril", "Gélules", true],
  ["hydrochlorothiazide-25", "Hydrochlorothiazide 25 mg", "Hydrochlorothiazide", "Comprimés", true],
  ["aldactone-25", "Aldactone 25 mg", "Spironolactone", "Comprimés", false],
  ["furosemide-40", "Furosémide 40 mg", "Furosémide", "Comprimés", true],
  ["xarelto-20", "Xarelto 20 mg", "Rivaroxaban", "Comprimés", false],
  ["eliquis-5", "Eliquis 5 mg", "Apixaban", "Comprimés", false],
  ["sintrom-4", "Sintrom 4 mg", "Acénocoumarol", "Comprimés", false],
  ["lovenox-4000", "Lovenox 4000 UI", "Énoxaparine", "Seringue injectable", false],
  ["rosuvastatine-10", "Rosuvastatine 10 mg", "Rosuvastatine", "Comprimés", true],
  ["simvastatine-20", "Simvastatine 20 mg", "Simvastatine", "Comprimés", true],
  ["trinitrine-spray", "Natispray 0,15 mg", "Trinitrine", "Spray sublingual", false],
  // --- Diabète, thyroïde, hormones
  ["insulatard", "Insulatard FlexPen", "Insuline isophane", "Stylo injectable", false],
  ["levemir", "Levemir FlexPen", "Insuline détémir", "Stylo injectable", false],
  ["januvia-100", "Januvia 100 mg", "Sitagliptine", "Comprimés", false],
  ["glimepiride-2", "Glimépiride 2 mg", "Glimépiride", "Comprimés", true],
  ["amarel-2", "Amarel 2 mg", "Glimépiride", "Comprimés", false],
  ["levothyroxine-50", "L-Thyroxine 50 µg", "Lévothyroxine", "Comprimés", true],
  ["neomercazole-5", "Néomercazole 5 mg", "Carbimazole", "Comprimés", false],
  ["glucagen", "GlucaGen Kit 1 mg", "Glucagon", "Poudre injectable", false],
  // --- Digestif
  ["pantoprazole-40", "Pantoprazole 40 mg", "Pantoprazole", "Comprimés", true],
  ["esomeprazole-40", "Ésoméprazole 40 mg", "Ésoméprazole", "Gélules", true],
  ["debridat-100", "Débridat 100 mg", "Trimébutine", "Comprimés", false],
  ["domperidone-10", "Dompéridone 10 mg", "Dompéridone", "Comprimés", true],
  ["loperamide-2", "Lopéramide 2 mg", "Lopéramide", "Gélules", true],
  ["forlax", "Forlax 10 g", "Macrogol", "Sachets", false],
  ["ercefuryl", "Ercéfuryl 200 mg", "Nifuroxazide", "Gélules", false],
  ["sro", "Sels de réhydratation orale", "Glucose + Électrolytes", "Sachets", true],
  ["ultra-levure", "Ultra-Levure 200 mg", "Saccharomyces boulardii", "Gélules", false],
  ["vogalene", "Vogalène 7,5 mg", "Métopimazine", "Lyophilisat oral", false],
  // --- Respiratoire, ORL, allergie
  ["symbicort", "Symbicort Turbuhaler 160/4,5", "Budésonide + Formotérol", "Inhalateur", false],
  ["pulmicort", "Pulmicort 0,5 mg/2 ml", "Budésonide", "Suspension pour nébulisation", false],
  ["bronchokod", "Bronchokod sirop", "Carbocistéine", "Sirop", false],
  ["carbocisteine-sirop", "Carbocistéine 5 % sirop", "Carbocistéine", "Sirop", true],
  ["mucomyst-200", "Mucomyst 200 mg", "Acétylcystéine", "Sachets", false],
  ["humex-rhume", "Humex rhume", "Paracétamol + Pseudoéphédrine", "Comprimés", false],
  ["nasonex-50", "Nasonex 50 µg", "Mométasone", "Spray nasal", false],
  ["physiomer", "Physiomer spray nasal", "Eau de mer", "Spray nasal", false],
  ["polaramine-2", "Polaramine 2 mg", "Dexchlorphéniramine", "Comprimés", false],
  ["levocetirizine-5", "Lévocétirizine 5 mg", "Lévocétirizine", "Comprimés", true],
  ["cetirizine-10", "Cétirizine 10 mg", "Cétirizine", "Comprimés", true],
  ["loratadine-10", "Loratadine 10 mg", "Loratadine", "Comprimés", true],
  ["epipen", "Anapen 0,3 mg", "Adrénaline", "Stylo auto-injecteur", false],
  // --- Système nerveux
  ["depakine-500", "Dépakine Chrono 500 mg", "Valproate de sodium", "Comprimés", false],
  ["tegretol-200", "Tégrétol 200 mg", "Carbamazépine", "Comprimés", false],
  ["keppra-500", "Keppra 500 mg", "Lévétiracétam", "Comprimés", false],
  ["levetiracetam-500", "Lévétiracétam 500 mg", "Lévétiracétam", "Comprimés", true],
  ["deroxat-20", "Deroxat 20 mg", "Paroxétine", "Comprimés", false],
  ["sertraline-50", "Sertraline 50 mg", "Sertraline", "Gélules", true],
  ["laroxyl", "Laroxyl 40 mg/ml", "Amitriptyline", "Solution buvable", false],
  ["lyrica-75", "Lyrica 75 mg", "Prégabaline", "Gélules", false],
  ["sumatriptan-50", "Sumatriptan 50 mg", "Sumatriptan", "Comprimés", true],
  // --- Peau, yeux, femme, enfant, vitamines
  ["diprosone", "Diprosone 0,05 % crème", "Bétaméthasone", "Crème", false],
  ["fucidine-pommade", "Fucidine 2 % pommade", "Acide fusidique", "Pommade", false],
  ["cicalfate", "Cicalfate crème réparatrice", "Sulfate de cuivre + Zinc", "Crème", false],
  ["tobradex", "Tobradex collyre", "Tobramycine + Dexaméthasone", "Collyre", false],
  ["larmes-artificielles", "Larmes artificielles 0,3 %", "Hypromellose", "Collyre", true],
  ["dacryoserum", "Dacryosérum", "Acide borique + Borate de sodium", "Solution oculaire", false],
  ["norlevo", "Norlevo 1,5 mg", "Lévonorgestrel", "Comprimé", false],
  ["microval", "Microval", "Lévonorgestrel", "Comprimés", false],
  ["spasfon-lyoc", "Spasfon Lyoc 80 mg", "Phloroglucinol", "Lyophilisat oral", false],
  ["uvedose", "Uvédose 100 000 UI", "Cholécalciférol", "Ampoule buvable", false],
  ["magne-b6", "Magné B6", "Magnésium + Vitamine B6", "Comprimés", false],
  ["calcium-d3", "Calcium Vitamine D3 500 mg/400 UI", "Calcium + Cholécalciférol", "Comprimés à croquer", true],
  ["zinc-15", "Zinc 15 mg", "Gluconate de zinc", "Gélules", true],
  ["vitamine-c-1000", "Vitamine C 1000 mg", "Acide ascorbique", "Comprimés effervescents", true],
].map(([id, name, molecule, form, generique]) => ({ id, name, molecule, form, generique }));

// ---------------------------------------------------------------------
//  Pharmacies de test (fictives) dans plusieurs wilayas d'Algérie
//  [id, nom, ville, quartier, adresse, lat, lng, de garde, indicatif]
// ---------------------------------------------------------------------
const SEED_PHARMACIES = [
  ["ph-01", "Pharmacie Didouche", "Alger", "Alger-Centre", "Rue Didouche Mourad", 36.7700, 3.0530, true, "21"],
  ["ph-02", "Pharmacie El Kettani", "Alger", "Bab El Oued", "Bd Mira Abderrahmane", 36.7905, 3.0505, false, "21"],
  ["ph-03", "Pharmacie Hydra", "Alger", "Hydra", "Chemin Ahmed Kara", 36.7440, 3.0280, true, "23"],
  ["ph-04", "Pharmacie Ibn Sina", "Alger", "Kouba", "Rue Ali Haddad", 36.7300, 3.0850, false, "23"],
  ["ph-05", "Pharmacie El Chifa", "Alger", "Bab Ezzouar", "Cité 5 Juillet", 36.7200, 3.1830, true, "23"],
  ["ph-06", "Pharmacie El Biar", "Alger", "El Biar", "Bd Bougara", 36.7660, 3.0310, false, "23"],
  ["ph-07", "Pharmacie Hussein Dey", "Alger", "Hussein Dey", "Rue Tripoli", 36.7430, 3.0960, false, "23"],
  ["ph-08", "Pharmacie Chéraga", "Alger", "Chéraga", "Bd du 1er Novembre", 36.7570, 2.9600, true, "21"],
  ["ph-09", "Pharmacie des Roses", "Blida", "Centre", "Av. Kritli Mokhtar", 36.4700, 2.8280, true, "25"],
  ["ph-10", "Pharmacie de la Côte", "Boumerdès", "Centre", "Bd de l'Indépendance", 36.7600, 3.4770, false, "24"],
  ["ph-11", "Pharmacie Tipasa", "Tipaza", "Centre", "Rue des Martyrs", 36.5890, 2.4470, true, "24"],
  ["ph-12", "Pharmacie Lalla Fadhma", "Tizi Ouzou", "Centre-ville", "Rue Abane Ramdane", 36.7118, 4.0459, true, "26"],
  ["ph-13", "Pharmacie Nouvelle-Ville", "Tizi Ouzou", "Nouvelle-Ville", "Bd Stiti", 36.7050, 4.0550, false, "26"],
  ["ph-14", "Pharmacie Djurdjura", "Tizi Ouzou", "Draâ Ben Khedda", "Route nationale 12", 36.7340, 3.9600, true, "26"],
  ["ph-15", "Pharmacie Azazga", "Tizi Ouzou", "Azazga", "Rue principale", 36.7450, 4.3700, false, "26"],
  ["ph-16", "Pharmacie Draâ El Mizan", "Tizi Ouzou", "Draâ El Mizan", "Place du marché", 36.5360, 3.8340, true, "26"],
  ["ph-17", "Pharmacie Bouira", "Bouira", "Centre", "Rue Larbi Ben M'hidi", 36.3750, 3.9000, true, "26"],
  ["ph-18", "Pharmacie Yemma Gouraya", "Béjaïa", "Centre", "Bd Amirouche", 36.7520, 5.0560, true, "34"],
  ["ph-19", "Pharmacie Ihaddaden", "Béjaïa", "Ihaddaden", "Cité Ihaddaden", 36.7400, 5.0450, false, "34"],
  ["ph-20", "Pharmacie de la Soummam", "Béjaïa", "Akbou", "Rue de la gare", 36.4580, 4.5350, false, "34"],
  ["ph-21", "Pharmacie Aïn Fouara", "Sétif", "Centre", "Av. du 8 Mai 1945", 36.1900, 5.4100, true, "36"],
  ["ph-22", "Pharmacie El Eulma", "Sétif", "El Eulma", "Rue principale", 36.1530, 5.6900, false, "36"],
  ["ph-23", "Pharmacie des Ponts", "Constantine", "Centre", "Rue Larbi Ben M'hidi", 36.3650, 6.6150, true, "31"],
  ["ph-24", "Pharmacie Sidi Mabrouk", "Constantine", "Sidi Mabrouk", "Bd de l'ALN", 36.3550, 6.6400, false, "31"],
  ["ph-25", "Pharmacie Ali Mendjeli", "Constantine", "Ali Mendjeli", "UV 6", 36.2500, 6.5800, false, "31"],
  ["ph-26", "Pharmacie du Cours", "Annaba", "Centre", "Cours de la Révolution", 36.9000, 7.7600, true, "38"],
  ["ph-27", "Pharmacie des Aurès", "Batna", "Centre", "Allée Ben Boulaïd", 35.5550, 6.1740, true, "33"],
  ["ph-28", "Pharmacie El Bordj", "Bordj Bou Arréridj", "Centre", "Rue Emir Abdelkader", 36.0730, 4.7610, false, "35"],
  ["ph-29", "Pharmacie El Bahia", "Oran", "Centre-ville", "Bd de la Soummam", 35.6970, -0.6330, true, "41"],
  ["ph-30", "Pharmacie Es Senia", "Oran", "Es Senia", "Route de l'aéroport", 35.6480, -0.6260, false, "41"],
  ["ph-31", "Pharmacie Bir El Djir", "Oran", "Bir El Djir", "Cité USTO", 35.7200, -0.5500, true, "41"],
  ["ph-32", "Pharmacie Gambetta", "Oran", "Gambetta", "Rue de Mostaganem", 35.7050, -0.6150, false, "41"],
  ["ph-33", "Pharmacie Zianides", "Tlemcen", "Centre", "Place de l'Émir", 34.8820, -1.3160, true, "43"],
  ["ph-34", "Pharmacie Mostaganem", "Mostaganem", "Centre", "Av. Benaïda", 35.9310, 0.0890, false, "45"],
  ["ph-35", "Pharmacie du Chélif", "Chlef", "Centre", "Rue Emir Abdelkader", 36.1650, 1.3340, true, "27"],
  ["ph-36", "Pharmacie Médéa", "Médéa", "Centre", "Rue de la République", 36.2640, 2.7530, false, "25"],
  ["ph-37", "Pharmacie du M'zab", "Ghardaïa", "Centre", "Rue du marché", 32.4900, 3.6730, true, "29"],
  ["ph-38", "Pharmacie des Ziban", "Biskra", "Centre", "Av. Hakim Saâdane", 34.8500, 5.7280, true, "33"],
].map(([id, name, ville, quartier, address, lat, lng, garde, indicatif], i) => ({
  id, name, ville, quartier, address, lat, lng, garde,
  phone: "+213" + indicatif + String(100100 + i + 1), // fixe : 0XX XX XX XX
  autorisation: "TEST-" + id.toUpperCase(),
}));

// Comptes de test pour l'espace pharmacien : ph-01@saydaliti.test … ph-38@saydaliti.test
const SEED_MOT_DE_PASSE = "Demo1234!";

// ---------------------------------------------------------------------
//  Stocks de test (déterministes : même résultat à chaque fois)
// ---------------------------------------------------------------------
function seeded(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
}

function genererStocksDeTest() {
  const stocks = {};
  SEED_PHARMACIES.forEach((p, i) => {
    const s = (stocks[p.id] = {});
    for (const m of SEED_MEDICAMENTS) {
      const r = seeded(p.id + "|" + m.id);
      s[m.id] = r > 0.38 ? "dispo" : r > 0.2 ? "limite" : "rupture";
    }
    // Scénarios de démo
    s["augmentin-1g"] = "rupture"; // en rupture partout…
    s["amox-clav-1g"] = i % 3 === 0 ? "dispo" : i % 3 === 1 ? "limite" : "rupture"; // …mais le générique existe
    s["lantus"] = i % 7 === 3 ? "dispo" : i % 7 === 5 ? "limite" : "rupture"; // insuline rare
    s["doliprane-1000"] = "dispo"; // presque partout
  });
  return stocks;
}

// ---------------------------------------------------------------------
//  Fiche médicament : classe, ordonnance (indicatif), conseil général
//  (pas de posologie : le pharmacien et la notice font foi)
// ---------------------------------------------------------------------
const SEED_CLASSES = [
  ["Douleur et fièvre", "Ne pas dépasser la dose de la notice. Attention aux autres médicaments qui contiennent aussi du paracétamol.",
    "doliprane-1000 doliprane-500 efferalgan-1g dafalgan-1g paracetamol-1g doliprane-sirop panadol-500 doliprane-supp-150 aspegic-1000 fervex humex-rhume"],
  ["Anti-inflammatoire", "À prendre pendant le repas. Déconseillé en fin de grossesse et en cas d'ulcère ou d'insuffisance rénale.",
    "advil-400 nurofen-400 ibuprofene-400 advil-enfant voltarene-50 diclofenac-50 profenid-100 ketoprofene-100 naproxene-500 voltarene-gel"],
  ["Antalgique opioïde", "Peut provoquer somnolence et vertiges : prudence au volant. Risque de dépendance.", "tramadol-50 ixprim"],
  ["Antibiotique", "Prendre le traitement jusqu'au bout, même si les symptômes disparaissent. Vérifier les allergies (pénicilline).",
    "augmentin-1g amox-clav-1g clamoxyl-1g amoxicilline-1g zithromax-250 azithromycine-250 ciflox-500 ciprofloxacine-500 flagyl-500 metronidazole-500 bactrim-forte orelox-100 cefixime-200 oflocet-200 clarithromycine-500 doxycycline-100 amoxicilline-sirop"],
  ["Antifongique / antiviral / antiparasitaire", "Respecter la durée du traitement indiquée.", "fluconazole-150 daktarin-gel zovirax-creme aciclovir-200 albendazole-400"],
  ["Asthme et bronches", "Vérifier la bonne technique d'inhalation. Toujours garder le traitement de crise sur soi.",
    "ventoline salbutamol seretide-250 singulair-10 montelukast-10 symbicort pulmicort"],
  ["Diabète", "Ne jamais modifier les doses sans avis médical. Insulines non entamées : au réfrigérateur (2–8 °C).",
    "lantus novorapid insulatard levemir glucophage-850 metformine-850 diamicron-60 gliclazide-60 januvia-100 glimepiride-2 amarel-2 glucagen"],
  ["Cœur et tension", "Ne pas arrêter brutalement le traitement. Signaler tout malaise ou vertige.",
    "amlor-5 amlodipine-5 coversyl-5 perindopril-5 lasilix-40 furosemide-40 bisoprolol-5 concor-5 losartan-50 cozaar-50 valsartan-80 ramipril-5 hydrochlorothiazide-25 aldactone-25 trinitrine-spray"],
  ["Cholestérol", "Signaler toute douleur musculaire inexpliquée.", "tahor-20 atorvastatine-20 crestor-10 rosuvastatine-10 simvastatine-20"],
  ["Anticoagulant / antiagrégant", "Risque de saignement : signaler le traitement avant tout soin ou extraction dentaire. Éviter l'aspirine en automédication.",
    "kardegic-75 plavix-75 clopidogrel-75 xarelto-20 eliquis-5 sintrom-4 lovenox-4000"],
  ["Thyroïde", "Lévothyroxine : à prendre le matin, à jeun, à heure fixe.", "levothyrox-100 levothyroxine-50 neomercazole-5"],
  ["Digestif", "Diarrhée : bien s'hydrater (SRO chez l'enfant et la personne âgée). Consulter si fièvre ou sang dans les selles.",
    "spasfon spasfon-lyoc smecta imodium loperamide-2 motilium domperidone-10 primperan vogalene gaviscon mopral-20 omeprazole-20 inexium-40 esomeprazole-40 pantoprazole-40 duphalac forlax debridat-100 ercefuryl sro ultra-levure"],
  ["Allergie", "Certains antihistaminiques font dormir : prudence au volant.",
    "aerius desloratadine zyrtec cetirizine-10 clarityne loratadine-10 levocetirizine-5 polaramine-2 epipen"],
  ["ORL et toux", "Toux grasse : ne pas associer un antitussif et un fluidifiant.",
    "toplexil maxilase strepsils hextril otipax bronchokod carbocisteine-sirop mucomyst-200 nasonex-50 physiomer"],
  ["Corticoïde", "Traitement court : à prendre le matin. Ne pas arrêter brutalement un traitement long.", "solupred-20 celestene diprosone"],
  ["Neurologie / psychiatrie", "Ne jamais arrêter brutalement. Prudence au volant.",
    "depakine-500 tegretol-200 keppra-500 levetiracetam-500 deroxat-20 sertraline-50 laroxyl lyrica-75 sumatriptan-50"],
  ["Peau et plaies", "Usage externe. Arrêter en cas de réaction locale.", "fucidine fucidine-pommade biafine betadine cicalfate"],
  ["Yeux", "Ne pas toucher l'œil avec l'embout. Flacon ouvert : respecter la durée de conservation.", "tobradex larmes-artificielles dacryoserum"],
  ["Contraception", "Contraception d'urgence : à prendre le plus tôt possible après le rapport.", "norlevo microval"],
  ["Vitamines et minéraux", "Respecter les doses : les excès de vitamine D sont dangereux.",
    "tardyferon speciafoldine sterogyl uvedose magne-b6 calcium-d3 zinc-15 vitamine-c-1000"],
  ["Circulation veineuse", "Associer à la marche et éviter la chaleur sur les jambes.", "daflon-500"],
  ["Goutte", "Bien s'hydrater. Colchicine : arrêter en cas de diarrhée.", "zyloric-300 colchicine"],
];
// Ordonnance obligatoire (indicatif, à adapter à la réglementation algérienne)
const SEED_ORDONNANCE = new Set(`
  tramadol-50 ixprim voltarene-50 diclofenac-50 profenid-100 ketoprofene-100 naproxene-500
  augmentin-1g amox-clav-1g clamoxyl-1g amoxicilline-1g zithromax-250 azithromycine-250 ciflox-500 ciprofloxacine-500
  flagyl-500 metronidazole-500 bactrim-forte orelox-100 cefixime-200 oflocet-200 clarithromycine-500 doxycycline-100 amoxicilline-sirop
  fluconazole-150 aciclovir-200 ventoline salbutamol seretide-250 singulair-10 montelukast-10 symbicort pulmicort
  lantus novorapid insulatard levemir glucophage-850 metformine-850 diamicron-60 gliclazide-60 januvia-100 glimepiride-2 amarel-2 glucagen
  amlor-5 amlodipine-5 coversyl-5 perindopril-5 lasilix-40 furosemide-40 bisoprolol-5 concor-5 losartan-50 cozaar-50 valsartan-80 ramipril-5
  hydrochlorothiazide-25 aldactone-25 trinitrine-spray tahor-20 atorvastatine-20 crestor-10 rosuvastatine-10 simvastatine-20
  kardegic-75 plavix-75 clopidogrel-75 xarelto-20 eliquis-5 sintrom-4 lovenox-4000 levothyrox-100 levothyroxine-50 neomercazole-5
  motilium domperidone-10 primperan inexium-40 esomeprazole-40 pantoprazole-40 epipen solupred-20 celestene diprosone
  depakine-500 tegretol-200 keppra-500 levetiracetam-500 deroxat-20 sertraline-50 laroxyl lyrica-75 sumatriptan-50
  tobradex microval speciafoldine sterogyl uvedose zyloric-300 colchicine
`.trim().split(/\s+/));
for (const [classe, conseil, ids] of SEED_CLASSES)
  for (const id of ids.split(" ")) {
    const m = SEED_MEDICAMENTS.find((x) => x.id === id);
    if (m) Object.assign(m, { classe, conseil });
  }
SEED_MEDICAMENTS.forEach((m) => (m.ordonnance = SEED_ORDONNANCE.has(m.id)));

// ---------------------------------------------------------------------
//  Profil des pharmacies de test : horaires, services, WhatsApp, annonce
// ---------------------------------------------------------------------
const SEED_SERVICES = ["tension", "glycemie", "livraison", "para", "ortho", "bebe", "injection", "conseil"];
const SEED_ANNONCES = [
  "Arrivage de vaccins contre la grippe : passez sans rendez-vous.",
  "Livraison gratuite à domicile pour les personnes âgées du quartier.",
  "Dépistage gratuit du diabète (glycémie) tous les samedis matin.",
  "Nouveau rayon parapharmacie et produits bébé.",
];
SEED_PHARMACIES.forEach((p, i) => {
  p.ouverture = ["08:00", "08:30", "09:00"][i % 3];
  p.fermeture = ["19:00", "20:00", "21:00", "22:00"][i % 4];
  p.vendrediFerme = i % 3 !== 0;
  p.services = SEED_SERVICES.filter((s) => seeded(p.id + s) > 0.45);
  p.whatsapp = "+21355" + String(1000100 + i + 1);
  p.annonce = i % 5 === 0 ? { texte: SEED_ANNONCES[(i / 5) % SEED_ANNONCES.length], date: new Date().toISOString() } : null;
});

// ---------------------------------------------------------------------
//  Avis de test (fictifs) laissés par des patients après un retrait
// ---------------------------------------------------------------------
function genererAvisDeTest() {
  const prenoms = ["Amine", "Lynda", "Karim", "Sonia", "Yacine", "Nadia", "Rachid", "Meriem", "Sofiane", "Kahina", "Walid", "Samira"];
  const textes = {
    5: ["Très accueillant, médicament prêt à mon arrivée.", "Rapide et sérieux, merci !", "Le pharmacien a pris le temps de tout m'expliquer."],
    4: ["Bon service, un peu d'attente.", "Pratique de réserver avant de venir."],
    3: ["Correct, mais il a fallu attendre longtemps.", "Accueil moyen."],
    2: ["Le médicament n'était pas encore prêt."],
  };
  const avis = [];
  SEED_PHARMACIES.forEach((p, i) => {
    const n = Math.floor(seeded(p.id + "avis") * 9);
    for (let k = 0; k < n; k++) {
      const r = seeded(p.id + "note" + k);
      const note = r > 0.45 ? 5 : r > 0.2 ? 4 : r > 0.08 ? 3 : 2;
      const liste = textes[note];
      avis.push({
        id: `avis-${p.id}-${k}`,
        pharmacieId: p.id,
        reservationId: null,
        note,
        commentaire: liste[k % liste.length],
        auteur: prenoms[(i + k) % prenoms.length],
        date: new Date(Date.now() - (k + 1) * 86400000 * (1 + (i % 4))).toISOString(),
      });
    }
  });
  return avis;
}

// ---------------------------------------------------------------------
//  Recherches de test (anonymes) : quels médicaments les patients ont
//  cherchés, et où, ces 7 derniers jours → « demandes manquées »
// ---------------------------------------------------------------------
function genererRecherchesDeTest() {
  const populaires = ["doliprane-1000", "augmentin-1g", "amox-clav-1g", "lantus", "ventoline", "smecta", "advil-400", "zyrtec",
    "glucophage-850", "spasfon", "mopral-20", "levothyrox-100", "kardegic-75", "toplexil", "sro", "uvedose", "norlevo", "xarelto-20"];
  const recherches = [];
  SEED_PHARMACIES.forEach((p, i) => {
    for (let k = 0; k < 40; k++) {
      const r = seeded(p.id + "rech" + k);
      recherches.push({
        medicamentId: populaires[Math.floor(r * r * populaires.length)], // les premiers sont plus cherchés
        lat: +(p.lat + (seeded(p.id + "la" + k) - 0.5) * 0.06).toFixed(3),
        lng: +(p.lng + (seeded(p.id + "lo" + k) - 0.5) * 0.06).toFixed(3),
        date: new Date(Date.now() - Math.floor(seeded(p.id + "d" + k) * 7 * 86400000)).toISOString(),
      });
    }
  });
  return recherches;
}

export { SEED_MEDICAMENTS, SEED_PHARMACIES, SEED_MOT_DE_PASSE, seeded, genererStocksDeTest, genererAvisDeTest, genererRecherchesDeTest };
