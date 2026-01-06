import { useEffect, useState } from "react";
import { apiGet, type ApiEnvelope } from "@/lib/api";

interface UseNombreInscritsResult {
  nombreInscrits: number;
  loading: boolean;
  error: string | null;
}

/**
 * Hook pour calculer automatiquement le nombre d'inscrits
 * selon le niveau (arrondissement ou village/quartier)
 */
export function useNombreInscrits(
  niveau: "arrondissement" | "village_quartier",
  niveauId: number | null
): UseNombreInscritsResult {
  const [nombreInscrits, setNombreInscrits] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!niveauId) {
      setNombreInscrits(0);
      return;
    }

    const fetchNombreInscrits = async () => {
      setLoading(true);
      setError(null);

      try {
        let endpoint = "";
        
        if (niveau === "arrondissement") {
          // Somme des électeurs inscrits de tous les postes de l'arrondissement
          endpoint = `/geographie/arrondissements/${niveauId}/inscrits`;
        } else {
          // Somme des électeurs inscrits des postes du village/quartier
          endpoint = `/geographie/villages-quartiers/${niveauId}/inscrits`;
        }

        const response = await apiGet<ApiEnvelope<{ total_inscrits: number }>>(endpoint);

        if (response.success && response.data) {
          setNombreInscrits(response.data.total_inscrits || 0);
        } else {
          setError("Impossible de récupérer le nombre d'inscrits");
          setNombreInscrits(0);
        }
      } catch (err: any) {
        console.error("Erreur calcul inscrits:", err);
        setError(err.message || "Erreur");
        setNombreInscrits(0);
      } finally {
        setLoading(false);
      }
    };

    fetchNombreInscrits();
  }, [niveau, niveauId]);

  return { nombreInscrits, loading, error };
}