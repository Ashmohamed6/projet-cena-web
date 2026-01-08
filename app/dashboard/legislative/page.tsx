"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { apiGet, getActiveElectionId } from "@/lib/api.client";
import { useAuthStore } from "@/store/auth";
import {
  Users,
  Vote,
  FileText,
  TrendingUp,
  Building,
  AlertCircle,
} from "lucide-react";

interface DashboardStats {
  inscrits: number;
  inscrits_femmes: number;
  inscrits_hommes: number;
  taux_femmes: number;
  votants: number;
  bulletins_nuls: number;
  suffrages_exprimes: number;
  participation_pct: number;
  pv_total: number;
  pv_valides: number;
  pv_litigieux: number;
  pv_brouillon: number;
  pv_traites: number;
  depouillement_pct: number;
  incidents_total: number;
  incidents_resolus: number;
}

export default function LegislativeDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeElectionIdStore = useAuthStore((s) => s.activeElectionId);
  const setActiveElection = useAuthStore((s) => s.setActiveElection);

  const electionIdFromQuery = useMemo(() => {
    const v = searchParams.get("electionId");
    const n = v ? Number(v) : NaN;
    return Number.isFinite(n) ? n : null;
  }, [searchParams]);

  const electionId = electionIdFromQuery ?? activeElectionIdStore ?? getActiveElectionId();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [participation, setParticipation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (electionIdFromQuery) {
      setActiveElection(electionIdFromQuery, "legislative");
    }
  }, [electionIdFromQuery, setActiveElection]);

  useEffect(() => {
    if (!electionId) {
      router.replace("/choisir-election");
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [statsRes, participationRes] = await Promise.all([
          apiGet("/dashboard/legislative"),
          apiGet("/dashboard/legislative/participation"),
        ]);

        const statsData = (statsRes as any)?.data ?? statsRes;
        const participationData = (participationRes as any)?.data ?? participationRes;

        console.log('Dashboard Stats:', statsData);
        console.log('Dashboard Participation:', participationData);

        setStats(statsData);
        setParticipation(participationData);
      } catch (error: any) {
        console.error("Erreur fetch dashboard législative:", error);
        setError(error.message || "Erreur de chargement des données");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [electionId, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-benin-green-500 border-t-transparent mb-4" />
          <p className="text-gray-600 font-medium">Chargement du dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center max-w-md">
          <AlertCircle className="h-16 w-16 text-benin-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900 mb-2">Erreur de chargement</h3>
          <p className="text-gray-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-benin-green-600 text-white rounded-lg hover:bg-benin-green-700"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Aucune donnée disponible</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header avec gradient */}
      <div className="rounded-xl bg-gradient-to-r from-benin-green-500 via-benin-yellow-500 to-benin-red-500 p-6 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="rounded-full bg-white/20 p-3 backdrop-blur-sm">
              <Building className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Dashboard - Élections Législatives</h1>
              <p className="mt-2 text-benin-green-50">
                Vue d'ensemble des résultats et statistiques en temps réel
              </p>
            </div>
          </div>
          <div className="rounded-full bg-white/20 px-4 py-2 backdrop-blur-sm">
            <span className="text-sm font-semibold">Élection ID: {electionId}</span>
          </div>
        </div>
      </div>

      {/* Stats Cards - Ligne 1 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCardModern
          title="Inscrits"
          value={stats.inscrits.toLocaleString()}
          subtitle={`${stats.taux_femmes}% femmes`}
          gradient="from-blue-500 to-blue-600"
          lightBg="bg-blue-50"
          IconComponent={Users}
        />
        <StatCardModern
          title="Votants"
          value={stats.votants.toLocaleString()}
          subtitle={`Participation: ${stats.participation_pct}%`}
          gradient="from-benin-green-500 to-benin-green-600"
          lightBg="bg-benin-green-50"
          IconComponent={Vote}
        />
        <StatCardModern
          title="PV Traités"
          value={stats.pv_traites.toLocaleString()}
          subtitle={`Sur ${stats.pv_total} PV (${stats.depouillement_pct}%)`}
          gradient="from-benin-yellow-500 to-benin-yellow-600"
          lightBg="bg-benin-yellow-50"
          IconComponent={FileText}
        />
        <StatCardModern
          title="Incidents"
          value={stats.incidents_total.toLocaleString()}
          subtitle={`${stats.incidents_resolus} résolus`}
          gradient="from-benin-red-500 to-benin-red-600"
          lightBg="bg-benin-red-50"
          IconComponent={AlertCircle}
        />
      </div>

      {/* Bandeau de progression */}
      <div className="rounded-xl bg-white p-6 shadow-lg border border-gray-100">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">Progression du Dépouillement</h3>
          <TrendingUp className="h-5 w-5 text-benin-green-500" />
        </div>
        
        <div className="space-y-4">
          {/* Barre de progression principale */}
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-semibold text-gray-700">PV Validés</span>
              <span className="text-sm font-bold text-benin-green-700">
                {stats.pv_valides} / {stats.pv_total}
              </span>
            </div>
            <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-benin-green-500 to-benin-green-600 rounded-full transition-all"
                style={{ width: `${(stats.pv_valides / stats.pv_total) * 100}%` }}
              />
            </div>
          </div>

          {/* Détails des PV */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t">
            <div className="text-center">
              <p className="text-2xl font-bold text-benin-green-700">{stats.pv_valides}</p>
              <p className="text-xs text-gray-600 mt-1">PV Validés</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-benin-yellow-700">{stats.pv_litigieux}</p>
              <p className="text-xs text-gray-600 mt-1">PV Litigieux</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-500">{stats.pv_brouillon}</p>
              <p className="text-xs text-gray-600 mt-1">PV Brouillon</p>
            </div>
          </div>
        </div>
      </div>

      {/* Participation détaillée */}
      <div className="rounded-xl bg-white p-6 shadow-lg border border-gray-100">
        <h3 className="text-lg font-bold text-gray-900 mb-6">Détails de la Participation</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="rounded-full bg-gradient-to-br from-blue-100 to-blue-50 w-24 h-24 mx-auto flex items-center justify-center border-4 border-blue-500">
              <div>
                <p className="text-2xl font-bold text-blue-700">
                  {(stats.inscrits / 1000000).toFixed(1)}M
                </p>
                <p className="text-xs text-blue-600 font-semibold mt-1">Inscrits</p>
              </div>
            </div>
          </div>

          <div className="text-center">
            <div className="rounded-full bg-gradient-to-br from-benin-green-100 to-benin-green-50 w-24 h-24 mx-auto flex items-center justify-center border-4 border-benin-green-500">
              <div>
                <p className="text-2xl font-bold text-benin-green-700">
                  {(stats.votants / 1000000).toFixed(1)}M
                </p>
                <p className="text-xs text-benin-green-600 font-semibold mt-1">Votants</p>
              </div>
            </div>
          </div>

          <div className="text-center">
            <div className="rounded-full bg-gradient-to-br from-benin-yellow-100 to-benin-yellow-50 w-24 h-24 mx-auto flex items-center justify-center border-4 border-benin-yellow-500">
              <div>
                <p className="text-2xl font-bold text-benin-yellow-700">
                  {stats.participation_pct}%
                </p>
                <p className="text-xs text-benin-yellow-600 font-semibold mt-1">Taux</p>
              </div>
            </div>
          </div>

          <div className="text-center">
            <div className="rounded-full bg-gradient-to-br from-benin-red-100 to-benin-red-50 w-24 h-24 mx-auto flex items-center justify-center border-4 border-benin-red-500">
              <div>
                <p className="text-xl font-bold text-benin-red-700">
                  {(stats.bulletins_nuls / 1000).toFixed(0)}k
                </p>
                <p className="text-xs text-benin-red-600 font-semibold mt-1">Nuls</p>
              </div>
            </div>
          </div>
        </div>

        {/* Détails supplémentaires */}
        <div className="mt-6 pt-6 border-t grid grid-cols-2 gap-4 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Suffrages exprimés:</span>
            <span className="font-bold">{stats.suffrages_exprimes.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Bulletins nuls:</span>
            <span className="font-bold">{stats.bulletins_nuls.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Femmes inscrites:</span>
            <span className="font-bold">{stats.inscrits_femmes.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Hommes inscrits:</span>
            <span className="font-bold">{stats.inscrits_hommes.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Sections à venir */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl bg-white p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Évolution de la Participation</h3>
          <div className="flex items-center justify-center h-40 bg-gray-50 rounded-lg">
            <p className="text-gray-500 text-sm">Graphique à implémenter</p>
          </div>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Taux par Département</h3>
          <div className="flex items-center justify-center h-40 bg-gray-50 rounded-lg">
            <p className="text-gray-500 text-sm">Carte à implémenter</p>
          </div>
        </div>
      </div>

      {/* Section résultats par circonscription */}
      <div className="rounded-xl bg-white p-6 shadow-lg border border-gray-100">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Résultats par Circonscription</h3>
        <div className="flex items-center justify-center h-40 bg-gray-50 rounded-lg">
          <p className="text-gray-500 text-sm">Tableau détaillé à implémenter</p>
        </div>
      </div>
    </div>
  );
}

function StatCardModern({
  IconComponent,
  title,
  value,
  subtitle,
  gradient,
  lightBg,
}: {
  IconComponent: React.ComponentType<{ className?: string }>;
  title: string;
  value: string | number;
  subtitle: string;
  gradient: string;
  lightBg: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-xl bg-white p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${gradient}`} />
      <div className="flex items-start justify-between">
        <div className={`rounded-lg ${lightBg} p-3 group-hover:scale-110 transition-transform`}>
          <IconComponent className="h-8 w-8" style={{
            color: gradient.includes('blue') ? '#3b82f6' :
                   gradient.includes('green') ? '#009e60' :
                   gradient.includes('yellow') ? '#fcd116' :
                   gradient.includes('red') ? '#e8112d' : '#6b7280'
          }} />
        </div>
      </div>
      <div className="mt-4">
        <p className="text-sm font-semibold text-gray-600">{title}</p>
        <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
        <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
      </div>
    </div>
  );
}