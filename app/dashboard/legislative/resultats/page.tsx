"use client";

import { useMemo, useState } from "react";
import {
  Calculator,
  CheckCircle,
  XCircle,
  Award,
  TrendingUp,
  Users,
  MapPin,
  AlertCircle,
  Info,
} from "lucide-react";

/* =========================
   TYPES
========================= */
type EntitePolitique = {
  id: number;
  nom: string;
  sigle: string;
  numero: number;
  couleur: string;
};

type Circonscription = {
  id: number;
  nom: string;
  sieges: number;
  inscrits: number;
  departement: string;
};

type DonneeEtape1 = EntitePolitique & {
  voixNational: number;
  pourcentage: number; // %
  circosValides: number; // nb circos ≥20%
  eligible: boolean;
  raison: string | null;
};

type ResultatNational = EntitePolitique & {
  siegesOrdinaires: number;
  siegesFemmes: number;
  voix: number;
};

type CelluleCirco = {
  voix: number;
  pct: number; // %
};

type MatriceEtape1 = {
  // circoId -> entiteId -> {voix,pct}
  data: Record<number, Record<number, CelluleCirco>>;
  // circoId -> total votants (suffrages)
  totalVotants: Record<number, number>;
};

/* =========================
   DONNÉES
========================= */

// Données officielles des entités politiques (démo)
const ENTITES_POLITIQUES: EntitePolitique[] = [
  { id: 1, nom: "Front pour le Changement et le Bien-Être", sigle: "FCBE", numero: 1, couleur: "blue" },
  { id: 2, nom: "Les Démocrates", sigle: "LD", numero: 2, couleur: "orange" },
  { id: 3, nom: "Bloc Républicain", sigle: "BR", numero: 3, couleur: "red" },
  { id: 4, nom: "Mouvement pour l'Excellence du Bénin", sigle: "MOELE-BENIN", numero: 4, couleur: "purple" },
  { id: 5, nom: "Union Progressiste Le Renouveau", sigle: "UP LE RENOUVEAU", numero: 5, couleur: "green" },
];

// Données officielles des circonscriptions
const CIRCONSCRIPTIONS: Circonscription[] = [
  { id: 1, nom: "ALIBORI 1 (Kandi, Malanville, Karimama)", sieges: 4, inscrits: 303879, departement: "ALIBORI" },
  { id: 2, nom: "ALIBORI 2 (Gogounou, Banikoara, Ségbana)", sieges: 4, inscrits: 303879, departement: "ALIBORI" },
  { id: 3, nom: "ATACORA 1 (Boukombé, Cobly, Matéri, Tanguiéta)", sieges: 4, inscrits: 244104, departement: "ATACORA" },
  { id: 4, nom: "ATACORA 2 (Kérou, Kouandé, Natitingou, Ouassa-Péhunco, Toukountouna)", sieges: 5, inscrits: 310679, departement: "ATACORA" },
  { id: 5, nom: "ATLANTIQUE 1 (Allada, Kpomassè, Ouidah, Toffo, Tori-Bossito)", sieges: 6, inscrits: 590043, departement: "ATLANTIQUE" },
  { id: 6, nom: "ATLANTIQUE 2 (Abomey-Calavi, Sô-Ava, Zè)", sieges: 7, inscrits: 692659, departement: "ATLANTIQUE" },
  { id: 7, nom: "BORGOU 1 (Nikki, Bembèrèkè, Sinendé, Kalalé)", sieges: 5, inscrits: 438573, departement: "BORGOU" },
  { id: 8, nom: "BORGOU 2 (Pèrèrè, Parakou, Tchaourou, Ndali)", sieges: 5, inscrits: 438574, departement: "BORGOU" },
  { id: 9, nom: "COLLINES 1 (Bantè, Dassa-Zoumè, Savalou)", sieges: 4, inscrits: 253285, departement: "COLLINES" },
  { id: 10, nom: "COLLINES 2 (Ouèssè, Glazoué, Savè)", sieges: 4, inscrits: 253285, departement: "COLLINES" },
  { id: 11, nom: "COUFFO 1 (Aplahoué, Djakotomey, Klouékanmé)", sieges: 4, inscrits: 252371, departement: "COUFFO" },
  { id: 12, nom: "COUFFO 2 (Dogbo, Lalo, Toviklin)", sieges: 4, inscrits: 252372, departement: "COUFFO" },
  { id: 13, nom: "DONGA 1 (Djougou)", sieges: 4, inscrits: 230318, departement: "DONGA" },
  { id: 14, nom: "DONGA 2 (Bassila, Copargo, Ouaké)", sieges: 3, inscrits: 173749, departement: "DONGA" },
  { id: 15, nom: "LITTORAL 1 (Cotonou)", sieges: 6, inscrits: 311343, departement: "LITTORAL" },
  { id: 16, nom: "LITTORAL 2 (Cotonou)", sieges: 6, inscrits: 311344, departement: "LITTORAL" },
  { id: 17, nom: "MONO 1 (Athiémé, Comè, Grand-Popo)", sieges: 3, inscrits: 163241, departement: "MONO" },
  { id: 18, nom: "MONO 2 (Bopa, Lokossa, Houéyogbé)", sieges: 4, inscrits: 216389, departement: "MONO" },
  { id: 19, nom: "OUÉMÉ 1 (Adjarra, Aguégués, Porto-Novo, Sèmè-Kpodji)", sieges: 6, inscrits: 524262, departement: "OUÉMÉ" },
  { id: 20, nom: "OUÉMÉ 2 (Adjohoun, Akpro-Missérété, Avrankou, Bonou, Dangbo)", sieges: 5, inscrits: 428942, departement: "OUÉMÉ" },
  { id: 21, nom: "PLATEAU 1 (Adja-Ouèrè, Ifangni, Sakété)", sieges: 3, inscrits: 229610, departement: "PLATEAU" },
  { id: 22, nom: "PLATEAU 2 (Kétou, Pobè)", sieges: 3, inscrits: 229610, departement: "PLATEAU" },
  { id: 23, nom: "ZOU 1 (Abomey, Agbangnizoun, Bohicon, Djidja)", sieges: 5, inscrits: 341048, departement: "ZOU" },
  { id: 24, nom: "ZOU 2 (Covè, Ouinhi, Zagnanado, Za-Kpota, Zogbodomey)", sieges: 5, inscrits: 341049, departement: "ZOU" },
];

