"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { apiGet, getActiveElectionId } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import {
  Users,
  Vote,
  FileText,
  Crown,
  TrendingUp,
  Award,
} from "lucide-react";

export default function PresidentielleDashboard() {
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
  const [participation, setParticipation] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (electionIdFromQuery) {
      setActiveElection(electionIdFromQuery, "presidentielle");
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

        const [statsRes, participationRes] = await Promise.all([
          apiGet("/dashboard/presidentielle"),
          apiGet("/dashboard/presidentielle/participation"),
        ]);

        setStats((statsRes as any)?.data ?? statsRes);
        setParticipation((participationRes as any)?.data ?? participationRes);
      } catch (error) {
        console.error("Erreur fetch dashboard presidentielle:", error);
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
      <div className="rounded-xl bg-gradient-to-r from-purple-500 via-benin-yellow-500 to-benin-red-500 p-6 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="rounded-full bg-white/20 p-3 backdrop-blur-sm">
              <Crown className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Dashboard - Élection Présidentielle</h1>
              <p className="mt-2 text-purple-50">
                Suivi national de l'élection présidentielle
              </p>
            </div>
          </div>
          <div className="rounded-full bg-white/20 px-4 py-2 backdrop-blur-sm">
            <span className="text-sm font-semibold">Élection ID: {electionId}</span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCardModern
          title="Inscrits"
          value={stats?.inscrits?.toLocaleString() || "0"}
          subtitle="Électeurs inscrits au niveau national"
          gradient="from-blue-500 to-blue-600"
          lightBg="bg-blue-50"
          IconComponent={Users}
        />
        <StatCardModern
          title="Votants"
          value={stats?.votants?.toLocaleString() || "0"}
          subtitle={`Participation: ${stats?.participation_pct || 0}%`}
          gradient="from-benin-green-500 to-benin-green-600"
          lightBg="bg-benin-green-50"
          IconComponent={Vote}
        />
        <StatCardModern
          title="PV Traités"
          value={stats?.pv_traites?.toLocaleString() || "0"}
          subtitle={`Sur ${stats?.pv_total || 0} PV`}
          gradient="from-benin-yellow-500 to-benin-yellow-600"
          lightBg="bg-benin-yellow-50"
          IconComponent={FileText}
        />
        <StatCardModern
          title="Candidats"
          value={stats?.candidatures_total?.toLocaleString() || "0"}
          subtitle="Candidats en lice"
          gradient="from-purple-500 to-purple-600"
          lightBg="bg-purple-50"
          IconComponent={Crown}
        />
      </div>

      {/* Participation nationale */}
      <div className="rounded-xl bg-white p-6 shadow-lg border border-gray-100">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">Participation Nationale</h3>
          <Award className="h-5 w-5 text-benin-green-500" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="rounded-full bg-gradient-to-br from-benin-green-100 to-benin-green-50 w-32 h-32 mx-auto flex items-center justify-center border-4 border-benin-green-500">
              <div>
                <p className="text-3xl font-bold text-benin-green-700">
                  {participation?.participation_pct || stats?.participation_pct || 0}%
                </p>
                <p className="text-xs text-benin-green-600 font-semibold mt-1">Taux</p>
              </div>
            </div>
            <p className="mt-4 text-sm font-semibold text-gray-600">Taux de participation</p>
          </div>

          <div className="text-center">
            <div className="rounded-full bg-gradient-to-br from-benin-yellow-100 to-benin-yellow-50 w-32 h-32 mx-auto flex items-center justify-center border-4 border-benin-yellow-500">
              <div>
                <p className="text-2xl font-bold text-benin-yellow-700">
                  {(((participation?.inscrits || stats?.inscrits) || 0) / 1000000).toFixed(1)}M
                </p>
                <p className="text-xs text-benin-yellow-600 font-semibold mt-1">Inscrits</p>
              </div>
            </div>
            <p className="mt-4 text-sm font-semibold text-gray-600">Électeurs inscrits</p>
          </div>

          <div className="text-center">
            <div className="rounded-full bg-gradient-to-br from-benin-red-100 to-benin-red-50 w-32 h-32 mx-auto flex items-center justify-center border-4 border-benin-red-500">
              <div>
                <p className="text-2xl font-bold text-benin-red-700">
                  {(((participation?.votants || stats?.votants) || 0) / 1000000).toFixed(1)}M
                </p>
                <p className="text-xs text-benin-red-600 font-semibold mt-1">Votants</p>
              </div>
            </div>
            <p className="mt-4 text-sm font-semibold text-gray-600">Votes exprimés</p>
          </div>
        </div>
      </div>

      {/* Message info */}
      <div className="rounded-xl bg-gradient-to-r from-purple-50 to-benin-yellow-50 border-l-4 border-purple-500 p-6">
        <div className="flex items-start gap-3">
          <Crown className="h-6 w-6 text-purple-600 flex-shrink-0 mt-1" />
          <div>
            <h4 className="font-bold text-gray-900">Élection Présidentielle</h4>
            <p className="mt-1 text-sm text-gray-600">
              Les résultats détaillés par candidat et par département seront disponibles une fois 
              le dépouillement complété. Consultez la section "Résultats" pour suivre l'évolution en temps réel.
            </p>
          </div>
        </div>
      </div>

      {/* Progression par département (exemple) */}
      <div className="rounded-xl bg-white p-6 shadow-lg border border-gray-100">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">Progression du Dépouillement</h3>
          <TrendingUp className="h-5 w-5 text-benin-yellow-500" />
        </div>
        
        <div className="space-y-3">
          {[
            { nom: "Atlantique", progress: 85 },
            { nom: "Littoral", progress: 92 },
            { nom: "Ouémé", progress: 78 },
            { nom: "Borgou", progress: 71 },
            { nom: "Alibori", progress: 65 },
          ].map((dept, idx) => (
            <div key={idx} className="flex items-center gap-4">
              <span className="w-24 text-sm font-semibold text-gray-700">{dept.nom}</span>
              <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-benin-green-500 to-benin-yellow-500 rounded-full transition-all"
                  style={{ width: `${dept.progress}%` }}
                />
              </div>
              <span className="w-12 text-right text-sm font-bold text-benin-green-700">
                {dept.progress}%
              </span>
            </div>
          ))}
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
                   gradient.includes('purple') ? '#a855f7' :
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