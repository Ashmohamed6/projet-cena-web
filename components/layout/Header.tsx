"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LogOut, User, ChevronDown, Repeat2 } from "lucide-react";
import { useAuthStore } from "@/store/auth";

export default function Header() {
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const {
    user,
    token,
    elections,
    activeElectionId,
    activeElectionType,
    logout,
  } = useAuthStore();

  // ✅ Redirection si pas de token
  useEffect(() => {
    if (!token) router.replace("/login");
  }, [token, router]);

  // ✅ Redirection si pas d'élection active
  useEffect(() => {
    if (token && !activeElectionId) router.replace("/choisir-election");
  }, [token, activeElectionId, router]);

  const activeElection = useMemo(() => {
    return elections?.find((e) => e.id === activeElectionId) ?? null;
  }, [elections, activeElectionId]);

  const activeLabel = activeElection?.nom || "—";

  // Initiales de l'utilisateur
  const userInitials = useMemo(() => {
    const nom = user?.nom || "";
    const prenoms = user?.prenoms || "";
    return `${prenoms.charAt(0)}${nom.charAt(0)}`.toUpperCase();
  }, [user]);

  const onLogout = async () => {
    toast.loading("Déconnexion...", { id: "logout" });
    try {
      await logout();
      toast.success("Déconnecté", { id: "logout" });
      router.replace("/login");
    } catch (e: any) {
      toast.error(e?.message || "Erreur de déconnexion", { id: "logout" });
    }
  };

  const onGoProfile = () => {
    setDropdownOpen(false);
    router.push("/profile");
  };

  const onGoChooseElection = () => {
    setDropdownOpen(false);
    router.push("/choisir-election");
  };

  if (!token) return null;

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white shadow-sm">
      <div className="flex h-16 items-center justify-between gap-4 px-6">
        {/* Logo + Title */}
        <div className="flex items-center gap-4">
          <div className="relative h-10 w-10">
            <Image
              src="/logo/logo-cena.jpg"
              alt="Logo CENA"
              fill
              className="rounded-full object-contain"
              sizes="40px"
              priority
            />
          </div>
          <div className="leading-tight">
            <div className="text-lg font-bold text-gray-900">CENA Bénin</div>
            <div className="text-xs text-gray-500">Plateforme de compilation</div>
          </div>
        </div>

        {/* Election active badge */}
        <div className="hidden md:flex items-center gap-2 rounded-full bg-gradient-to-r from-benin-green-50 to-benin-yellow-50 border border-benin-green-200 px-4 py-2">
          <div className="h-2 w-2 rounded-full bg-benin-green-500 animate-pulse" />
          <span className="text-sm text-gray-600">Élection :</span>
          <span className="font-semibold text-benin-green-700">{activeLabel}</span>
        </div>

        {/* Right side: Change election + User menu */}
        <div className="flex items-center gap-3">
          {/* Change election button */}
          <button
            onClick={onGoChooseElection}
            className="hidden sm:flex items-center gap-2 rounded-lg border border-benin-green-200 bg-white px-3 py-2 text-sm font-semibold text-benin-green-700 hover:bg-benin-green-50 transition"
          >
            <Repeat2 className="h-4 w-4" />
            Changer
          </button>

          {/* User dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-3 rounded-lg bg-gradient-to-br from-benin-green-500 to-benin-green-600 px-3 py-2 text-white hover:from-benin-green-600 hover:to-benin-green-700 transition shadow-sm"
            >
              {/* Avatar avec initiales */}
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 font-bold text-sm">
                {userInitials}
              </div>
              
              {/* Nom (masqué sur mobile) */}
              <div className="hidden sm:block text-left">
                <div className="text-sm font-semibold leading-tight">
                  {user?.prenoms} {user?.nom}
                </div>
                <div className="text-xs text-benin-green-100 leading-tight">
                  {user?.email}
                </div>
              </div>

              <ChevronDown className={`h-4 w-4 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown menu */}
            {dropdownOpen && (
              <>
                {/* Overlay pour fermer */}
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setDropdownOpen(false)}
                />

                {/* Menu */}
                <div className="absolute right-0 top-full mt-2 w-64 rounded-lg border border-gray-200 bg-white shadow-xl z-50">
                  {/* User info */}
                  <div className="border-b border-gray-200 p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-benin-green-500 to-benin-green-600 font-bold text-white text-lg">
                        {userInitials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="truncate font-semibold text-gray-900">
                          {user?.prenoms} {user?.nom}
                        </div>
                        <div className="truncate text-sm text-gray-500">
                          {user?.email}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Menu items */}
                  <div className="p-2">
                    <button
                      onClick={onGoProfile}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 transition"
                    >
                      <User className="h-4 w-4" />
                      Mon profil
                    </button>

                    <button
                      onClick={onGoChooseElection}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 transition"
                    >
                      <Repeat2 className="h-4 w-4" />
                      Changer d'élection
                    </button>

                    <div className="my-2 border-t border-gray-200" />

                    <button
                      onClick={onLogout}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition"
                    >
                      <LogOut className="h-4 w-4" />
                      Déconnexion
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}