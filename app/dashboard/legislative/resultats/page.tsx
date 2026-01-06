"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiGet, apiPost, getActiveElectionId, type ApiEnvelope } from "@/lib/api";
import { toast } from "sonner";
import {
  Calculator,
  ChevronLeft,
  RefreshCw,
  CheckCircle,
  XCircle,
  Award,
  TrendingUp,
  Users,
  Loader2,
} from "lucide-react";

interface EntitePolitique {
  nom: string;
  sigle: string;
}

interface ResultatEligibilite {
  candidature_id: number;
  nom: string;
  sigle: string;
  numero_ordre: number;
  pourcentage_national: number;
  voix_national: number;
  eligible: boolean;
  raison_elimination: string | null;
  circonscriptions_valides: number;
}

interface EtapeEligibilite {
  total_candidatures: number;
  candidatures_eligibles: number;
  candidatures_eliminees: number;
  details_eligibles: ResultatEligibilite[];
  details_eliminees: ResultatEligibilite[];
}

interface ResultatNational {
  candidature_id: number;
  entite: EntitePolitique;
  sieges_total: number;
  sieges_ordinaires: number;
  sieges_femmes: number;
  voix: number;
}

export default function PageResultatsLegislatives() {
  const router = useRouter();
  
  const [loading, setLoading] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [election, setElection] = useState<any>(null);
  
  const [etapeEligibilite, setEtapeEligibilite] = useState<EtapeEligibilite | null>(null);
  const [resultatsNationaux, setResultatsNationaux] = useState<ResultatNational[]>([]);
  
  const [ongletActif, setOngletActif] = useState<"eligibilite" | "national" | "circonscriptions">("eligibilite");

  useEffect(() => {
    chargerResultats();
  }, []);

  const chargerResultats = async () => {
    try {
      setLoading(true);

      const electionId = getActiveElectionId();
      if (!electionId) {
        toast.error("Aucune élection active");
        return;
      }

      const response = await apiGet<ApiEnvelope<any>>(`/resultats/${electionId}`);

      if (response.success && response.data) {
        setElection(response.data.election);
        setResultatsNationaux(response.data.resultats_nationaux);
      }
    } catch (error: any) {
      console.error("Erreur chargement résultats:", error);
    } finally {
      setLoading(false);
    }
  };

  const lancerCalcul = async () => {
    if (!confirm("Lancer le calcul complet des résultats selon l'algorithme CENA ?")) {
      return;
    }

    try {
      setCalculating(true);

      const electionId = getActiveElectionId();
      if (!electionId) {
        toast.error("Aucune élection active");
        return;
      }

      toast.info("Calcul en cours... Cela peut prendre quelques minutes.", {
        duration: 10000,
      });

      const response = await apiPost<ApiEnvelope<any>>(`/resultats/calculer/${electionId}`);

      if (response.success && response.data) {
        // Extraire les données des étapes
        if (response.data.etape_1_eligibilite) {
          setEtapeEligibilite(response.data.etape_1_eligibilite);
        }

        // Rafraîchir les résultats
        await chargerResultats();

        toast.success("Calcul terminé avec succès !");
        setOngletActif("national");
      } else {
        throw new Error(response.message || "Erreur calcul");
      }
    } catch (error: any) {
      console.error("Erreur calcul:", error);
      toast.error(error?.message || "Erreur lors du calcul");
    } finally {
      setCalculating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-12 w-12 animate-spin text-benin-green-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => router.push("/dashboard/legislative")}
            className="rounded-lg p-2 hover:bg-gray-100"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Résultats Élections Législatives
            </h1>
            {election && (
              <p className="text-sm text-gray-500 mt-1">
                {election.nom} - Algorithme CENA Officiel 2024
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={chargerResultats}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border-2 border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw className="h-4 w-4" />
            Actualiser
          </button>

          <button
            type="button"
            onClick={lancerCalcul}
            disabled={calculating}
            className="inline-flex items-center gap-2 rounded-lg bg-benin-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-benin-green-700 disabled:opacity-50"
          >
            <Calculator className="h-4 w-4" />
            {calculating ? "Calcul en cours..." : "Lancer le calcul"}
          </button>
        </div>
      </div>

      {/* Onglets */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            type="button"
            onClick={() => setOngletActif("eligibilite")}
            className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${
              ongletActif === "eligibilite"
                ? "border-benin-green-500 text-benin-green-600"
                : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
            }`}
          >
            ÉTAPE 1 : Filtre d'Éligibilité
          </button>

          <button
            type="button"
            onClick={() => setOngletActif("national")}
            className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${
              ongletActif === "national"
                ? "border-benin-green-500 text-benin-green-600"
                : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
            }`}
          >
            Résultats Nationaux
          </button>

          <button
            type="button"
            onClick={() => setOngletActif("circonscriptions")}
            className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${
              ongletActif === "circonscriptions"
                ? "border-benin-green-500 text-benin-green-600"
                : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
            }`}
          >
            Par Circonscription
          </button>
        </nav>
      </div>

      {/* Contenu selon onglet */}
      {ongletActif === "eligibilite" && (
        <OngletEligibilite etapeData={etapeEligibilite} />
      )}

      {ongletActif === "national" && (
        <OngletNational resultats={resultatsNationaux} />
      )}

      {ongletActif === "circonscriptions" && (
        <OngletCirconscriptions />
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// ONGLET ÉTAPE 1 : FILTRE D'ÉLIGIBILITÉ
// ═══════════════════════════════════════════════════════════════

function OngletEligibilite({ etapeData }: { etapeData: EtapeEligibilite | null }) {
  if (!etapeData) {
    return (
      <div className="rounded-lg border-2 border-dashed border-gray-300 p-8 text-center">
        <Calculator className="mx-auto h-12 w-12 text-gray-400" />
        <p className="mt-4 text-sm text-gray-500">
          Lancez le calcul pour voir les résultats du filtre d'éligibilité
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-lg bg-blue-50 border border-blue-200 p-6">
          <div className="flex items-center gap-3">
            <Users className="h-8 w-8 text-blue-600" />
            <div>
              <p className="text-sm font-medium text-blue-900">Total Candidatures</p>
              <p className="text-2xl font-bold text-blue-900 mt-1">
                {etapeData.total_candidatures}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-green-50 border border-green-200 p-6">
          <div className="flex items-center gap-3">
            <CheckCircle className="h-8 w-8 text-green-600" />
            <div>
              <p className="text-sm font-medium text-green-900">Candidatures Éligibles</p>
              <p className="text-2xl font-bold text-green-900 mt-1">
                {etapeData.candidatures_eligibles}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-red-50 border border-red-200 p-6">
          <div className="flex items-center gap-3">
            <XCircle className="h-8 w-8 text-red-600" />
            <div>
              <p className="text-sm font-medium text-red-900">Candidatures Éliminées</p>
              <p className="text-2xl font-bold text-red-900 mt-1">
                {etapeData.candidatures_eliminees}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tableau Candidatures Éligibles */}
      <div className="rounded-xl bg-white p-6 shadow-sm border">
        <h3 className="text-lg font-bold text-green-900 mb-4 flex items-center gap-2">
          <CheckCircle className="h-5 w-5" />
          Candidatures Éligibles
        </h3>

        {etapeData.details_eligibles.length === 0 ? (
          <p className="text-sm text-gray-500">Aucune candidature éligible</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                    N°
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                    Parti Politique
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">
                    % National
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">
                    Voix National
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">
                    Circos Valides
                  </th>
                </tr>
              </thead>
              <tbody>
                {etapeData.details_eligibles.map((candidature, index) => (
                  <tr key={candidature.candidature_id} className="border-b border-gray-100 hover:bg-green-50">
                    <td className="px-4 py-3 text-sm font-bold text-gray-900">
                      {candidature.numero_ordre}
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <div className="text-sm font-semibold text-gray-900">{candidature.sigle}</div>
                        <div className="text-xs text-gray-500">{candidature.nom}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-900">
                        {candidature.pourcentage_national.toFixed(2)}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-medium text-gray-900">
                      {candidature.voix_national.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-900">
                        {candidature.circonscriptions_valides} / 24
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Tableau Candidatures Éliminées */}
      <div className="rounded-xl bg-white p-6 shadow-sm border">
        <h3 className="text-lg font-bold text-red-900 mb-4 flex items-center gap-2">
          <XCircle className="h-5 w-5" />
          Candidatures Éliminées
        </h3>

        {etapeData.details_eliminees.length === 0 ? (
          <p className="text-sm text-gray-500">Aucune candidature éliminée</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                    N°
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                    Parti Politique
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">
                    % National
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">
                    Circos Valides
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                    Motif Élimination
                  </th>
                </tr>
              </thead>
              <tbody>
                {etapeData.details_eliminees.map((candidature) => (
                  <tr key={candidature.candidature_id} className="border-b border-gray-100 hover:bg-red-50">
                    <td className="px-4 py-3 text-sm font-bold text-gray-900">
                      {candidature.numero_ordre}
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <div className="text-sm font-semibold text-gray-900">{candidature.sigle}</div>
                        <div className="text-xs text-gray-500">{candidature.nom}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-900">
                        {candidature.pourcentage_national.toFixed(2)}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-900">
                        {candidature.circonscriptions_valides} / 24
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-red-700">
                      {candidature.raison_elimination}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// ONGLET RÉSULTATS NATIONAUX
// ═══════════════════════════════════════════════════════════════

function OngletNational({ resultats }: { resultats: ResultatNational[] }) {
  if (resultats.length === 0) {
    return (
      <div className="rounded-lg border-2 border-dashed border-gray-300 p-8 text-center">
        <Award className="mx-auto h-12 w-12 text-gray-400" />
        <p className="mt-4 text-sm text-gray-500">
          Aucun résultat disponible. Lancez le calcul.
        </p>
      </div>
    );
  }

  const totalSieges = resultats.reduce((sum, r) => sum + r.sieges_total, 0);

  return (
    <div className="space-y-6">
      {/* Statistiques */}
      <div className="rounded-lg bg-benin-green-50 border border-benin-green-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-benin-green-900">Total Sièges Attribués</p>
            <p className="text-4xl font-bold text-benin-green-900 mt-2">{totalSieges} / 109</p>
          </div>
          <Award className="h-16 w-16 text-benin-green-600" />
        </div>
      </div>

      {/* Tableau Résultats */}
      <div className="rounded-xl bg-white p-6 shadow-sm border">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Répartition des Sièges (109 sièges)
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                  Rang
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                  Parti Politique
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">
                  Sièges Ordinaires
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">
                  Sièges Femmes
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">
                  Total Sièges
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">
                  Voix
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">
                  % Sièges
                </th>
              </tr>
            </thead>
            <tbody>
              {resultats.map((resultat, index) => {
                const pourcentageSieges = (resultat.sieges_total / 109) * 100;

                return (
                  <tr key={resultat.candidature_id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-benin-green-100 text-sm font-bold text-benin-green-900">
                        {index + 1}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <div className="text-sm font-semibold text-gray-900">{resultat.entite.sigle}</div>
                        <div className="text-xs text-gray-500">{resultat.entite.nom}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-medium text-gray-900">
                      {resultat.sieges_ordinaires}
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-medium text-benin-green-600">
                      {resultat.sieges_femmes}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center gap-1 rounded-full bg-benin-green-100 px-4 py-2 text-lg font-bold text-benin-green-900">
                        {resultat.sieges_total}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-medium text-gray-900">
                      {resultat.voix.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-sm font-semibold text-gray-700">
                        {pourcentageSieges.toFixed(2)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-gray-300 bg-gray-50 font-bold">
                <td colSpan={2} className="px-4 py-3 text-sm text-gray-900 uppercase">
                  Total
                </td>
                <td className="px-4 py-3 text-right text-sm text-gray-900">
                  {resultats.reduce((sum, r) => sum + r.sieges_ordinaires, 0)}
                </td>
                <td className="px-4 py-3 text-right text-sm text-benin-green-600">
                  {resultats.reduce((sum, r) => sum + r.sieges_femmes, 0)}
                </td>
                <td className="px-4 py-3 text-right text-lg text-benin-green-900">
                  {totalSieges}
                </td>
                <td className="px-4 py-3 text-right text-sm text-gray-900">
                  {resultats.reduce((sum, r) => sum + r.voix, 0).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-right text-sm text-gray-900">
                  100%
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// ONGLET PAR CIRCONSCRIPTIONS
// ═══════════════════════════════════════════════════════════════

function OngletCirconscriptions() {
  return (
    <div className="rounded-lg border-2 border-dashed border-gray-300 p-8 text-center">
      <p className="text-sm text-gray-500">
        Résultats par circonscription - En cours de développement
      </p>
    </div>
  );
}