// Données simulées réalistes pour l'étape 1 (4 éligibles, 1 éliminé)
const DONNEES_ETAPE_1: DonneeEtape1[] = [
  {
    ...ENTITES_POLITIQUES[0], // FCBE
    voixNational: 2845320,
    pourcentage: 36.42,
    circosValides: 24,
    eligible: true,
    raison: null,
  },
  {
    ...ENTITES_POLITIQUES[1], // LD
    voixNational: 2156480,
    pourcentage: 27.61,
    circosValides: 24,
    eligible: true,
    raison: null,
  },
  {
    ...ENTITES_POLITIQUES[2], // BR
    voixNational: 1734620,
    pourcentage: 22.2,
    circosValides: 24,
    eligible: true,
    raison: null,
  },
  {
    ...ENTITES_POLITIQUES[3], // MOELE-BENIN
    voixNational: 890340,
    pourcentage: 11.4,
    circosValides: 24,
    eligible: true,
    raison: null,
  },
  {
    ...ENTITES_POLITIQUES[4], // UP LE RENOUVEAU
    voixNational: 185240,
    pourcentage: 2.37,
    circosValides: 8,
    eligible: false,
    raison: "Seuil 20% atteint dans 8/24 circonscriptions seulement",
  },
];

// Résultats nationaux (sièges attribués) - démo
const RESULTATS_NATIONAUX: ResultatNational[] = [
  { ...ENTITES_POLITIQUES[0], siegesOrdinaires: 32, siegesFemmes: 9, voix: 2845320 },
  { ...ENTITES_POLITIQUES[1], siegesOrdinaires: 24, siegesFemmes: 7, voix: 2156480 },
  { ...ENTITES_POLITIQUES[2], siegesOrdinaires: 19, siegesFemmes: 5, voix: 1734620 },
  { ...ENTITES_POLITIQUES[3], siegesOrdinaires: 10, siegesFemmes: 3, voix: 890340 },
];

/* =========================
   HELPERS (UI)
========================= */

function clsx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function pctClass(pct: number) {
  // Légende:
  // ≥20% : valide seuil circo (vert)
  // 10–19.99% : valide seuil national coalition (jaune)
  // <10% : insuffisant (rouge)
  if (pct >= 20) return "bg-green-100 text-green-900 ring-1 ring-green-200";
  if (pct >= 10) return "bg-yellow-100 text-yellow-900 ring-1 ring-yellow-200";
  return "bg-red-100 text-red-900 ring-1 ring-red-200";
}

function formatCell(voix: number, pct: number) {
  return `${voix.toLocaleString()} (${pct.toFixed(1)}%)`;
}

/* =========================
   MATRICE ÉTAPE 1 (démo)
========================= */

const UP_VALID_CIRCO_IDS = new Set<number>([
  // 8/24 circonscriptions où UP atteint ≥20% (démo)
  1, 4, 6, 8, 10, 15, 19, 23,
]);

function genererMatriceEtape1(circonscriptions: Circonscription[], entites: EntitePolitique[]): MatriceEtape1 {
  const data: MatriceEtape1["data"] = {};
  const totalVotants: MatriceEtape1["totalVotants"] = {};

  const idsEligibles = DONNEES_ETAPE_1.filter((d) => d.eligible).map((d) => d.id);
  const idUP = DONNEES_ETAPE_1.find((d) => !d.eligible)?.id ?? 5;

  const weights = [0.38, 0.28, 0.22, 0.12]; // somme=1

  for (const circo of circonscriptions) {
    const votants = Math.floor(circo.inscrits * 0.75);
    totalVotants[circo.id] = votants;

    const upValid = UP_VALID_CIRCO_IDS.has(circo.id);

    const upShare = upValid ? 20 : 4 + ((circo.id * 7) % 11); // 4..14 (<20)
    const autresShare = upValid ? 0 : 5;

    const eligiblesShare: number[] = [];
    if (upValid) {
      for (let i = 0; i < 4; i++) eligiblesShare.push(20);
    } else {
      const base = 20 * 4;
      const available = 100 - upShare - autresShare;
      const extra = Math.max(0, available - base);
      for (let i = 0; i < 4; i++) {
        eligiblesShare.push(20 + extra * weights[i]);
      }
    }

    data[circo.id] = {};
    for (const ent of entites) {
      let sharePct = 0;

      if (ent.id === idUP) {
        sharePct = upShare;
      } else if (idsEligibles.includes(ent.id)) {
        const idx = idsEligibles.indexOf(ent.id);
        sharePct = eligiblesShare[idx] ?? 0;
      } else {
        sharePct = 0;
      }

      const voix = Math.floor((votants * sharePct) / 100);
      data[circo.id][ent.id] = {
        voix,
        pct: (voix / votants) * 100,
      };
    }
  }

  return { data, totalVotants };
}

/* =========================
   CIRCONSCRIPTION (QE etc.)
========================= */

type ResultatCirco = EntitePolitique & {
  eligible: boolean;
  voix: number;
  pourcentage: number;
  siegesOrdinaires: number;
  siegeFemme: number;
};

