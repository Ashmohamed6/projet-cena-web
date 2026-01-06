"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { apiGet, getActiveElectionId } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import {
  Users,
  Vote,
  FileText,
  CheckCircle,
  TrendingUp,
  Award,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

// Couleurs du Bénin pour les graphiques
const BENIN_COLORS = [
  "#009e60", // Vert
  "#fcd116", // Jaune
  "#e8112d", // Rouge
  "#00853e", // Vert foncé
  "#ffb81c", // Jaune doré
  "#da291c", // Rouge foncé
  "#007a4d", // Vert très foncé
  "#ff9f00", // Orange
];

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

  const [stats, setStats] = useState<any>(null);
  const [resultats, setResultats] = useState<any>(null);
  const [participation, setParticipation] = useState<any>(null);
  const [partis, setPartis] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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

        const [statsRes, resultatsRes, participationRes, partisRes] = await Promise.all([
          apiGet("/dashboard/legislative"),
          apiGet("/dashboard/legislative/resultats"),
          apiGet("/dashboard/legislative/participation"),
          apiGet("/dashboard/legislative/partis"),
        ]);

        setStats((statsRes as any)?.data ?? statsRes);
        setResultats((resultatsRes as any)?.data ?? resultatsRes);
        setParticipation((participationRes as any)?.data ?? participationRes);
        setPartis((partisRes as any)?.data ?? partisRes);
      } catch (error) {
        console.error("Erreur fetch dashboard legislative:", error);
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl bg-gradient-to-r from-benin-green-500 via-benin-yellow-500 to-benin-red-500 p-6 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Dashboard - Élections Législatives</h1>
            <p className="mt-2 text-benin-green-50">
              Vue d'ensemble des résultats et statistiques en temps réel
            </p>
          </div>
          <div className="rounded-full bg-white/20 px-4 py-2 backdrop-blur-sm">
            <span className="text-sm font-semibold">Élection ID: {electionId}</span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCardModern
          icon={<Users className="w-8 h-8" />}
          title="Inscrits"
          value={stats?.inscrits?.toLocaleString() || "0"}
          subtitle="Total des électeurs inscrits"
          gradient="from-blue-500 to-blue-600"
          lightBg="bg-blue-50"
        />
        <StatCardModern
          icon={<Vote className="w-8 h-8" />}
          title="Votants"
          value={stats?.votants?.toLocaleString() || "0"}
          subtitle={`Participation: ${stats?.participation_pct || 0}%`}
          gradient="from-benin-green-500 to-benin-green-600"
          lightBg="bg-benin-green-50"
        />
        <StatCardModern
          icon={<FileText className="w-8 h-8" />}
          title="PV Traités"
          value={stats?.pv_traites?.toLocaleString() || "0"}
          subtitle={`Sur ${stats?.pv_total || 0} PV`}
          gradient="from-benin-yellow-500 to-benin-yellow-600"
          lightBg="bg-benin-yellow-50"
        />
        <StatCardModern
          icon={<CheckCircle className="w-8 h-8" />}
          title="Dépouillement"
          value={`${((stats?.pv_traites / stats?.pv_total) * 100 || 0).toFixed(1)}%`}
          subtitle="Pourcentage des PV traités"
          gradient="from-benin-red-500 to-benin-red-600"
          lightBg="bg-benin-red-50"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Evolution Participation */}
        <div className="rounded-xl bg-white p-6 shadow-lg border border-gray-100">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">Évolution de la Participation</h3>
            <TrendingUp className="h-5 w-5 text-benin-green-500" />
          </div>
          {participation?.evolution_horaire && (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={participation.evolution_horaire}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="heure" 
                  stroke="#6b7280"
                  style={{ fontSize: '12px' }}
                />
                <YAxis 
                  stroke="#6b7280"
                  style={{ fontSize: '12px' }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                />
                <Bar 
                  dataKey="taux" 
                  fill="url(#colorGreen)" 
                  radius={[8, 8, 0, 0]}
                />
                <defs>
                  <linearGradient id="colorGreen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#009e60" />
                    <stop offset="100%" stopColor="#00853e" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Participation par Département */}
        <div className="rounded-xl bg-white p-6 shadow-lg border border-gray-100">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">Taux par Département</h3>
            <Award className="h-5 w-5 text-benin-yellow-500" />
          </div>
          {participation?.par_departement && (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={participation.par_departement}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="nom" 
                  angle={-45} 
                  textAnchor="end" 
                  height={100}
                  stroke="#6b7280"
                  style={{ fontSize: '11px' }}
                />
                <YAxis 
                  stroke="#6b7280"
                  style={{ fontSize: '12px' }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                />
                <Bar 
                  dataKey="taux" 
                  fill="url(#colorYellow)" 
                  radius={[8, 8, 0, 0]}
                />
                <defs>
                  <linearGradient id="colorYellow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fcd116" />
                    <stop offset="100%" stopColor="#ffb81c" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Répartition Voix par Parti */}
      {partis && Array.isArray(partis) && partis.length > 0 && (
        <div className="rounded-xl bg-white p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Répartition des Voix par Parti</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={partis.slice(0, 6)}
                  dataKey="voix"
                  nameKey="entite_nom"
                  cx="50%"
                  cy="50%"
                  outerRadius={120}
                  label={(entry) => {
                    const total = partis.reduce((sum, p) => sum + (p.voix || 0), 0);
                    const pct = total > 0 ? ((entry.voix / total) * 100).toFixed(1) : 0;
                    return `${entry.entite_sigle || entry.entite_nom} (${pct}%)`;
                  }}
                  labelLine={true}
                >
                  {partis.slice(0, 6).map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={BENIN_COLORS[index % BENIN_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="space-y-3">
              {partis.slice(0, 6).map((parti: any, index: number) => {
                const totalVoix = partis.reduce((sum, p) => sum + (p.voix || 0), 0);
                const pourcentage = totalVoix > 0 ? ((parti.voix / totalVoix) * 100).toFixed(1) : 0;
                
                return (
                  <div 
                    key={index} 
                    className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-gray-50 to-white border border-gray-100 hover:shadow-md transition"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div
                        className="w-5 h-5 rounded flex-shrink-0 shadow-sm"
                        style={{ backgroundColor: BENIN_COLORS[index % BENIN_COLORS.length] }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-gray-900 truncate">
                          {parti.entite_nom || "Inconnu"}
                        </p>
                        <p className="text-xs text-gray-500">{parti.entite_sigle || ""}</p>
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <p className="font-bold text-lg" style={{ color: BENIN_COLORS[index % BENIN_COLORS.length] }}>
                        {pourcentage}%
                      </p>
                      <p className="text-xs text-gray-500">{(parti.voix || 0).toLocaleString()} voix</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tableau Résultats */}
      <div className="rounded-xl bg-white p-6 shadow-lg border border-gray-100">
        <h3 className="text-lg font-bold text-gray-900 mb-6">Résultats par Circonscription</h3>

        {resultats?.circonscriptions && (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Circonscription
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Département
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Participation
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Dépouillement
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Parti en tête
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {resultats.circonscriptions.map((circo: any, idx: number) => (
                  <tr key={circo.id} className={`hover:bg-gray-50 transition ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900">{circo.nom}</div>
                      <div className="text-sm text-gray-500">{circo.nombre_sieges} sièges</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {circo.departement?.nom}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="text-sm font-bold text-gray-900">
                        {circo.taux_participation}%
                      </div>
                      <div className="text-xs text-gray-500">
                        {circo.votants?.toLocaleString()} / {circo.inscrits?.toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                          circo.taux_depouillement > 80
                            ? "bg-benin-green-100 text-benin-green-700"
                            : circo.taux_depouillement > 50
                            ? "bg-benin-yellow-100 text-benin-yellow-700"
                            : "bg-benin-red-100 text-benin-red-700"
                        }`}
                      >
                        {circo.taux_depouillement}%
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {circo.top_partis?.[0] && (
                        <div className="flex items-center gap-2">
                          <div
                            className="w-4 h-4 rounded shadow-sm"
                            style={{ backgroundColor: circo.top_partis[0].parti?.couleur }}
                          />
                          <div>
                            <div className="text-sm font-semibold text-gray-900">
                              {circo.top_partis[0].parti?.code}
                            </div>
                            <div className="text-xs text-gray-500">
                              {circo.top_partis[0].pourcentage}%
                            </div>
                          </div>
                        </div>
                      )}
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

function StatCardModern({
  icon,
  title,
  value,
  subtitle,
  gradient,
  lightBg,
}: {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  subtitle: string;
  gradient: string;
  lightBg: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-xl bg-white p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
      {/* Gradient bar on top */}
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${gradient}`} />

      <div className="flex items-start justify-between">
        <div className={`rounded-lg ${lightBg} p-3 group-hover:scale-110 transition-transform`}>
          <div className={`bg-gradient-to-br ${gradient} bg-clip-text text-transparent`}>
            {icon}
          </div>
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