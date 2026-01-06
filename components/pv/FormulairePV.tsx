"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { apiGet, apiPost, getActiveElectionId, type ApiEnvelope } from "@/lib/api";
import { toast } from "sonner";
import {
  Save,
  CheckCircle,
  ChevronLeft,
  Loader2,
  Trash2,
  RefreshCw,
  AlertCircle,
  X,
  Plus,
} from "lucide-react";

import ModeSelectorPV from "@/components/pv/ModeSelectorPV";
import AutocompleteWithCreate from "@/components/pv/AutocompleteWithCreate";

type ModePV = "arrondissement" | "village";

// ✅ Interface EntitePolitique (comme dans ton code qui marche)
interface EntitePolitique {
  id: number;
  nom: string;
  sigle: string;
  numero_ordre?: number;
  candidature_id: number; // ✅ IMPORTANT : ID de la candidature
}

interface LigneVillage {
  id: string;
  village_quartier_id: number | null;
  village_quartier_nom: string;
  voix: Record<number, number>; // entite_id => voix
  bulletins_nuls: number;
}

interface LignePoste {
  id: string;
  centre_vote_id: number | null;
  centre_vote_nom: string;
  poste_vote_id: number | null;
  poste_vote_nom: string;
  voix: Record<number, number>;
  bulletins_nuls: number;
}

interface Delegue {
  entite_id: number;
  nom: string;
  signature: boolean;
  motif_absence?: string;
}

interface FormulairePVProps {
  typeElection: "legislative" | "communale" | "presidentielle";
  mode: "create" | "edit";
  pvId?: number;
}

// ✅ Génération code PV avec 3 CHIFFRES (comme dans ton code)
function genererCodePV(
  typeElection: string,
  departementNom: string,
  communeNom: string,
  arrondissementNom: string
): string {
  const annee = new Date().getFullYear();

  const prefixes: Record<string, string> = {
    legislative: "LEG",
    communale: "COM",
    presidentielle: "PRES",
  };

  const prefixe = prefixes[typeElection] || "LEG";

  const dep = departementNom.substring(0, 3).toUpperCase().replace(/\s/g, "");
  const com = communeNom.substring(0, 3).toUpperCase().replace(/\s/g, "");
  const arr = arrondissementNom.substring(0, 3).toUpperCase().replace(/\s/g, "");

  // ✅ 3 CHIFFRES (000-999)
  const numero = Math.floor(Math.random() * 1000).toString().padStart(3, '0');

  return `PV-${prefixe}${annee}-${dep}-${com}-${arr}-${numero}`;
}

