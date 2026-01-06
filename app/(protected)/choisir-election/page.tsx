"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import { Vote, Building2, Users, ArrowRight, RefreshCw, LogOut } from "lucide-react";

import { useAuthStore, type Election } from "@/store/auth";
// import { apiMyElections } from "@/lib/api";
import { myElections } from "@/lib/api";


// Mapping type d'élection → route dashboard
const ELECTION_ROUTES: Record<string, string> = {
  legislative: "/dashboard/legislative",
  communale: "/dashboard/communale",
  presidentielle: "/dashboard/presidentielle",
};

// Mapping type d'élection → icône
const ELECTION_ICONS: Record<string, any> = {
  legislative: Vote,
  communale: Building2,
  presidentielle: Users,
};

// Mapping type d'élection → couleurs
const ELECTION_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  legislative: {
    bg: "from-blue-500 to-blue-600",
    border: "border-blue-200 hover:border-blue-400",
    text: "text-blue-700",
  },
  communale: {
    bg: "from-green-500 to-green-600",
    border: "border-green-200 hover:border-green-400",
    text: "text-green-700",
  },
  presidentielle: {
    bg: "from-purple-500 to-purple-600",
    border: "border-purple-200 hover:border-purple-400",
    text: "text-purple-700",
  },
};

function extractElectionArray(payload: any): Election[] {
  const candidates =
    payload?.data?.elections ??
    payload?.elections ??
    payload?.data ??
    payload;

  return Array.isArray(candidates) ? (candidates as Election[]) : [];
}

function formatDateFr(dateStr?: string | null) {
  if (!dateStr) return "";
  // on évite les surprises timezone/SSR : on prend juste YYYY-MM-DD
  const d = String(dateStr).slice(0, 10); // 2026-01-05
  const [y, m, dd] = d.split("-");
  if (!y || !m || !dd) return d;
  return `${dd}/${m}/${y}`;
}

export default function ChoisirElectionPage() {
  const router = useRouter();

  const {
    user,
    token,
    elections,
    activeElectionId,
    loading,
    checkAuth,
    setActiveElection,
    clearActiveElection,
    logout,
  } = useAuthStore();

  // ✅ anti-hydration mismatch
  const [mounted, setMounted] = useState(false);

  // ✅ on garde une liste locale pour éviter "flash -> []"
  const [localList, setLocalList] = useState<Election[]>([]);
  const fetchedOnceRef = useRef(false);

  useEffect(() => setMounted(true), []);

  // Vérifier auth au chargement (côté client)
  useEffect(() => {
    if (!mounted) return;
    checkAuth();
  }, [mounted, checkAuth]);

  // Redirect si pas authentifié
  useEffect(() => {
    if (!mounted) return;
    if (!token) router.replace("/login");
  }, [mounted, token, router]);

  // Synchroniser store -> localList (NE PAS écraser par [])
  useEffect(() => {
    if (!mounted) return;

    if (Array.isArray(elections) && elections.length > 0) {
      setLocalList(elections);
    }
  }, [mounted, elections]);

  // Fallback: si store vide, on tente un fetch direct 1 seule fois
  useEffect(() => {
    if (!mounted) return;
    if (!token) return;

    if (localList.length > 0) return;
    if (fetchedOnceRef.current) return;

    fetchedOnceRef.current = true;

    (async () => {
      try {
        const res: any = await myElections();
        const list = extractElectionArray(res);
        if (list.length > 0) {
          setLocalList(list);
          // optionnel: pousser dans zustand pour le reste de l'app
          useAuthStore.setState({ elections: list });
        }
      } catch (e: any) {
        // silencieux (la page affichera l'empty state)
        console.error("Erreur récupération élections:", e?.message || e);
      }
    })();
  }, [mounted, token, localList.length]);

  const hasElections = localList.length > 0;

  const onSelect = (election: Election) => {
    setActiveElection(election.id, election.type);

    toast.success(`Élection sélectionnée : ${election.nom}`);

    const route = ELECTION_ROUTES[election.type] || "/dashboard";
    router.push(route);
  };

  const onReset = () => {
    clearActiveElection();
    toast.message("Sélection réinitialisée");
  };

  const onLogout = async () => {
    toast.loading("Déconnexion...", { id: "logout" });
    await logout();
    toast.success("Déconnecté", { id: "logout" });
    router.replace("/login");
  };

  // important: éviter SSR/CSR mismatch
  if (!mounted) return null;
  if (!token) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="relative h-10 w-10">
                <Image
                  src="/logo/logo-cena.jpg"
                  alt="Logo CENA"
                  fill
                  className="object-contain rounded-full"
                />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">CENA Bénin</h1>
                <p className="text-xs text-gray-500">Plateforme de compilation</p>
              </div>
            </div>

            {/* User + Logout */}
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">
                  {user?.prenoms} {user?.nom}
                </p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>

              <button
                onClick={onLogout}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Title */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">Choisir une élection</h2>
          <p className="mt-3 text-lg text-gray-600">
            Bonjour {user?.prenoms} {user?.nom}. Sélectionnez une élection pour accéder au tableau de bord.
          </p>

          {/* Reset button */}
          {activeElectionId && (
            <button
              onClick={onReset}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
            >
              <RefreshCw className="h-4 w-4" />
              Réinitialiser la sélection
            </button>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-benin-green-500 border-t-transparent" />
              <p className="mt-4 text-sm text-gray-600 font-medium">Chargement des élections...</p>
            </div>
          </div>
        )}

        {/* Elections Grid */}
        {hasElections && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {localList.map((election) => {
              const Icon = ELECTION_ICONS[election.type] || Vote;
              const colors = ELECTION_COLORS[election.type] || ELECTION_COLORS.legislative;
              const isActive = activeElectionId === election.id;

              return (
                <button
                  key={election.id}
                  onClick={() => onSelect(election)}
                  disabled={loading}
                  className={`
                    group relative overflow-hidden rounded-2xl border-2 bg-white p-6 text-left shadow-md transition-all
                    hover:shadow-xl hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed
                    ${isActive ? "ring-2 ring-benin-green-500 ring-offset-2" : ""}
                    ${colors.border}
                  `}
                >
                  <div className={`absolute inset-x-0 top-0 h-2 bg-gradient-to-r ${colors.bg}`} />

                  <div className={`mb-4 inline-flex rounded-full bg-gray-50 p-3 ${colors.text}`}>
                    <Icon className="h-8 w-8" />
                  </div>

                  <p className={`text-sm font-semibold ${colors.text}`}>{election.code}</p>
                  <h3 className="mt-2 text-xl font-bold text-gray-900">{election.nom}</h3>

                  {election.date_scrutin && (
                    <p className="mt-1 text-sm text-gray-500">Scrutin : {formatDateFr(election.date_scrutin)}</p>
                  )}

                  <div className="mt-4 flex items-center gap-2 text-sm font-medium text-benin-green-600">
                    <span>Accéder au dashboard</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>

                  {isActive && (
                    <div className="absolute top-4 right-4">
                      <span className="inline-flex items-center rounded-full bg-benin-green-100 px-2 py-1 text-xs font-medium text-benin-green-700">
                        Sélectionnée
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Empty state */}
        {!loading && !hasElections && (
          <div className="rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 p-12 text-center">
            <Vote className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-semibold text-gray-900">Aucune élection disponible</h3>
            <p className="mt-2 text-sm text-gray-500">
              Vous n&apos;avez pas d&apos;affectation active pour le moment.
              <br />
              Veuillez contacter l&apos;administrateur.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