function genererResultatsCirconscription(circonscription: Circonscription) {
  const totalVotantsCirco = Math.floor(circonscription.inscrits * 0.75);
  const siegesOrdinaires = Math.max(1, circonscription.sieges - 1);

  const shares = DONNEES_ETAPE_1.map((d) => d.pourcentage / 100);

  const voixParParti: number[] = [];
  let cumul = 0;
  for (let i = 0; i < shares.length; i++) {
    const v = i === shares.length - 1 ? totalVotantsCirco - cumul : Math.floor(totalVotantsCirco * shares[i]);
    cumul += v;
    voixParParti.push(v);
  }

  const tous: ResultatCirco[] = DONNEES_ETAPE_1.map((d, idx) => ({
    id: d.id,
    nom: d.nom,
    sigle: d.sigle,
    numero: d.numero,
    couleur: d.couleur,
    eligible: d.eligible,
    voix: voixParParti[idx],
    pourcentage: (voixParParti[idx] / totalVotantsCirco) * 100,
    siegesOrdinaires: 0,
    siegeFemme: 0,
  }));

  const quotientElectoral = Math.max(1, Math.floor(totalVotantsCirco / siegesOrdinaires));

  const eligibles = tous.filter((r) => r.eligible);

  for (const r of eligibles) r.siegesOrdinaires = Math.floor(r.voix / quotientElectoral);

  let attribues = eligibles.reduce((s, r) => s + r.siegesOrdinaires, 0);
  if (attribues > siegesOrdinaires) {
    const restes = eligibles
      .map((r) => ({ id: r.id, reste: r.voix % quotientElectoral }))
      .sort((a, b) => a.reste - b.reste);

    let toRemove = attribues - siegesOrdinaires;
    for (const x of restes) {
      if (toRemove <= 0) break;
      const r = eligibles.find((e) => e.id === x.id)!;
      if (r.siegesOrdinaires > 0) {
        r.siegesOrdinaires -= 1;
        toRemove -= 1;
      }
    }
  }

  let siegesRestants = siegesOrdinaires - eligibles.reduce((s, r) => s + r.siegesOrdinaires, 0);
  while (siegesRestants > 0) {
    let meilleur: ResultatCirco | null = null;
    let bestScore = -1;

    for (const r of eligibles) {
      const score = r.voix / (r.siegesOrdinaires + 1);
      if (score > bestScore) {
        bestScore = score;
        meilleur = r;
        continue;
      }
      if (score === bestScore && meilleur) {
        if (r.voix > meilleur.voix) {
          meilleur = r;
          continue;
        }
        if (r.voix === meilleur.voix) {
          const natR = DONNEES_ETAPE_1.find((d) => d.id === r.id)?.voixNational ?? 0;
          const natM = DONNEES_ETAPE_1.find((d) => d.id === meilleur.id)?.voixNational ?? 0;
          if (natR > natM) meilleur = r;
        }
      }
    }

    if (!meilleur) break;
    meilleur.siegesOrdinaires += 1;
    siegesRestants -= 1;
  }

  const gagnantFemme = eligibles.reduce((max, r) => {
    if (r.voix > max.voix) return r;
    if (r.voix === max.voix) {
      const natR = DONNEES_ETAPE_1.find((d) => d.id === r.id)?.voixNational ?? 0;
      const natM = DONNEES_ETAPE_1.find((d) => d.id === max.id)?.voixNational ?? 0;
      return natR > natM ? r : max;
    }
    return max;
  }, eligibles[0]);

  gagnantFemme.siegeFemme = 1;

  const votesElimines = tous.filter((r) => !r.eligible).reduce((s, r) => s + r.voix, 0);

  return {
    tous,
    eligibles,
    quotientElectoral,
    totalVotants: totalVotantsCirco,
    siegesOrdinaires,
    votesElimines,
  };
}

/* =========================
   PAGE / COMPONENT
========================= */