export default function FormulairePV({ typeElection, mode, pvId }: FormulairePVProps) {
  const router = useRouter();

  const [modePV, setModePV] = useState<ModePV>("arrondissement");
  const [loading, setLoading] = useState(mode === "edit");
  const [saving, setSaving] = useState(false);

  // Géographie
  const [departementNom, setDepartementNom] = useState("");
  const [departementId, setDepartementId] = useState<number | null>(null);
  const [communeNom, setCommuneNom] = useState("");
  const [communeId, setCommuneId] = useState<number | null>(null);
  const [arrondissementNom, setArrondissementNom] = useState("");
  const [arrondissementId, setArrondissementId] = useState<number | null>(null);
  const [villageNom, setVillageNom] = useState("");
  const [villageId, setVillageId] = useState<number | null>(null);

  const [codePV, setCodePV] = useState("");
  const [nombreInscrits, setNombreInscrits] = useState<number | "">("");

  // ✅ Coordonnateur (comme dans ton code)
  const [coordonnateur, setCoordonnateur] = useState("");
  const [coordonnateurId, setCoordonnateurId] = useState<number | null>(null);

  // Entités politiques
  const [entites, setEntites] = useState<EntitePolitique[]>([]);
  
  // Résultats
  const [lignesVillages, setLignesVillages] = useState<LigneVillage[]>([]);
  const [lignesPostes, setLignesPostes] = useState<LignePoste[]>([]);
  const [bulletinsBlancs, setBulletinsBlancs] = useState(0);

  // ✅ Délégués (comme dans ton code)
  const [delegues, setDelegues] = useState<Delegue[]>([]);

  // IDs utilisés
  const [villagesUtilises, setVillagesUtilises] = useState<number[]>([]);
  const [postesUtilises, setPostesUtilises] = useState<number[]>([]);

  // Alerte dépassement
  const [alerteDepassement, setAlerteDepassement] = useState<string | null>(null);

  // Dialog suppression
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [ligneToDelete, setLigneToDelete] = useState<string | null>(null);

  // ✅ Générer code PV (comme dans ton code)
  useEffect(() => {
    if (mode === "create" && departementNom && communeNom && arrondissementNom) {
      const code = genererCodePV(typeElection, departementNom, communeNom, arrondissementNom);
      setCodePV(code);
    }
  }, [mode, typeElection, departementNom, communeNom, arrondissementNom]);

  // ✅ Charger entités politiques (comme dans ton ElectionController)
  useEffect(() => {
    const fetchEntites = async () => {
      try {
        const electionId = getActiveElectionId();
        if (!electionId) {
          toast.error("Aucune élection active");
          return;
        }

        const response = await apiGet<ApiEnvelope<EntitePolitique[]>>(
          `/elections/${electionId}/entites-politiques`
        );

        if (response.success && response.data) {
          const sorted = response.data.sort((a, b) => 
            (a.numero_ordre || 0) - (b.numero_ordre || 0)
          );
          setEntites(sorted);
          
          // ✅ Initialiser les délégués (comme dans ton code)
          setDelegues(sorted.map(e => ({
            entite_id: e.id,
            nom: "",
            signature: false,
            motif_absence: "",
          })));
        }
      } catch (error: any) {
        console.error("Erreur entités:", error);
        toast.error("Impossible de charger les entités politiques");
      }
    };

    fetchEntites();
  }, []);

  // ✅ Charger nombre inscrits
  useEffect(() => {
    const fetchInscrits = async () => {
      const niveauId = modePV === "arrondissement" ? arrondissementId : villageId;
      const endpoint = modePV === "arrondissement" 
        ? `/geographie/arrondissements/${niveauId}/inscrits`
        : `/geographie/villages-quartiers/${niveauId}/inscrits`;

      if (!niveauId) return;

      try {
        const response = await apiGet<ApiEnvelope<{ nombre_inscrits: number }>>(endpoint);

        if (response.success && response.data) {
          setNombreInscrits(response.data.nombre_inscrits || 0);
        }
      } catch (error) {
        console.error("Erreur inscrits:", error);
      }
    };

    fetchInscrits();
  }, [modePV, arrondissementId, villageId]);

  // Vider tout
  const viderTout = useCallback(() => {
    setDepartementNom("");
    setDepartementId(null);
    setCommuneNom("");
    setCommuneId(null);
    setArrondissementNom("");
    setArrondissementId(null);
    setVillageNom("");
    setVillageId(null);
    setCodePV("");
    setNombreInscrits("");
    setCoordonnateur("");
    setCoordonnateurId(null);
    setLignesVillages([]);
    setLignesPostes([]);
    setBulletinsBlancs(0);
    setVillagesUtilises([]);
    setPostesUtilises([]);
    setAlerteDepassement(null);
    setDelegues(entites.map(e => ({
      entite_id: e.id,
      nom: "",
      signature: false,
      motif_absence: "",
    })));
  }, [entites]);

  // Reset au changement de mode
  useEffect(() => {
    viderTout();
  }, [modePV, viderTout]);

  // Calculs totaux
  const totaux = useMemo(() => {
    let votants = 0;
    let exprimes = 0;
    const voixParEntite: Record<number, number> = {};

    entites.forEach((e) => (voixParEntite[e.id] = 0));

    const lignes = modePV === "arrondissement" ? lignesVillages : lignesPostes;

    lignes.forEach((ligne) => {
      entites.forEach((e) => {
        const v = ligne.voix[e.id] || 0;
        voixParEntite[e.id] += v;
        exprimes += v;
      });

      votants += ligne.bulletins_nuls || 0;
    });

    votants += exprimes + bulletinsBlancs;

    const inscritsNum = typeof nombreInscrits === "number" ? nombreInscrits : 0;
    const tauxParticipation = inscritsNum > 0 ? (votants / inscritsNum) * 100 : 0;

    return {
      inscrits: inscritsNum,
      votants,
      exprimes,
      blancs: bulletinsBlancs,
      nuls: lignes.reduce((sum, l) => sum + (l.bulletins_nuls || 0), 0),
      tauxParticipation,
      voixParEntite,
    };
  }, [modePV, lignesVillages, lignesPostes, entites, bulletinsBlancs, nombreInscrits]);

  // Alerte dépassement
  useEffect(() => {
    if (totaux.votants > totaux.inscrits && totaux.inscrits > 0) {
      const depassement = totaux.votants - totaux.inscrits;
      const pourcentage = ((depassement / totaux.inscrits) * 100).toFixed(2);
      setAlerteDepassement(
        `⚠️ DÉPASSEMENT : ${depassement} votants de trop (${pourcentage}%). Vérifiez votre saisie !`
      );
    } else {
      setAlerteDepassement(null);
    }
  }, [totaux.votants, totaux.inscrits]);

  // ============ GESTION LIGNES VILLAGES ============

  const ajouterLigneVillage = useCallback(() => {
    const voixInitiales: Record<number, number> = {};
    entites.forEach((e) => (voixInitiales[e.id] = 0));

    setLignesVillages((prev) => [
      ...prev,
      {
        id: `village-${Date.now()}-${Math.random()}`,
        village_quartier_id: null,
        village_quartier_nom: "",
        voix: voixInitiales,
        bulletins_nuls: 0,
      },
    ]);
  }, [entites]);

  const updateLigneVillage = useCallback((ligneId: string, champ: string, valeur: any) => {
    setLignesVillages((prev) =>
      prev.map((l) => {
        if (l.id !== ligneId) return l;

        if (champ === "village") {
          if (l.village_quartier_id) {
            setVillagesUtilises((prevIds) => prevIds.filter((id) => id !== l.village_quartier_id));
          }
          if (valeur.id) {
            setVillagesUtilises((prevIds) => [...prevIds, valeur.id]);
          }

          return {
            ...l,
            village_quartier_id: valeur.id,
            village_quartier_nom: valeur.nom,
          };
        }

        if (champ === "voix") {
          return { ...l, voix: { ...l.voix, [valeur.entiteId]: valeur.nombre } };
        }

        if (champ === "bulletins_nuls") {
          return { ...l, bulletins_nuls: valeur };
        }

        return l;
      })
    );
  }, []);

  const deleteLigneVillage = useCallback((ligneId: string) => {
    setLignesVillages((prev) => {
      const ligne = prev.find((l) => l.id === ligneId);
      if (ligne?.village_quartier_id) {
        setVillagesUtilises((prevIds) => prevIds.filter((id) => id !== ligne.village_quartier_id));
      }
      return prev.filter((l) => l.id !== ligneId);
    });
  }, []);

  // ============ GESTION LIGNES POSTES ============

  const ajouterLignePoste = useCallback(() => {
    const voixInitiales: Record<number, number> = {};
    entites.forEach((e) => (voixInitiales[e.id] = 0));

    setLignesPostes((prev) => [
      ...prev,
      {
        id: `poste-${Date.now()}-${Math.random()}`,
        centre_vote_id: null,
        centre_vote_nom: "",
        poste_vote_id: null,
        poste_vote_nom: "",
        voix: voixInitiales,
        bulletins_nuls: 0,
      },
    ]);
  }, [entites]);

  const updateLignePoste = useCallback((ligneId: string, champ: string, valeur: any) => {
    setLignesPostes((prev) =>
      prev.map((l) => {
        if (l.id !== ligneId) return l;

        if (champ === "centre") {
          return {
            ...l,
            centre_vote_id: valeur.id,
            centre_vote_nom: valeur.nom,
            poste_vote_id: null,
            poste_vote_nom: "",
          };
        }

        if (champ === "poste") {
          if (l.poste_vote_id) {
            setPostesUtilises((prevIds) => prevIds.filter((id) => id !== l.poste_vote_id));
          }
          if (valeur.id) {
            setPostesUtilises((prevIds) => [...prevIds, valeur.id]);
          }

          return {
            ...l,
            poste_vote_id: valeur.id,
            poste_vote_nom: valeur.nom,
          };
        }

        if (champ === "voix") {
          return { ...l, voix: { ...l.voix, [valeur.entiteId]: valeur.nombre } };
        }

        if (champ === "bulletins_nuls") {
          return { ...l, bulletins_nuls: valeur };
        }

        return l;
      })
    );
  }, []);

  const deleteLignePoste = useCallback((ligneId: string) => {
    setLignesPostes((prev) => {
      const ligne = prev.find((l) => l.id === ligneId);
      if (ligne?.poste_vote_id) {
        setPostesUtilises((prevIds) => prevIds.filter((id) => id !== ligne.poste_vote_id));
      }
      return prev.filter((l) => l.id !== ligneId);
    });
  }, []);

  // ============ VALIDATION ============

  const validerFormulaire = (): string | null => {
    if (!codePV.trim()) return "Code PV manquant";
    if (!departementId || !communeId || !arrondissementId) return "Localisation incomplète";
    if (modePV === "village" && !villageId) return "Village/quartier requis";

    const lignes = modePV === "arrondissement" ? lignesVillages : lignesPostes;
    if (lignes.length === 0) return "Ajoutez au moins une ligne";

    if (modePV === "arrondissement") {
      const lignesSansVillage = lignesVillages.filter((l) => !l.village_quartier_id);
      if (lignesSansVillage.length > 0) return "Toutes les lignes doivent avoir un village";
    } else {
      const lignesSansPoste = lignesPostes.filter((l) => !l.poste_vote_id);
      if (lignesSansPoste.length > 0) return "Toutes les lignes doivent avoir un poste";
    }

    if (totaux.votants > totaux.inscrits && totaux.inscrits > 0) {
      const depassement = totaux.votants - totaux.inscrits;
      const pourcentage = (depassement / totaux.inscrits) * 100;
      if (pourcentage > 5) {
        return `Dépassement trop important : ${depassement} votants de trop (${pourcentage.toFixed(2)}%)`;
      }
    }

    return null;
  };

  // ============ SOUMISSION (comme dans ton code) ============

  const handleSubmit = async (statut: "brouillon" | "saisi") => {
    const erreur = validerFormulaire();
    if (erreur) {
      toast.error(erreur);
      return;
    }

    try {
      setSaving(true);

      const electionId = getActiveElectionId();
      if (!electionId) {
        toast.error("Aucune élection active");
        return;
      }

      const now = new Date().toISOString();
      
      let niveau: "arrondissement" | "village_quartier";
      let niveauId: number;

      if (modePV === "arrondissement") {
        niveau = "arrondissement";
        niveauId = arrondissementId!;
      } else {
        niveau = "village_quartier";
        niveauId = villageId!;
      }

      let lignes: any[] = [];

      if (modePV === "arrondissement") {
        lignes = lignesVillages.map((village, index) => ({
          village_quartier_id: village.village_quartier_id,
          poste_vote_id: null,
          centre_vote_id: null,
          ordre: index + 1,
          bulletins_nuls: village.bulletins_nuls,
          president_nom: null,
          president_signature_image: null,
          presidents_postes_text: null,
          // ✅ IMPORTANT : Utiliser candidature_id (comme dans ton code)
          resultats: Object.entries(village.voix).map(([entiteIdStr, voix]) => {
            const entiteId = parseInt(entiteIdStr);
            const entite = entites.find(e => e.id === entiteId);
            
            return {
              candidature_id: entite?.candidature_id || entiteId,
              nombre_voix: voix,
            };
          }),
        }));
      } else {
        let ordre = 1;
        for (const poste of lignesPostes) {
          lignes.push({
            village_quartier_id: null,
            poste_vote_id: poste.poste_vote_id,
            centre_vote_id: poste.centre_vote_id,
            ordre: ordre++,
            bulletins_nuls: poste.bulletins_nuls,
            president_nom: null,
            president_signature_image: null,
            presidents_postes_text: null,
            // ✅ IMPORTANT : Utiliser candidature_id
            resultats: Object.entries(poste.voix).map(([entiteIdStr, voix]) => {
              const entiteId = parseInt(entiteIdStr);
              const entite = entites.find(e => e.id === entiteId);
              
              return {
                candidature_id: entite?.candidature_id || entiteId,
                nombre_voix: voix,
              };
            }),
          });
        }
      }

      // ✅ Délégués (comme dans ton code)
      const deleguesPV = delegues
        .filter((d) => d.nom.trim() || d.signature || d.motif_absence)
        .map((d, index) => {
          const entite = entites.find((e) => e.id === d.entite_id);

          if (!entite) return null;

          return {
            parti_politique_id: entite.id,
            nom_signataire: d.nom.trim(),
            a_signe: d.signature,
            motif_absence: d.signature ? null : (d.motif_absence?.trim() || null),
            ordre: index + 1,
          };
        })
        .filter(Boolean);

      const inscrits = typeof nombreInscrits === "number" ? nombreInscrits : totaux.votants;

      const payload = {
        code: codePV.trim(),
        election_id: electionId,
        niveau,
        niveau_id: niveauId,
        coordonnateur: coordonnateur.trim(),
        date_compilation: now,
        numero_pv: codePV.trim() || null,
        nombre_inscrits: inscrits,
        nombre_votants: totaux.votants,
        nombre_suffrages_exprimes: totaux.exprimes,
        nombre_bulletins_nuls: totaux.nuls,
        observations: null,
        lignes,
        delegues: deleguesPV,
      };

      console.log("📤 Payload PV:", JSON.stringify(payload, null, 2));

      const response = await apiPost("/pv", payload);

      if (response.success) {
        toast.success("PV enregistré avec succès !");
        router.push(`/dashboard/${typeElection}/pv`);
      } else {
        throw new Error(response.message || "Erreur sauvegarde");
      }
    } catch (error: any) {
      console.error("❌ Erreur:", error);
      toast.error(error?.message || "Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-12 w-12 animate-spin text-benin-green-500" />
      </div>
    );
  }

  const lignesAffichees = modePV === "arrondissement" ? lignesVillages : lignesPostes;
  const peutAjouterLigne = entites.length > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => router.push(`/dashboard/${typeElection}/pv`)}
            className="rounded-lg p-2 hover:bg-gray-100"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {mode === "create" ? "Nouveau PV" : "Modifier PV"}
            </h1>
            <p className="text-sm text-gray-500 mt-1">Conforme spécimens CENA</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={viderTout}
            className="inline-flex items-center gap-2 rounded-lg border-2 border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw className="h-4 w-4" />
            Vider tout
          </button>

          <button
            type="button"
            onClick={() => handleSubmit("brouillon")}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg border-2 border-benin-yellow-500 bg-white px-4 py-2 text-sm font-semibold text-benin-yellow-700 hover:bg-benin-yellow-50 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? "Enregistrement..." : "Brouillon"}
          </button>

          <button
            type="button"
            onClick={() => handleSubmit("saisi")}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-benin-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-benin-green-700 disabled:opacity-50"
          >
            <CheckCircle className="h-4 w-4" />
            {saving ? "Validation..." : "Enregistrer"}
          </button>
        </div>
      </div>

      {/* Alerte dépassement */}
      {alerteDepassement && (
        <div className="rounded-lg border-2 border-red-300 bg-red-50 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-red-900">Dépassement détecté</p>
              <p className="text-sm text-red-700 mt-1">{alerteDepassement}</p>
            </div>
          </div>
        </div>
      )}

      {/* Alerte entités */}
      {entites.length === 0 && (
        <div className="rounded-lg border-2 border-red-300 bg-red-50 p-4">
          <p className="font-semibold text-red-900">Entités politiques non chargées</p>
        </div>
      )}

      {/* Mode */}
      <ModeSelectorPV mode={modePV} onChange={setModePV} disabled={mode === "edit"} />

      {/* Code PV */}
      <div className="rounded-xl bg-white p-6 shadow-sm border">
        <h3 className="text-lg font-bold mb-4">Numéro du PV</h3>
        <input
          type="text"
          value={codePV}
          disabled
          placeholder="Sélectionnez la localisation"
          className="w-full rounded-lg border bg-gray-50 px-4 py-2 text-sm font-mono text-gray-600 cursor-not-allowed"
        />
      </div>

      {/* Géographie */}
      <div className="rounded-xl bg-white p-6 shadow-sm border">
        <h3 className="text-lg font-bold mb-4">Localisation</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AutocompleteWithCreate
            label="Département"
            value={departementNom}
            onChange={(nom, id) => {
              setDepartementNom(nom);
              setDepartementId(id);
              setCommuneNom("");
              setCommuneId(null);
              setArrondissementNom("");
              setArrondissementId(null);
              setVillageNom("");
              setVillageId(null);
            }}
            apiEndpoint="/geographie/departements"
            required
          />

          <AutocompleteWithCreate
            label="Commune"
            value={communeNom}
            onChange={(nom, id) => {
              setCommuneNom(nom);
              setCommuneId(id);
              setArrondissementNom("");
              setArrondissementId(null);
              setVillageNom("");
              setVillageId(null);
            }}
            apiEndpoint="/geographie/communes"
            filters={{ departement_id: departementId }}
            required
            disabled={!departementId}
          />

          <AutocompleteWithCreate
            label="Arrondissement/Zone"
            value={arrondissementNom}
            onChange={(nom, id) => {
              setArrondissementNom(nom);
              setArrondissementId(id);
              setVillageNom("");
              setVillageId(null);
            }}
            apiEndpoint="/geographie/arrondissements"
            filters={{ commune_id: communeId }}
            required
            disabled={!communeId}
          />

          {modePV === "village" && (
            <AutocompleteWithCreate
              label="Village/Quartier"
              value={villageNom}
              onChange={(nom, id) => {
                setVillageNom(nom);
                setVillageId(id);
              }}
              apiEndpoint="/geographie/villages-quartiers"
              filters={{ arrondissement_id: arrondissementId }}
              required
              disabled={!arrondissementId}
            />
          )}
        </div>

        {nombreInscrits !== "" && nombreInscrits > 0 && (
          <div className="mt-4 rounded-lg bg-blue-50 border border-blue-200 p-3">
            <p className="text-sm text-blue-900">
              <span className="font-semibold">Électeurs inscrits:</span>{" "}
              {nombreInscrits.toLocaleString()}
            </p>
          </div>
        )}
      </div>

      {/* ✅ Coordonnateur (comme dans ton code) */}
      <div className="rounded-xl bg-white p-6 shadow-sm border">
        <h3 className="text-lg font-bold mb-4">Coordonnateur</h3>
        <AutocompleteWithCreate
          label="Nom du coordonnateur"
          value={coordonnateur}
          onChange={(nom, id) => {
            setCoordonnateur(nom);
            setCoordonnateurId(id || null);
          }}
          apiEndpoint="/geographie/coordonnateurs"
          filters={{ arrondissement_id: arrondissementId }}
          placeholder="Sélectionner un coordonnateur"
          disabled={!arrondissementId}
        />
      </div>

      {/* Tableau résultats */}
      <div className="rounded-xl bg-white p-6 shadow-sm border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">
            {modePV === "arrondissement" ? "Résultats par village/quartier" : "Résultats par poste"}
          </h3>
          <button
            type="button"
            onClick={modePV === "arrondissement" ? ajouterLigneVillage : ajouterLignePoste}
            disabled={!peutAjouterLigne}
            className="inline-flex items-center gap-2 rounded-lg bg-benin-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-benin-green-700 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Ajouter une ligne
          </button>
        </div>

        {lignesAffichees.length === 0 ? (
          <div className="rounded-lg border-2 border-dashed border-gray-300 p-8 text-center">
            <p className="text-gray-500">Cliquez sur &quot;Ajouter une ligne&quot;</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase">
                    {modePV === "arrondissement" ? "Village/Quartier" : "Centre - Poste"}
                  </th>
                  {entites.map((e) => (
                    <th
                      key={e.id}
                      className="px-3 py-2 text-center text-xs font-semibold text-gray-700 uppercase"
                    >
                      {e.sigle}
                    </th>
                  ))}
                  <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 uppercase">
                    Nuls
                  </th>
                  <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {modePV === "arrondissement"
                  ? lignesVillages.map((ligne) => (
                      <tr key={ligne.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-3 py-2">
                          <AutocompleteWithCreate
                            label=""
                            value={ligne.village_quartier_nom}
                            onChange={(nom, id) =>
                              updateLigneVillage(ligne.id, "village", { nom, id })
                            }
                            apiEndpoint="/geographie/villages-quartiers"
                            filters={{ arrondissement_id: arrondissementId }}
                            excludeIds={villagesUtilises}
                            placeholder="Sélectionner..."
                            required
                          />
                        </td>

                        {entites.map((e) => (
                          <td key={e.id} className="px-3 py-2">
                            <input
                              type="number"
                              min={0}
                              value={ligne.voix[e.id] || 0}
                              onChange={(ev) =>
                                updateLigneVillage(ligne.id, "voix", {
                                  entiteId: e.id,
                                  nombre: Number(ev.target.value || 0),
                                })
                              }
                              className="w-full rounded border border-gray-300 px-2 py-1 text-center text-sm"
                            />
                          </td>
                        ))}

                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min={0}
                            value={ligne.bulletins_nuls || 0}
                            onChange={(ev) =>
                              updateLigneVillage(
                                ligne.id,
                                "bulletins_nuls",
                                Number(ev.target.value || 0)
                              )
                            }
                            className="w-full rounded border border-gray-300 px-2 py-1 text-center text-sm"
                          />
                        </td>

                        <td className="px-3 py-2 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              setLigneToDelete(ligne.id);
                              setShowDeleteConfirm(true);
                            }}
                            className="rounded p-1 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  : lignesPostes.map((ligne) => (
                      <tr key={ligne.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-3 py-2 space-y-2">
                          <AutocompleteWithCreate
                            label=""
                            value={ligne.centre_vote_nom}
                            onChange={(nom, id) =>
                              updateLignePoste(ligne.id, "centre", { nom, id })
                            }
                            apiEndpoint="/geographie/centres-vote"
                            filters={{ village_quartier_id: villageId }}
                            placeholder="Centre..."
                            required
                          />

                          <AutocompleteWithCreate
                            label=""
                            value={ligne.poste_vote_nom}
                            onChange={(nom, id) => updateLignePoste(ligne.id, "poste", { nom, id })}
                            apiEndpoint="/geographie/postes-vote"
                            filters={{ centre_vote_id: ligne.centre_vote_id }}
                            excludeIds={postesUtilises}
                            placeholder="Poste..."
                            required
                            disabled={!ligne.centre_vote_id}
                          />
                        </td>

                        {entites.map((e) => (
                          <td key={e.id} className="px-3 py-2">
                            <input
                              type="number"
                              min={0}
                              value={ligne.voix[e.id] || 0}
                              onChange={(ev) =>
                                updateLignePoste(ligne.id, "voix", {
                                  entiteId: e.id,
                                  nombre: Number(ev.target.value || 0),
                                })
                              }
                              className="w-full rounded border border-gray-300 px-2 py-1 text-center text-sm"
                            />
                          </td>
                        ))}

                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min={0}
                            value={ligne.bulletins_nuls || 0}
                            onChange={(ev) =>
                              updateLignePoste(
                                ligne.id,
                                "bulletins_nuls",
                                Number(ev.target.value || 0)
                              )
                            }
                            className="w-full rounded border border-gray-300 px-2 py-1 text-center text-sm"
                          />
                        </td>

                        <td className="px-3 py-2 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              setLigneToDelete(ligne.id);
                              setShowDeleteConfirm(true);
                            }}
                            className="rounded p-1 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}

                <tr className="border-t-2 border-gray-300 bg-gray-50 font-bold">
                  <td className="px-3 py-2">TOTAL</td>
                  {entites.map((e) => (
                    <td key={e.id} className="px-3 py-2 text-center">
                      {totaux.voixParEntite[e.id]?.toLocaleString() || 0}
                    </td>
                  ))}
                  <td className="px-3 py-2 text-center">{totaux.nuls.toLocaleString()}</td>
                  <td />
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* Stats */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Bulletins blancs</label>
            <input
              type="number"
              min={0}
              value={bulletinsBlancs}
              onChange={(e) => setBulletinsBlancs(Number(e.target.value || 0))}
              className="w-full rounded-lg border px-4 py-2 text-sm"
            />
          </div>

          <div className="rounded-lg bg-gray-50 p-4">
            <p className="text-xs font-semibold text-gray-600 uppercase">Total votants</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {totaux.votants.toLocaleString()}
            </p>
          </div>

          <div className="rounded-lg bg-benin-green-50 p-4">
            <p className="text-xs font-semibold text-benin-green-700 uppercase">
              Taux de participation
            </p>
            <p className="text-2xl font-bold text-benin-green-900 mt-1">
              {totaux.tauxParticipation.toFixed(2)}%
            </p>
          </div>
        </div>
      </div>

      {/* ✅ Délégués (comme dans ton code) */}
      {entites.length > 0 && (
        <div className="rounded-xl bg-white p-6 shadow-sm border">
          <h3 className="text-lg font-bold mb-4">Délégués des partis politiques</h3>
          
          <div className="space-y-4">
            {delegues.map((delegue) => {
              const entite = entites.find(e => e.id === delegue.entite_id);
              if (!entite) return null;

              return (
                <div key={delegue.entite_id} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-lg">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {entite.sigle} - {entite.nom}
                    </label>
                    <input
                      type="text"
                      value={delegue.nom}
                      onChange={(e) => {
                        setDelegues(prev => prev.map(d => 
                          d.entite_id === delegue.entite_id 
                            ? { ...d, nom: e.target.value }
                            : d
                        ));
                      }}
                      placeholder="Nom du délégué"
                      className="w-full rounded-lg border px-4 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Signature</label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={delegue.signature}
                        onChange={(e) => {
                          setDelegues(prev => prev.map(d => 
                            d.entite_id === delegue.entite_id 
                              ? { ...d, signature: e.target.checked, motif_absence: e.target.checked ? "" : d.motif_absence }
                              : d
                          ));
                        }}
                        className="rounded border-gray-300"
                      />
                      <span className="text-sm">A signé</span>
                    </label>
                  </div>

                  {!delegue.signature && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Motif d&apos;absence
                      </label>
                      <input
                        type="text"
                        value={delegue.motif_absence || ""}
                        onChange={(e) => {
                          setDelegues(prev => prev.map(d => 
                            d.entite_id === delegue.entite_id 
                              ? { ...d, motif_absence: e.target.value }
                              : d
                          ));
                        }}
                        placeholder="Raison de l'absence"
                        className="w-full rounded-lg border px-4 py-2 text-sm"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Dialog confirmation */}
      <ConfirmDialog
        open={showDeleteConfirm}
        onClose={() => {
          setShowDeleteConfirm(false);
          setLigneToDelete(null);
        }}
        onConfirm={() => {
          if (ligneToDelete) {
            if (modePV === "arrondissement") deleteLigneVillage(ligneToDelete);
            else deleteLignePoste(ligneToDelete);
          }
          setShowDeleteConfirm(false);
          setLigneToDelete(null);
        }}
        title="Supprimer cette ligne ?"
        message="Cette action est irréversible. Toutes les données de cette ligne seront perdues."
        confirmText="Supprimer"
      />
    </div>
  );
}

function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirmer",
  cancelText = "Annuler",
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-lg border">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h3 className="text-lg font-bold text-gray-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 hover:bg-gray-100"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 py-4">
          <p className="text-sm text-gray-700">{message}</p>
        </div>

        <div className="flex justify-end gap-2 px-5 py-4 border-t">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg px-4 py-2 text-sm font-semibold bg-red-600 hover:bg-red-700 text-white"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}