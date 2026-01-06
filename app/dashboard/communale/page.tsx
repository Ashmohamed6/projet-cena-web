"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { apiGet, getActiveElectionId } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import {
  Users,
  Vote,
  FileText,
  Building2,
  TrendingUp,
  MapPin,
} from "lucide-react";

export default function CommunaleDashboard() {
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
      setActiveElection(electionIdFromQuery, "communale");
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
          apiGet("/dashboard/communale"),
          apiGet("/dashboard/communale/participation"),
        ]);

        setStats((statsRes as any)?.data ?? statsRes);
        setParticipation((participationRes as any)?.data ?? participationRes);
      } catch (error) {
        console.error("Erreur fetch dashboard communale:", error);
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
          <div className="flex items-center gap-4">
            <div className="rounded-full bg-white/20 p-3 backdrop-blur-sm">
              <Building2 className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Dashboard - Élections Communales</h1>
              <p className="mt-2 text-benin-green-50">
                Suivi des résultats au niveau des communes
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
          subtitle="Total des électeurs inscrits"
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
          title="Incidents"
          value={stats?.incidents_total?.toLocaleString() || "0"}
          subtitle="Incidents signalés"
          gradient="from-benin-red-500 to-benin-red-600"
          lightBg="bg-benin-red-50"
          IconComponent={Building2}
        />
      </div>

      {/* Participation Chart */}
      <div className="rounded-xl bg-white p-6 shadow-lg border border-gray-100">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">Taux de Participation</h3>
          <TrendingUp className="h-5 w-5 text-benin-green-500" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-lg bg-gradient-to-br from-benin-green-50 to-white border border-benin-green-100 p-4">
            <p className="text-sm font-semibold text-gray-600">Inscrits</p>
            <p className="mt-2 text-2xl font-bold text-benin-green-700">
              {participation?.inscrits?.toLocaleString() || stats?.inscrits?.toLocaleString() || "0"}
            </p>
          </div>
          <div className="rounded-lg bg-gradient-to-br from-benin-yellow-50 to-white border border-benin-yellow-100 p-4">
            <p className="text-sm font-semibold text-gray-600">Votants</p>
            <p className="mt-2 text-2xl font-bold text-benin-yellow-700">
              {participation?.votants?.toLocaleString() || stats?.votants?.toLocaleString() || "0"}
            </p>
          </div>
          <div className="rounded-lg bg-gradient-to-br from-benin-red-50 to-white border border-benin-red-100 p-4">
            <p className="text-sm font-semibold text-gray-600">Taux</p>
            <p className="mt-2 text-2xl font-bold text-benin-red-700">
              {participation?.participation_pct || stats?.participation_pct || 0}%
            </p>
          </div>
        </div>
      </div>

      {/* Info message */}
      <div className="rounded-xl bg-gradient-to-r from-benin-yellow-50 to-benin-red-50 border-l-4 border-benin-yellow-500 p-6">
        <div className="flex items-start gap-3">
          <MapPin className="h-6 w-6 text-benin-yellow-600 flex-shrink-0 mt-1" />
          <div>
            <h4 className="font-bold text-gray-900">Élections Communales</h4>
            <p className="mt-1 text-sm text-gray-600">
              Les données détaillées par commune seront disponibles une fois le dépouillement complété.
              Consultez la section "Résultats" pour plus de détails.
            </p>
          </div>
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