export default function ResultatsDemo() {
  const [ongletActif, setOngletActif] = useState<"eligibilite" | "national" | "circonscriptions">("eligibilite");
  const [circonscriptionSelectionnee, setCirconscriptionSelectionnee] = useState<Circonscription | null>(null);

  const eligibles = useMemo(() => DONNEES_ETAPE_1.filter((d) => d.eligible), []);
  const elimines = useMemo(() => DONNEES_ETAPE_1.filter((d) => !d.eligible), []);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl shadow-lg border p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Résultats Élections Législatives</h1>
              <p className="text-green-100 mt-2">LÉGISLATIVES Bénin 2026 - Démo “Tableaux par Étapes” (CENA)</p>
            </div>
            <div className="text-right">
              <div className="text-5xl font-bold">109</div>
              <div className="text-green-100">Sièges Totaux</div>
              <div className="text-sm text-green-200 mt-2">85 Ordinaires + 24 Femmes</div>
            </div>
          </div>
        </div>

        {/* Onglets */}
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              <button
                onClick={() => setOngletActif("eligibilite")}
                className={clsx(
                  "py-4 text-sm font-semibold border-b-2 transition-colors",
                  ongletActif === "eligibilite"
                    ? "border-green-600 text-green-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                )}
              >
                ÉTAPE 1 : Filtre d'Éligibilité
              </button>
              <button
                onClick={() => setOngletActif("national")}
                className={clsx(
                  "py-4 text-sm font-semibold border-b-2 transition-colors",
                  ongletActif === "national"
                    ? "border-green-600 text-green-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                )}
              >
                ÉTAPES 2 & 3 : Résultats Nationaux
              </button>
              <button
                onClick={() => setOngletActif("circonscriptions")}
                className={clsx(
                  "py-4 text-sm font-semibold border-b-2 transition-colors",
                  ongletActif === "circonscriptions"
                    ? "border-green-600 text-green-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                )}
              >
                Par Circonscription (24)
              </button>
            </nav>
          </div>

          <div className="p-6">
            {ongletActif === "eligibilite" && <Etape1Eligibilite eligibles={eligibles} elimines={elimines} />}
            {ongletActif === "national" && <ResultatsNationaux resultats={RESULTATS_NATIONAUX} />}
            {ongletActif === "circonscriptions" && (
              <ParCirconscription
                circonscriptions={CIRCONSCRIPTIONS}
                selection={circonscriptionSelectionnee}
                onSelect={setCirconscriptionSelectionnee}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================
   ÉTAPE 1 : ÉLIGIBILITÉ
========================= */

function Etape1Eligibilite({ eligibles, elimines }: { eligibles: DonneeEtape1[]; elimines: DonneeEtape1[] }) {
  const matrice = useMemo(() => genererMatriceEtape1(CIRCONSCRIPTIONS, ENTITES_POLITIQUES), []);
  const [coalitionIds, setCoalitionIds] = useState<number[]>([]);

  const toggleCoalition = (id: number) => {
    setCoalitionIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-6">
      {/* Méthodologie */}
      <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-lg">
        <div className="flex items-start gap-3">
          <Info className="h-6 w-6 text-blue-600 flex-shrink-0 mt-1" />
          <div className="flex-1">
            <h3 className="text-lg font-bold text-blue-900 mb-3">ÉTAPE 1 : Méthodologie du Filtre d'Éligibilité</h3>
            <div className="space-y-3 text-sm text-blue-900">
              <div>
                <strong className="font-semibold">Cas Standard (Sans coalition) :</strong>
                <p className="mt-1">
                  Le parti doit obtenir <strong>≥ 20%</strong> des voix dans <strong>CHACUNE des 24 circonscriptions</strong>.
                </p>
              </div>
              <div>
                <strong className="font-semibold">Cas Coalition (Avec accord) :</strong>
                <ul className="mt-1 ml-4 space-y-1 list-disc">
                  <li>Chaque parti membre doit obtenir <strong>≥ 10%</strong> au plan National</li>
                  <li>
                    ET la <strong>Coalition</strong> doit obtenir <strong>≥ 20%</strong> dans chacune des 24 circonscriptions
                  </li>
                </ul>
              </div>
              <div className="pt-2 border-t border-blue-200">
                <strong className="font-semibold text-red-700">⚠️ Point Critique :</strong>
                <p className="mt-1">
                  Le Quotient Électoral (Étape 2) se calcule sur <strong>TOUS</strong> les suffrages (même partis éliminés),
                  mais la répartition des sièges ne concerne que les partis <strong>éligibles</strong>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
          <div className="flex items-center gap-3">
            <Users className="h-10 w-10 text-blue-600" />
            <div>
              <div className="text-sm font-medium text-blue-900">Total Candidatures</div>
              <div className="text-3xl font-bold text-blue-900 mt-1">{eligibles.length + elimines.length}</div>
            </div>
          </div>
        </div>

        <div className="bg-green-50 rounded-lg border border-green-200 p-6">
          <div className="flex items-center gap-3">
            <CheckCircle className="h-10 w-10 text-green-600" />
            <div>
              <div className="text-sm font-medium text-green-900">Candidatures Éligibles</div>
              <div className="text-3xl font-bold text-green-900 mt-1">{eligibles.length}</div>
            </div>
          </div>
        </div>

        <div className="bg-red-50 rounded-lg border border-red-200 p-6">
          <div className="flex items-center gap-3">
            <XCircle className="h-10 w-10 text-red-600" />
            <div>
              <div className="text-sm font-medium text-red-900">Candidatures Éliminées</div>
              <div className="text-3xl font-bold text-red-900 mt-1">{elimines.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== MATRICES TRÈS DÉTAILLÉES ===== */}
      <div className="space-y-6">
        <MatriceSansCoalition matrice={matrice} />
        <MatriceCoalition matrice={matrice} coalitionIds={coalitionIds} onToggleCoalition={toggleCoalition} />
      </div>

      {/* Tableau Éligibles & Éliminés (résumé) */}
      <EligiblesEtEliminesResume eligibles={eligibles} elimines={elimines} />
    </div>
  );
}

function LegendeSeuils() {
  return (
    <div className="flex flex-wrap gap-3 text-xs">
      <span className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-green-100 text-green-900 ring-1 ring-green-200">
        <span className="h-2 w-2 rounded-full bg-green-600" />
        ≥ 20% (Seuil circonscription)
      </span>
      <span className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-yellow-100 text-yellow-900 ring-1 ring-yellow-200">
        <span className="h-2 w-2 rounded-full bg-yellow-600" />
        10–19.99% (Seuil national coalition)
      </span>
      <span className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-red-100 text-red-900 ring-1 ring-red-200">
        <span className="h-2 w-2 rounded-full bg-red-600" />
        &lt; 10% (Insuffisant)
      </span>
    </div>
  );
}

/* =========================
   MATRICE SANS COALITION
========================= */

function MatriceSansCoalition({ matrice }: { matrice: MatriceEtape1 }) {
  const parties = ENTITES_POLITIQUES;
  const circos = CIRCONSCRIPTIONS;

  const recap = useMemo(() => {
    const out: Record<number, { count20: number; count10: number }> = {};
    for (const p of parties) out[p.id] = { count20: 0, count10: 0 };
    for (const c of circos) {
      for (const p of parties) {
        const cell = matrice.data[c.id]?.[p.id];
        if (!cell) continue;
        if (cell.pct >= 20) out[p.id].count20 += 1;
        if (cell.pct >= 10) out[p.id].count10 += 1;
      }
    }
    return out;
  }, [matrice]);

  return (
    <div className="bg-white rounded-lg border shadow-sm">
      <div className="bg-gray-50 border-b px-6 py-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Info className="h-5 w-5 text-gray-700" />
              Tableau détaillé (Sans coalition) — Voix & % par Circonscription
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Matrice 24 × {parties.length} : chaque cellule = <strong>voix</strong> et <strong>%</strong> (entre parenthèses).
              Les couleurs montrent l’atteinte des seuils.
            </p>
          </div>
          <LegendeSeuils />
        </div>
      </div>

      <div className="px-6 py-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-900">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-700 mt-0.5" />
            <div>
              <div className="font-semibold">Règle “Sans coalition”</div>
              <div className="mt-1">
                Un parti est <strong>éligible</strong> si et seulement si il obtient <strong>≥ 20%</strong> dans <strong>chacune</strong> des 24
                circonscriptions.
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="max-h-[560px] overflow-auto">
          <table className="min-w-[1100px] w-full border-collapse">
            <thead className="bg-white sticky top-0 z-20">
              <tr className="bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase sticky left-0 z-30 bg-gray-50 border-b">
                  Circonscription
                </th>
                {parties.map((p) => (
                  <th key={p.id} className="px-4 py-3 text-center text-xs font-semibold text-gray-700 uppercase border-b">
                    <div className="font-bold">{p.sigle}</div>
                    <div className="text-[10px] font-normal text-gray-500">({p.numero})</div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {circos.map((circo) => (
                <tr key={circo.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-900 sticky left-0 z-10 bg-white border-r">
                    <div className="font-semibold">{circo.nom}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      Votants (démo): {matrice.totalVotants[circo.id]?.toLocaleString()}
                    </div>
                  </td>

                  {parties.map((p) => {
                    const cell = matrice.data[circo.id]?.[p.id];
                    const voix = cell?.voix ?? 0;
                    const pct = cell?.pct ?? 0;
                    return (
                      <td key={p.id} className="px-4 py-3 text-center">
                        <div className={clsx("inline-flex items-center justify-center px-2 py-2 rounded-md text-xs font-semibold", pctClass(pct))}>
                          {formatCell(voix, pct)}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>

            <tfoot className="bg-gray-50">
              <tr className="border-t">
                <td className="px-4 py-3 text-xs font-bold text-gray-700 uppercase sticky left-0 z-10 bg-gray-50 border-r">
                  Récap (nb circos)
                </td>
                {parties.map((p) => (
                  <td key={p.id} className="px-4 py-3 text-center">
                    <div className="text-xs text-gray-700">
                      <div className="font-semibold">
                        ≥20%: <span className="text-green-700">{recap[p.id].count20}</span>/24
                      </div>
                      <div className="font-semibold">
                        ≥10%: <span className="text-yellow-700">{recap[p.id].count10}</span>/24
                      </div>
                    </div>
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div className="px-6 py-4 border-t bg-white">
        <div className="text-xs text-gray-600">
          Note: cette matrice est une <strong>démo</strong> (données simulées) destinée à illustrer les seuils d’éligibilité.
        </div>
      </div>
    </div>
  );
}

/* =========================
   MATRICE COALITION (avec accord)
========================= */

function MatriceCoalition({
  matrice,
  coalitionIds,
  onToggleCoalition,
}: {
  matrice: MatriceEtape1;
  coalitionIds: number[];
  onToggleCoalition: (id: number) => void;
}) {
  const parties = ENTITES_POLITIQUES;
  const circos = CIRCONSCRIPTIONS;

  const selected = parties.filter((p) => coalitionIds.includes(p.id));
  const hasCoalition = selected.length >= 2;

  const natById = useMemo(() => {
    const map: Record<number, { pct: number; voix: number }> = {};
    for (const d of DONNEES_ETAPE_1) map[d.id] = { pct: d.pourcentage, voix: d.voixNational };
    return map;
  }, []);

  const coalitionRecap = useMemo(() => {
    const byCirco: Record<number, { pct: number; voix: number; ok20: boolean }> = {};
    if (!hasCoalition) return { byCirco, countOK20: 0 };

    let countOK20 = 0;
    for (const c of circos) {
      let voixSum = 0;
      let pctSum = 0;

      for (const p of selected) {
        const cell = matrice.data[c.id]?.[p.id];
        if (!cell) continue;
        voixSum += cell.voix;
        pctSum += cell.pct;
      }

      const ok20 = pctSum >= 20;
      if (ok20) countOK20 += 1;

      byCirco[c.id] = { voix: voixSum, pct: pctSum, ok20 };
    }

    return { byCirco, countOK20 };
  }, [hasCoalition, circos, selected, matrice]);

  return (
    <div className="bg-white rounded-lg border shadow-sm">
      <div className="bg-gray-50 border-b px-6 py-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Info className="h-5 w-5 text-gray-700" />
              Tableau (Avec accord / Coalition)
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Définissez une coalition (au moins 2 partis) pour visualiser:{" "}
              <strong>Σ coalition par circo</strong> (≥20%) et <strong>≥10% national</strong> par membre.
            </p>
          </div>
          <LegendeSeuils />
        </div>
      </div>

      {/* Sélection coalition */}
      <div className="px-6 py-4 border-b">
        <div className="text-sm font-semibold text-gray-800 mb-3">Sélection des partis en coalition (accord)</div>
        <div className="flex flex-wrap gap-3">
          {parties.map((p) => (
            <label
              key={p.id}
              className={clsx(
                "inline-flex items-center gap-2 px-3 py-2 rounded-full border text-sm cursor-pointer select-none",
                coalitionIds.includes(p.id) ? "border-green-400 bg-green-50" : "border-gray-200 bg-white hover:bg-gray-50"
              )}
            >
              <input
                type="checkbox"
                className="h-4 w-4"
                checked={coalitionIds.includes(p.id)}
                onChange={() => onToggleCoalition(p.id)}
              />
              <span className="font-semibold">{p.sigle}</span>
            </label>
          ))}
        </div>

        {/* Condition nationale */}
        <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-900">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-700 mt-0.5" />
            <div className="space-y-2">
              <div className="font-semibold">Règle “Avec accord / coalition”</div>
              <div>1) Chaque membre : <strong>≥ 10% au national</strong></div>
              <div>2) Coalition : <strong>≥ 20% dans chacune des 24 circonscriptions</strong></div>

              <div className="pt-2 border-t border-blue-200">
                <div className="font-semibold">Vérification (national ≥10%)</div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {selected.length === 0 ? (
                    <span className="text-xs text-blue-800">Aucun membre sélectionné.</span>
                  ) : (
                    selected.map((p) => {
                      const nat = natById[p.id] ?? { pct: 0, voix: 0 };
                      const cls =
                        nat.pct >= 10
                          ? "bg-yellow-100 text-yellow-900 ring-1 ring-yellow-200"
                          : "bg-red-100 text-red-900 ring-1 ring-red-200";
                      return (
                        <span key={p.id} className={clsx("inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold", cls)}>
                          {p.sigle}: {nat.pct.toFixed(2)}%
                        </span>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Etat vide demandé */}
      {!hasCoalition ? (
        <div className="p-6">
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-6 w-6 text-gray-600 mt-0.5" />
              <div>
                <div className="font-bold text-gray-800">Tableau coalition vide (en attente d’accord)</div>
                <div className="text-sm text-gray-600 mt-1">
                  Sélectionnez <strong>au moins 2</strong> partis ci-dessus pour calculer la coalition. Pour le moment, on laisse
                  ce tableau vide comme demandé.
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <div className="max-h-[520px] overflow-auto">
              <table className="min-w-[1100px] w-full border-collapse">
                <thead className="bg-white sticky top-0 z-20">
                  <tr className="bg-gray-50">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase sticky left-0 z-30 bg-gray-50 border-b">
                      Circonscription
                    </th>

                    {selected.map((p) => (
                      <th key={p.id} className="px-4 py-3 text-center text-xs font-semibold text-gray-700 uppercase border-b">
                        <div className="font-bold">{p.sigle}</div>
                        <div className="text-[10px] font-normal text-gray-500">Membre</div>
                      </th>
                    ))}

                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 uppercase border-b">
                      Coalition (Σ)
                      <div className="text-[10px] font-normal text-gray-500">Seuil ≥20% / circo</div>
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {circos.map((circo) => {
                    const coal = coalitionRecap.byCirco[circo.id] ?? { pct: 0, voix: 0, ok20: false };
                    return (
                      <tr key={circo.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-900 sticky left-0 z-10 bg-white border-r">
                          <div className="font-semibold">{circo.nom}</div>
                        </td>

                        {selected.map((p) => {
                          const cell = matrice.data[circo.id]?.[p.id];
                          const voix = cell?.voix ?? 0;
                          const pct = cell?.pct ?? 0;
                          return (
                            <td key={p.id} className="px-4 py-3 text-center">
                              <div className={clsx("inline-flex items-center justify-center px-2 py-2 rounded-md text-xs font-semibold", pctClass(pct))}>
                                {formatCell(voix, pct)}
                              </div>
                            </td>
                          );
                        })}

                        <td className="px-4 py-3 text-center">
                          <div className={clsx("inline-flex items-center justify-center px-2 py-2 rounded-md text-xs font-bold", pctClass(coal.pct))}>
                            {formatCell(coal.voix, coal.pct)}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>

                <tfoot className="bg-gray-50">
                  <tr className="border-t">
                    <td className="px-4 py-3 text-xs font-bold text-gray-700 uppercase sticky left-0 z-10 bg-gray-50 border-r">
                      Coalition (≥20% / 24)
                    </td>
                    <td colSpan={selected.length} className="px-4 py-3 text-center text-sm text-gray-700">
                      Circonscriptions valides (coalition):{" "}
                      <span className={clsx("font-bold", coalitionRecap.countOK20 === 24 ? "text-green-700" : "text-red-700")}>
                        {coalitionRecap.countOK20}
                      </span>
                      /24
                    </td>
                    <td className="px-4 py-3 text-center text-sm font-bold text-gray-900">
                      {coalitionRecap.countOK20 === 24 ? (
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-900 ring-1 ring-green-200">
                          <CheckCircle className="h-4 w-4" />
                          Coalition ÉLIGIBLE
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 text-red-900 ring-1 ring-red-200">
                          <XCircle className="h-4 w-4" />
                          Coalition NON éligible
                        </span>
                      )}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className="px-6 py-4 border-t bg-white">
            <div className="text-xs text-gray-600">Note: la somme (Σ) est une approximation (démo) basée sur la matrice affichée.</div>
          </div>
        </>
      )}
    </div>
  );
}

/* =========================
   RÉSUMÉ : Éligibles / Éliminés
========================= */

function EligiblesEtEliminesResume({ eligibles, elimines }: { eligibles: DonneeEtape1[]; elimines: DonneeEtape1[] }) {
  const totalCandidatures = eligibles.length + elimines.length;

  return (
    <div className="space-y-6">
      {/* Tableau Éligibles */}
      <div className="bg-white rounded-lg border shadow-sm">
        <div className="bg-green-50 border-b border-green-200 px-6 py-4">
          <h3 className="text-lg font-bold text-green-900 flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Candidatures Éligibles - Qualifiées pour la Répartition des Sièges
          </h3>
          <p className="text-sm text-green-800 mt-1">Résumé issu du filtre (éligibilité). Voir la matrice au-dessus pour le détail circo par circo.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">N°</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Parti Politique</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase">% National</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Voix National</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Circos Valides</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700 uppercase">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {eligibles.map((entite) => (
                <tr key={entite.id} className="hover:bg-green-50">
                  <td className="px-6 py-4 text-sm font-bold text-gray-900">{entite.numero}</td>
                  <td className="px-6 py-4">
                    <div className="font-semibold text-gray-900">{entite.sigle}</div>
                    <div className="text-xs text-gray-500">{entite.nom}</div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-sm font-semibold text-green-900">
                      {entite.pourcentage.toFixed(2)}%
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-medium text-gray-900">{entite.voixNational.toLocaleString()}</td>
                  <td className="px-6 py-4 text-right">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-sm font-semibold text-green-900">
                      {entite.circosValides} / 24
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-600 text-white text-xs font-bold">
                      <CheckCircle className="h-3 w-3" />
                      ÉLIGIBLE
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>

            <tfoot>
              <tr className="border-t-2 border-gray-300 bg-gray-50 font-bold">
                <td colSpan={2} className="px-6 py-4 text-sm text-gray-900 uppercase">
                  TOTAL (éligibles)
                </td>
                <td className="px-6 py-4 text-right text-sm text-gray-900">—</td>
                <td className="px-6 py-4 text-right text-sm text-gray-900">—</td>
                <td className="px-6 py-4 text-right text-sm text-gray-900">
                  {eligibles.reduce((s, e) => s + e.circosValides, 0)} / {24 * Math.max(1, eligibles.length)}
                </td>
                <td className="px-6 py-4 text-center text-sm text-green-700">
                  {eligibles.length} / {totalCandidatures}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Tableau Éliminés */}
      {elimines.length > 0 && (
        <div className="bg-white rounded-lg border shadow-sm">
          <div className="bg-red-50 border-b border-red-200 px-6 py-4">
            <h3 className="text-lg font-bold text-red-900 flex items-center gap-2">
              <XCircle className="h-5 w-5" />
              Candidatures Éliminées - Non Qualifiées
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">N°</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Parti Politique</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase">% National</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Circos Valides</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Motif Élimination</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {elimines.map((entite) => (
                  <tr key={entite.id} className="hover:bg-red-50">
                    <td className="px-6 py-4 text-sm font-bold text-gray-900">{entite.numero}</td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900">{entite.sigle}</div>
                      <div className="text-xs text-gray-500">{entite.nom}</div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-red-100 text-sm font-semibold text-red-900">
                        {entite.pourcentage.toFixed(2)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-red-100 text-sm font-semibold text-red-900">
                        {entite.circosValides} / 24
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-red-700 font-medium">{entite.raison}</td>
                  </tr>
                ))}
              </tbody>

              <tfoot>
                <tr className="border-t-2 border-gray-300 bg-gray-50 font-bold">
                  <td colSpan={5} className="px-6 py-4 text-sm text-red-900 uppercase">
                    TOTAL (éliminées): {elimines.length}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================
   ÉTAPES 2 & 3 : NATIONAL
========================= */

function ResultatsNationaux({ resultats }: { resultats: ResultatNational[] }) {
  const totalSieges = resultats.reduce((sum, r) => sum + r.siegesOrdinaires + r.siegesFemmes, 0);
  const totalSiegesOrdinaires = resultats.reduce((sum, r) => sum + r.siegesOrdinaires, 0);
  const totalSiegesFemmes = resultats.reduce((sum, r) => sum + r.siegesFemmes, 0);

  const classement = [...resultats].sort((a, b) => {
    const ta = a.siegesOrdinaires + a.siegesFemmes;
    const tb = b.siegesOrdinaires + b.siegesFemmes;
    if (tb !== ta) return tb - ta;
    return b.voix - a.voix;
  });

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-lg">
        <div className="flex items-start gap-3">
          <Info className="h-6 w-6 text-blue-600 flex-shrink-0 mt-1" />
          <div className="flex-1">
            <h3 className="text-lg font-bold text-blue-900 mb-3">ÉTAPES 2 & 3 : Méthodologie de Répartition des Sièges</h3>
            <div className="space-y-3 text-sm text-blue-900">
              <div>
                <strong className="font-semibold">ÉTAPE 2 : Sièges Ordinaires (85 sièges)</strong>
                <ul className="mt-1 ml-4 space-y-1 list-disc">
                  <li>Dans chaque circonscription : <strong>Sièges totaux - 1</strong></li>
                  <li>Quotient Électoral = Total Suffrages Exprimés ÷ Sièges ordinaires à distribuer</li>
                  <li>Distribution au Quotient + <strong>Plus forte moyenne</strong> pour les sièges restants</li>
                </ul>
              </div>
              <div>
                <strong className="font-semibold">ÉTAPE 3 : Siège Femme (24 sièges = 1 par circonscription)</strong>
                <ul className="mt-1 ml-4 space-y-1 list-disc">
                  <li>Attribution indépendante de l'Étape 2</li>
                  <li>
                    Méthode : <strong>Winner Takes All</strong> (au parti éligible le plus voté dans la circonscription)
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg border border-green-200 p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-medium text-green-900">Total Sièges Attribués</div>
            <div className="text-5xl font-bold text-green-900 mt-2">{totalSieges} / 109</div>
            <div className="text-sm text-green-700 mt-3 space-y-1">
              <div>• Sièges Ordinaires (Étape 2): <strong>{totalSiegesOrdinaires}</strong> / 85</div>
              <div>• Sièges Femmes (Étape 3): <strong>{totalSiegesFemmes}</strong> / 24</div>
            </div>
          </div>
          <Award className="h-24 w-24 text-green-600" />
        </div>
      </div>

      <div className="bg-white rounded-lg border shadow-sm">
        <div className="bg-gray-50 border-b px-6 py-4">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Répartition Nationale des 109 Sièges
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Rang</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Parti</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Voix</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Sièges Ordinaires</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Sièges Femmes</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Total</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase">% Sièges</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {classement.map((r, idx) => {
                const total = r.siegesOrdinaires + r.siegesFemmes;
                const pct = (total / 109) * 100;
                return (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-green-100 text-sm font-bold text-green-900">
                        {idx + 1}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900">{r.sigle}</div>
                      <div className="text-xs text-gray-500">{r.nom}</div>
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-medium text-gray-900">{r.voix.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right text-lg font-semibold text-gray-900">{r.siegesOrdinaires}</td>
                    <td className="px-6 py-4 text-right text-lg font-semibold text-green-700">{r.siegesFemmes}</td>
                    <td className="px-6 py-4 text-right">
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-lg font-bold text-green-900">
                        {total}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-semibold text-gray-700">{pct.toFixed(1)}%</td>
                  </tr>
                );
              })}
            </tbody>

            <tfoot>
              <tr className="border-t-2 border-gray-300 bg-gray-50 font-bold">
                <td colSpan={3} className="px-6 py-4 text-sm text-gray-900 uppercase">
                  TOTAL
                </td>
                <td className="px-6 py-4 text-right text-lg text-gray-900">{totalSiegesOrdinaires}</td>
                <td className="px-6 py-4 text-right text-lg text-green-700">{totalSiegesFemmes}</td>
                <td className="px-6 py-4 text-right text-lg text-green-900">{totalSieges}</td>
                <td className="px-6 py-4 text-right text-sm text-gray-900">100%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}

/* =========================
   PAR CIRCONSCRIPTION
========================= */

function ParCirconscription({
  circonscriptions,
  selection,
  onSelect,
}: {
  circonscriptions: Circonscription[];
  selection: Circonscription | null;
  onSelect: (c: Circonscription) => void;
}) {
  const byDept = useMemo(() => {
    return circonscriptions.reduce((acc, circo) => {
      const key = circo.departement;
      if (!acc[key]) acc[key] = [];
      acc[key].push(circo);
      return acc;
    }, {} as Record<string, Circonscription[]>);
  }, [circonscriptions]);

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-lg">
        <div className="flex items-start gap-3">
          <Info className="h-6 w-6 text-blue-600 flex-shrink-0 mt-1" />
          <div className="flex-1">
            <h3 className="text-lg font-bold text-blue-900 mb-3">Résultats Par Circonscription</h3>
            <p className="text-sm text-blue-900">
              Sélectionnez une circonscription pour voir le détail (QE, votes, % et sièges).{" "}
              <strong>QE calculé sur tous les suffrages</strong>, sièges distribués uniquement aux <strong>éligibles</strong>.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border shadow-sm">
        <div className="bg-gray-50 border-b px-6 py-4">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            24 Circonscriptions Électorales - Total: 109 Sièges
          </h3>
          <p className="text-sm text-gray-600 mt-1">Total Inscrits National: 7 834 608 électeurs (hors diaspora)</p>
        </div>

        <div className="p-6 space-y-4">
          {Object.entries(byDept).map(([departement, circos]) => (
            <div key={departement} className="space-y-2">
              <h4 className="text-sm font-bold text-gray-700 uppercase px-2 bg-gray-100 py-2 rounded">{departement}</h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {circos.map((circo) => (
                  <button
                    key={circo.id}
                    onClick={() => onSelect(circo)}
                    className={clsx(
                      "text-left p-4 rounded-lg border-2 transition-all",
                      selection?.id === circo.id
                        ? "border-green-500 bg-green-50 shadow-md"
                        : "border-gray-200 hover:border-green-300 hover:bg-gray-50"
                    )}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900">{circo.nom}</div>
                        <div className="text-xs text-gray-600 mt-1">{circo.inscrits.toLocaleString()} inscrits</div>
                      </div>
                      <div className="ml-3">
                        <div className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-green-100 text-green-900 font-bold">
                          {circo.sieges}
                        </div>
                        <div className="text-xs text-center text-gray-500 mt-1">sièges</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {selection && <DetailCirconscription circonscription={selection} />}
    </div>
  );
}

/* =========================
   DETAIL CIRCONSCRIPTION
========================= */

function DetailCirconscription({ circonscription }: { circonscription: Circonscription }) {
  const data = useMemo(() => genererResultatsCirconscription(circonscription), [circonscription]);

  const { eligibles, quotientElectoral, totalVotants, siegesOrdinaires, votesElimines } = data;

  const totalSieges = eligibles.reduce((sum, r) => sum + r.siegesOrdinaires + r.siegeFemme, 0);
  const totalOrdinaires = eligibles.reduce((sum, r) => sum + r.siegesOrdinaires, 0);
  const totalFemmes = eligibles.reduce((sum, r) => sum + r.siegeFemme, 0);

  return (
    <div className="bg-white rounded-lg border shadow-sm">
      <div className="bg-gradient-to-r from-green-50 to-green-100 border-b border-green-200 px-6 py-4">
        <h3 className="text-xl font-bold text-green-900">{circonscription.nom}</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3 text-sm">
          <div>
            <span className="text-green-700">Sièges totaux:</span>
            <strong className="ml-2 text-green-900">{circonscription.sieges}</strong>
          </div>
          <div>
            <span className="text-green-700">Inscrits:</span>
            <strong className="ml-2 text-green-900">{circonscription.inscrits.toLocaleString()}</strong>
          </div>
          <div>
            <span className="text-green-700">Votants:</span>
            <strong className="ml-2 text-green-900">{totalVotants.toLocaleString()}</strong>
          </div>
          <div>
            <span className="text-green-700">Participation:</span>
            <strong className="ml-2 text-green-900">{((totalVotants / circonscription.inscrits) * 100).toFixed(1)}%</strong>
          </div>
        </div>
      </div>

      <div className="bg-yellow-50 border-b border-yellow-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <Calculator className="h-6 w-6 text-yellow-700" />
          <div>
            <div className="text-sm font-semibold text-yellow-900">Quotient Électoral (Étape 2)</div>
            <div className="text-lg font-bold text-yellow-900 mt-1">{quotientElectoral.toLocaleString()} voix</div>
            <div className="text-xs text-yellow-700 mt-1">
              Calculé sur: {totalVotants.toLocaleString()} suffrages exprimés ÷ {siegesOrdinaires} sièges ordinaires
              <span className="ml-2">• Votes partis éliminés inclus: {votesElimines.toLocaleString()} voix</span>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Parti (éligibles)</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Voix</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase">%</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Sièges Ordinaires</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Siège Femme</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Total</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {eligibles
              .slice()
              .sort((a, b) => b.voix - a.voix)
              .map((r) => {
                const total = r.siegesOrdinaires + r.siegeFemme;
                return (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900">{r.sigle}</div>
                      <div className="text-xs text-gray-500">{r.nom}</div>
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-medium text-gray-900">{r.voix.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-sm font-semibold text-gray-700">{r.pourcentage.toFixed(2)}%</span>
                    </td>
                    <td className="px-6 py-4 text-right text-lg font-semibold text-gray-900">{r.siegesOrdinaires}</td>
                    <td className="px-6 py-4 text-right text-lg font-semibold text-green-700">
                      {r.siegeFemme}
                      {r.siegeFemme === 1 && <span className="ml-2 text-xs text-green-700">★</span>}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-lg font-bold text-green-900">
                        {total}
                      </span>
                    </td>
                  </tr>
                );
              })}
          </tbody>

          <tfoot>
            <tr className="border-t-2 border-gray-300 bg-gray-50 font-bold">
              <td className="px-6 py-4 text-sm text-gray-900 uppercase">TOTAL</td>
              <td className="px-6 py-4 text-right text-sm text-gray-900">{totalVotants.toLocaleString()}</td>
              <td className="px-6 py-4 text-right text-sm text-gray-900">100%</td>
              <td className="px-6 py-4 text-right text-lg text-gray-900">{totalOrdinaires}</td>
              <td className="px-6 py-4 text-right text-lg text-green-700">{totalFemmes}</td>
              <td className="px-6 py-4 text-right text-lg text-green-900">{totalSieges}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="bg-green-50 px-6 py-3 border-t border-green-200">
        <div className="flex items-center gap-2 text-xs text-green-800">
          <AlertCircle className="h-4 w-4" />
          <span>★ Le siège femme est attribué au parti éligible avec le plus de voix dans la circonscription (Winner Takes All).</span>
        </div>
      </div>
    </div>
  );
}
