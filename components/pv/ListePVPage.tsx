"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { apiGet, apiDelete } from "@/lib/api";
import {
  Plus,
  Search,
  FileText,
  Edit,
  Trash2,
  Download,
  Eye,
  Filter,
  MapPin,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";
import ExportPdfButton from "@/components/pv/ExportPdfButton";

interface PV {
  id: number;
  code: string;
  election_id: number;
  niveau: string;
  niveau_id: number;
  nom_localisation: string;
  nombre_inscrits: number;
  nombre_votants: number;
  bulletins_exprimes: number;
  bulletins_blancs: number;
  bulletins_nuls: number;
  taux_participation: number;
  statut: string;
  valideur_nom?: string;
  validated_at?: string;
  created_at: string;
  updated_at: string;
}

interface ListePVPageProps {
  typeElection: "legislative" | "communale" | "presidentielle";
}

export default function ListePVPage({ typeElection }: ListePVPageProps) {
  const router = useRouter();
  const { activeElectionId } = useAuthStore();

  const [pvs, setPvs] = useState<PV[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterNiveau, setFilterNiveau] = useState<string>("all");
  const [filterStatut, setFilterStatut] = useState<string>("all");

  // Fetch PV list
  useEffect(() => {
    if (!activeElectionId) {
      router.replace("/choisir-election");
      return;
    }

    fetchPVs();
  }, [activeElectionId]);

  const fetchPVs = async () => {
    try {
      setLoading(true);
      const response = await apiGet<{ success: boolean; data: PV[] }>(
        `/pv?election_id=${activeElectionId}`
      );

      if (response.success && response.data) {
        setPvs(response.data);
      }
    } catch (error: any) {
      console.error("Erreur fetch PV:", error);
      toast.error("Erreur lors du chargement des PV");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce PV ?")) return;

    try {
      await apiDelete(`/pv/${id}`);
      toast.success("PV supprimé avec succès");
      fetchPVs(); // Refresh list
    } catch (error: any) {
      toast.error(error?.message || "Erreur lors de la suppression");
    }
  };

  // Filter and search
  const filteredPVs = useMemo(() => {
    let result = pvs;

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (pv) =>
          pv.code.toLowerCase().includes(q) ||
          pv.nom_localisation.toLowerCase().includes(q)
      );
    }

    // Filter by niveau
    if (filterNiveau !== "all") {
      result = result.filter((pv) => pv.niveau === filterNiveau);
    }

    // Filter by statut
    if (filterStatut !== "all") {
      result = result.filter((pv) => pv.statut === filterStatut);
    }

    return result;
  }, [pvs, searchQuery, filterNiveau, filterStatut]);

  const stats = useMemo(() => {
    return {
      total: pvs.length,
      brouillon: pvs.filter((p) => p.statut === "brouillon").length,
      valide: pvs.filter((p) => p.statut === "valide").length,
      arrondissement: pvs.filter((p) => p.niveau === "arrondissement").length,
      village: pvs.filter((p) => p.niveau === "village_quartier").length,
    };
  }, [pvs]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-benin-green-500 border-t-transparent mb-4" />
          <p className="text-gray-600 font-medium">Chargement des PV...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des PV</h1>
          <p className="text-sm text-gray-500 mt-1">
            Créer, modifier et gérer les procès-verbaux
          </p>
        </div>

        <button
          onClick={() => router.push(`/dashboard/${typeElection}/pv/nouveau`)}
          className="inline-flex items-center gap-2 rounded-lg bg-benin-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-benin-green-700 transition shadow-sm"
        >
          <Plus className="h-5 w-5" />
          Nouveau PV
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <StatCard label="Total PV" value={stats.total} icon={FileText} color="blue" />
        <StatCard label="Brouillon" value={stats.brouillon} icon={Edit} color="yellow" />
        <StatCard label="Validé" value={stats.valide} icon={Eye} color="green" />
        <StatCard label="Arrondissement" value={stats.arrondissement} icon={MapPin} color="purple" />
        <StatCard label="Village/Quartier" value={stats.village} icon={MapPin} color="indigo" />
      </div>

      {/* Filters */}
      <div className="rounded-xl bg-white p-4 shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par code ou localisation..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:border-benin-green-500 focus:outline-none"
            />
          </div>

          {/* Filter Niveau */}
          <select
            value={filterNiveau}
            onChange={(e) => setFilterNiveau(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:border-benin-green-500 focus:outline-none"
          >
            <option value="all">Tous les niveaux</option>
            <option value="arrondissement">Arrondissement</option>
            <option value="village_quartier">Village/Quartier</option>
          </select>

          {/* Filter Statut */}
          <select
            value={filterStatut}
            onChange={(e) => setFilterStatut(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:border-benin-green-500 focus:outline-none"
          >
            <option value="all">Tous les statuts</option>
            <option value="brouillon">Brouillon</option>
            <option value="valide">Validé</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl bg-white shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Code PV
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Localisation
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Niveau
                </th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Participation
                </th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {filteredPVs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <p className="text-sm font-medium text-gray-900 mb-1">
                      Aucun PV trouvé
                    </p>
                    <p className="text-sm text-gray-500">
                      Commencez par créer un nouveau procès-verbal
                    </p>
                  </td>
                </tr>
              ) : (
                filteredPVs.map((pv) => (
                  <tr key={pv.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FileText className="h-5 w-5 text-benin-green-600" />
                        <span className="font-semibold text-gray-900">{pv.code}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {pv.nom_localisation}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                        <MapPin className="h-3 w-3" />
                        {pv.niveau === "arrondissement" ? "Arrond." : "Village"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="text-sm font-bold text-gray-900">
                        {pv.taux_participation.toFixed(1)}%
                      </div>
                      <div className="text-xs text-gray-500">
                        {pv.nombre_votants} / {pv.nombre_inscrits}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${
                          pv.statut === "valide"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {pv.statut === "valide" ? "Validé" : "Brouillon"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() =>
                            router.push(`/dashboard/${typeElection}/pv/${pv.id}/modifier`)
                          }
                          className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition"
                          title="Modifier"
                        >
                          <Edit className="h-4 w-4" />
                        </button>

                        <ExportPdfButton
                          pvId={pv.id}
                          pvCode={pv.code}
                          niveau={pv.niveau.toUpperCase()}
                          variant="icon"
                        />

                        <button
                          onClick={() => handleDelete(pv.id)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition"
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: number;
  icon: any;
  color: string;
}) {
  const colors: Record<string, string> = {
    blue: "from-blue-500 to-blue-600 bg-blue-50",
    yellow: "from-yellow-500 to-yellow-600 bg-yellow-50",
    green: "from-benin-green-500 to-benin-green-600 bg-benin-green-50",
    purple: "from-purple-500 to-purple-600 bg-purple-50",
    indigo: "from-indigo-500 to-indigo-600 bg-indigo-50",
  };

  const [gradient, bg] = colors[color]?.split(" ") || ["", ""];

  return (
    <div className="rounded-xl bg-white p-4 shadow-sm border border-gray-200">
      <div className="flex items-center justify-between">
        <div className={`rounded-lg ${bg} p-2`}>
          <Icon className="h-5 w-5" style={{ color: `var(--tw-${color}-600)` }} />
        </div>
      </div>
      <div className="mt-3">
        <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          {label}
        </p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
      </div>
    </div>
  );
}
