import { useEffect, useState } from "react";
import { apiGet, type ApiEnvelope } from "@/lib/api";

interface PVExistantResult {
  existe: boolean;
  pvId: number | null;
  pvCode: string | null;
  loading: boolean;
  error: string | null;
}

/**
 * Hook pour vérifier si un PV existe déjà pour une localisation donnée
 */
export function usePVExistant(
  niveau: "arrondissement" | "village_quartier",
  niveauId: number | null,
  electionId: number | null
): PVExistantResult {
  const [result, setResult] = useState<PVExistantResult>({
    existe: false,
    pvId: null,
    pvCode: null,
    loading: false,
    error: null,
  });

  useEffect(() => {
    if (!niveauId || !electionId) {
      setResult({
        existe: false,
        pvId: null,
        pvCode: null,
        loading: false,
        error: null,
      });
      return;
    }

    const checkPVExistant = async () => {
      setResult(prev => ({ ...prev, loading: true, error: null }));

      try {
        const response = await apiGet<ApiEnvelope<{
          existe: boolean;
          pv?: { id: number; code: string };
        }>>(`/pv/check-existant?niveau=${niveau}&niveau_id=${niveauId}&election_id=${electionId}`);

        if (response.success && response.data) {
          setResult({
            existe: response.data.existe,
            pvId: response.data.pv?.id || null,
            pvCode: response.data.pv?.code || null,
            loading: false,
            error: null,
          });
        } else {
          setResult({
            existe: false,
            pvId: null,
            pvCode: null,
            loading: false,
            error: null,
          });
        }
      } catch (err: any) {
        console.error("Erreur vérification PV existant:", err);
        setResult({
          existe: false,
          pvId: null,
          pvCode: null,
          loading: false,
          error: err.message || "Erreur",
        });
      }
    };

    // Debounce pour éviter trop de requêtes
    const timer = setTimeout(checkPVExistant, 300);
    return () => clearTimeout(timer);
  }, [niveau, niveauId, electionId]);

  return result;
}